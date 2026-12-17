import crypto from 'crypto';
import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { env } from '@/config/env';
import {
  calculateCartPricing,
  recordPaidOrderDiscountRevenue,
  reserveDiscountUsage,
} from '@/modules/discounts/discount.service';
import {
  IOrderCustomer,
  IOrderItem,
  IShippingDetails,
  Order,
  type PaymentMethod,
} from '@/modules/orders/order.model';
import { MasterRecord } from '@/modules/masters/master.model';
import { checkServiceability } from '@/modules/shipping/shiprocket.service';
import { validateAndRecordCheckoutAcceptances } from '@/modules/legal/legal.service';
import { ApiError } from '@/shared/utils/ApiError';

export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;

export interface CreateOrderInput {
  customer: IOrderCustomer;
  items: Array<{ productId: string; qty: number }>;
  paymentMethod?: PaymentMethod;
  couponCode?: string;
  idempotencyKey?: string;
  courierId?: number;
  acceptedLegalTerms?: boolean;
  acceptedLegalSlugs?: string[];
  userId?: string | null;
}

const PLACEHOLDER_RZP_KEYS = new Set([
  '',
  'rzp_test_optionalmotors',
  'rzp_test_secret_optionalmotors_dev',
]);

export const isRazorpayConfigured = (): boolean =>
  !PLACEHOLDER_RZP_KEYS.has(env.RAZORPAY_KEY_ID.trim()) &&
  !PLACEHOLDER_RZP_KEYS.has(env.RAZORPAY_KEY_SECRET.trim());

export const getRazorpayPublicConfig = () => ({
  configured: isRazorpayConfigured(),
  keyId: env.RAZORPAY_KEY_ID.trim(),
});

async function createRazorpayGatewayOrder(params: {
  amountInRupees: number;
  receipt: string;
  customerEmail: string;
  customerName: string;
}): Promise<string> {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Online payment is temporarily unavailable. Please choose Cash on Delivery or try again later.',
    );
  }

  const amountPaise = Math.max(100, Math.round(params.amountInRupees * 100));
  const authHeader = Buffer.from(
    `${env.RAZORPAY_KEY_ID.trim()}:${env.RAZORPAY_KEY_SECRET.trim()}`,
  ).toString('base64');

  let response: Response;
  try {
    response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: params.receipt,
        notes: {
          orderNumber: params.receipt,
          customerEmail: params.customerEmail,
          customerName: params.customerName,
        },
      }),
    });
  } catch {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Unable to start online payment right now. Please try again or choose Cash on Delivery.',
    );
  }

  const data = (await response.json().catch(() => null)) as
    | { id?: string; error?: { description?: string; reason?: string } }
    | null;

  if (!response.ok || !data?.id) {
    const rzpMessage =
      data?.error?.description ||
      'Unable to start online payment right now. Please try again.';
    throw new ApiError(httpStatus.BAD_GATEWAY, rzpMessage);
  }

  return data.id;
}

const generateOrderNumber = async (): Promise<string> => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = crypto.randomInt(100000, 999999);
    const orderNumber = `OM-${code}`;
    const exists = await Order.exists({ orderNumber });
    if (!exists) return orderNumber;
  }
  return `OM-${Date.now().toString().slice(-6)}`;
};

export const createOrder = async (input: CreateOrderInput) => {
  if (input.idempotencyKey) {
    const existing = await Order.findOne({
      idempotencyKey: input.idempotencyKey,
    });
    if (existing) {
      return existing;
    }
  }

  const pricing = await calculateCartPricing({
    items: input.items,
    couponCode: input.couponCode,
    userId: input.userId || null,
  });

  const resolvedItems: IOrderItem[] = pricing.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    originalPrice: item.originalUnitPrice,
    price: item.finalUnitPrice,
    discountAmount: item.lineDiscountAmount,
    appliedDiscountName: item.appliedDiscountName,
    qty: item.qty,
    image: item.image,
  }));

  const paymentMethod: PaymentMethod = input.paymentMethod || 'COD';
  const subtotal = pricing.originalSubtotal;
  const discount = pricing.discountTotal;
  let shipping = pricing.shipping;
  let initialShippingDetails: IShippingDetails | undefined;

  const isGujarat =
    input.customer.state.trim().toLowerCase().includes('gujarat') ||
    /^3[6-9]\d{4}$/.test(input.customer.pin.trim());
  const targetZone = isGujarat ? 'gujarat' : 'out_of_state';

  const activeMasterCharge = await MasterRecord.findOne({
    type: 'shipping-charges',
    isActive: true,
    'data.zone': targetZone,
  }).sort({ sortOrder: 1, createdAt: -1 });

  const masterChargeAmount =
    activeMasterCharge &&
    typeof activeMasterCharge.data?.charge === 'number' &&
    activeMasterCharge.data.charge >= 0
      ? Math.round(activeMasterCharge.data.charge)
      : null;

  if (masterChargeAmount !== null) {
    shipping = masterChargeAmount;
  } else if (input.courierId && /^\d{6}$/.test(input.customer.pin)) {
    try {
      const serviceability = await checkServiceability({
        deliveryPincode: input.customer.pin,
        paymentMethod,
        items: input.items,
      });
      const chosenCourier =
        serviceability.couriers.find(
          (c) => c.courierCompanyId === input.courierId,
        ) || serviceability.recommendedCourier;
      if (chosenCourier) {
        shipping = Math.round(chosenCourier.rate);
        initialShippingDetails = {
          courierId: chosenCourier.courierCompanyId,
          courierName: chosenCourier.courierName,
          shippingCost: shipping,
          estimatedDeliveryDate: chosenCourier.etd,
          trackingStatus: 'Order Placed',
          trackingHistory: [
            {
              status: 'Order Placed',
              activity: 'Order received and courier preference recorded',
              date: new Date(),
              eventKey: `placed|${Date.now()}`,
            },
          ],
        };
      }
    } catch {
      // Fall back to default shipping fee if Shiprocket rate lookup is unavailable
    }
  }

  const total = Math.max(0, pricing.subtotalAfterDiscount + shipping);
  const orderNumber = await generateOrderNumber();

  const isRazorpay = paymentMethod === 'RAZORPAY';
  const initialOrderStatus = isRazorpay ? 'Pending' : 'Confirmed';

  if (pricing.appliedDiscounts.length > 0) {
    await reserveDiscountUsage({
      appliedDiscounts: pricing.appliedDiscounts,
      userId: input.userId || null,
      orderTotal: total,
      countRevenueNow: !isRazorpay,
    });
  }

  const razorpayOrderId = isRazorpay
    ? await createRazorpayGatewayOrder({
        amountInRupees: total,
        receipt: orderNumber,
        customerEmail: input.customer.email,
        customerName: input.customer.name,
      })
    : undefined;

  const order = await Order.create({
    orderNumber,
    userId: input.userId || null,
    customer: input.customer,
    items: resolvedItems,
    subtotal,
    shipping,
    discount,
    total,
    couponCode: null,
    appliedDiscounts: pricing.appliedDiscounts,
    paymentMethod,
    paymentStatus: 'Pending',
    orderStatus: initialOrderStatus,
    status: initialOrderStatus,
    idempotencyKey: input.idempotencyKey,
    paymentDetails: isRazorpay ? { razorpayOrderId } : undefined,
    shippingDetails: initialShippingDetails,
    statusHistory: [
      {
        status: initialOrderStatus,
        note: isRazorpay
          ? 'Order created, awaiting online payment verification'
          : 'Cash on Delivery order confirmed',
        updatedBy: input.userId || 'customer',
        updatedAt: new Date(),
      },
    ],
  });

  await validateAndRecordCheckoutAcceptances({
    userId: input.userId,
    orderId: order._id as mongoose.Types.ObjectId,
    acceptedLegalTerms: input.acceptedLegalTerms,
    acceptedLegalSlugs: input.acceptedLegalSlugs,
  }).catch(async (err) => {
    await Order.findByIdAndDelete(order._id);
    throw err;
  });

  return order;
};

export const verifyRazorpayPayment = async (
  orderIdOrNumber: string,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
  requester?: { sub: string; role: string },
) => {
  const order = await findOrderByIdOrNumber(orderIdOrNumber);

  if (
    requester &&
    requester.role !== 'admin' &&
    order.userId &&
    String(order.userId) !== requester.sub
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Access denied to this order');
  }

  if (order.paymentMethod !== 'RAZORPAY') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Online payment verification applies only to RAZORPAY orders',
    );
  }

  if (order.paymentStatus === 'Paid') {
    return order;
  }

  if (
    order.paymentDetails?.razorpayOrderId &&
    order.paymentDetails.razorpayOrderId !== payload.razorpayOrderId
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'We could not match this payment with your order. Please try again.',
    );
  }

  const expectedSignature = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(`${payload.razorpayOrderId}|${payload.razorpayPaymentId}`)
    .digest('hex');

  const sigBuffer = Buffer.from(payload.razorpaySignature, 'utf8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    order.paymentStatus = 'Failed';
    await order.save();
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'We could not verify your payment. If any amount was deducted, please contact support.',
    );
  }

  order.paymentStatus = 'Paid';
  order.orderStatus = 'Confirmed';
  order.status = 'Confirmed';
  order.paymentDetails = {
    razorpayOrderId: payload.razorpayOrderId,
    razorpayPaymentId: payload.razorpayPaymentId,
    razorpaySignature: payload.razorpaySignature,
    verifiedAt: new Date(),
  };
  order.statusHistory.push({
    status: 'Confirmed',
    note: `Online payment verified (${payload.razorpayPaymentId})`,
    updatedBy: requester?.sub || 'system',
    updatedAt: new Date(),
  });

  await order.save();
  if (order.appliedDiscounts && order.appliedDiscounts.length > 0) {
    await recordPaidOrderDiscountRevenue(order.appliedDiscounts, order.total);
  }
  return order;
};

export const findOrderByIdOrNumber = async (idOrNumber: string) => {
  const isObjectId = mongoose.Types.ObjectId.isValid(idOrNumber);
  const order = isObjectId
    ? await Order.findById(idOrNumber)
    : await Order.findOne({ orderNumber: idOrNumber.toUpperCase() });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }
  return order;
};

export const getOrderForUser = async (
  idOrNumber: string,
  userId: string,
  role: string,
) => {
  const order = await findOrderByIdOrNumber(idOrNumber);
  if (role !== 'admin') {
    if (!order.userId || String(order.userId) !== userId) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'You do not have permission to view this order',
      );
    }
  }
  return order;
};

export const listOrdersByUser = async (userId: string) => {
  return Order.find({ userId }).sort({ createdAt: -1 }).limit(100);
};

export const cancelOrderByUser = async (
  idOrNumber: string,
  userId: string,
) => {
  const order = await findOrderByIdOrNumber(idOrNumber);
  if (!order.userId || String(order.userId) !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'You do not have permission to cancel this order',
    );
  }

  const cancellable = ['Pending', 'Confirmed', 'Processing'];
  if (!cancellable.includes(order.orderStatus)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Order cannot be cancelled once it is ${order.orderStatus}`,
    );
  }

  order.orderStatus = 'Cancelled';
  order.status = 'Cancelled';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: 'Cancelled by customer',
    updatedBy: userId,
    updatedAt: new Date(),
  });
  await order.save();
  if (order.appliedDiscounts && order.appliedDiscounts.length > 0) {
    await recordPaidOrderDiscountRevenue(order.appliedDiscounts, order.total);
  }
  return order;
};

export const listOrders = async () => {
  return Order.find().sort({ createdAt: -1 }).limit(100);
};
