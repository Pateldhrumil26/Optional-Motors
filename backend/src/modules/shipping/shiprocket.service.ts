import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { Order, type IOrder, type OrderStatus } from '@/modules/orders/order.model';
import { Product } from '@/modules/products/product.model';
import type {
  ServiceabilityResult,
  ShiprocketAdhocOrderResponse,
  ShiprocketAwbResponse,
  ShiprocketCourierOption,
  ShiprocketWebhookPayload,
} from '@/modules/shipping/shiprocket.types';
import { ApiError } from '@/shared/utils/ApiError';

let cachedToken: string | null = null;
let tokenExpiresAt = 0;

const isTestMode = (): boolean => env.SHIPROCKET_TEST_MODE === 'true';

function ensureShiprocketConfigured(): void {
  if (!env.SHIPROCKET_EMAIL.trim() || !env.SHIPROCKET_PASSWORD.trim()) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Shiprocket credentials are not configured in backend/.env.',
    );
  }
}

export async function getShiprocketToken(forceRefresh = false): Promise<string> {
  ensureShiprocketConfigured();
  const now = Date.now();
  if (!forceRefresh && cachedToken && now < tokenExpiresAt) {
    return cachedToken;
  }

  let response: Response;
  try {
    response = await fetch(`${env.SHIPROCKET_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: env.SHIPROCKET_EMAIL.trim(),
        password: env.SHIPROCKET_PASSWORD,
      }),
    });
  } catch {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Unable to reach Shiprocket authentication service.',
    );
  }

  const data = (await response.json().catch(() => null)) as {
    token?: string;
    message?: string;
  } | null;

  if (!response.ok || !data?.token) {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      data?.message || 'Shiprocket authentication failed.',
    );
  }

  cachedToken = data.token;
  // Shiprocket tokens last 10 days; cache for 9.5 days
  tokenExpiresAt = now + 9.5 * 24 * 60 * 60 * 1000;
  return cachedToken;
}

async function shiprocketRequest<T>(
  path: string,
  options: RequestInit = {},
  retried = false,
): Promise<T> {
  const token = await getShiprocketToken(retried);

  let response: Response;
  try {
    response = await fetch(`${env.SHIPROCKET_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Unable to reach Shiprocket API. Please try again.',
    );
  }

  if (response.status === 401 && !retried) {
    cachedToken = null;
    tokenExpiresAt = 0;
    return shiprocketRequest<T>(path, options, true);
  }

  const json = (await response.json().catch(() => null)) as T & {
    message?: string;
    errors?: unknown;
  };

  if (!response.ok) {
    const msg =
      (json as { message?: string } | null)?.message ||
      `Shiprocket request failed (${response.status})`;
    throw new ApiError(httpStatus.BAD_GATEWAY, msg);
  }

  return json;
}

export async function computeParcelMetrics(
  items: Array<{ productId: string; qty: number }>,
): Promise<{
  weightKg: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
}> {
  const productIds = items.map((i) => i.productId);
  const products = await Product.find({ productId: { $in: productIds } })
    .select('productId attributes')
    .lean();
  const prodMap = new Map(products.map((p) => [p.productId, p]));

  let totalWeight = 0;
  let maxLength = 25;
  let maxBreadth = 18;
  let totalHeight = 0;

  for (const item of items) {
    const prod = prodMap.get(item.productId);
    const attrs = (prod?.attributes || {}) as Record<string, string>;
    const w = parseFloat(attrs.weightKg || attrs.weight || '0.8');
    const l = parseFloat(attrs.lengthCm || attrs.length || '25');
    const b = parseFloat(attrs.breadthCm || attrs.breadth || '18');
    const h = parseFloat(attrs.heightCm || attrs.height || '10');

    totalWeight += (Number.isFinite(w) && w > 0 ? w : 0.8) * item.qty;
    if (Number.isFinite(l) && l > maxLength) maxLength = l;
    if (Number.isFinite(b) && b > maxBreadth) maxBreadth = b;
    totalHeight += (Number.isFinite(h) && h > 0 ? h : 10) * item.qty;
  }

  return {
    weightKg: Math.max(0.5, Number(totalWeight.toFixed(2))),
    lengthCm: Math.round(maxLength),
    breadthCm: Math.round(maxBreadth),
    heightCm: Math.min(80, Math.max(10, Math.round(totalHeight))),
  };
}

export async function checkServiceability(params: {
  deliveryPincode: string;
  paymentMethod?: 'COD' | 'RAZORPAY';
  items?: Array<{ productId: string; qty: number }>;
  weightKg?: number;
}): Promise<ServiceabilityResult> {
  const pickupPincode = env.SHIPROCKET_PICKUP_PINCODE.trim();
  if (!/^\d{6}$/.test(pickupPincode)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Pickup PIN code is not configured properly.',
    );
  }
  if (!/^\d{6}$/.test(params.deliveryPincode.trim())) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Please enter a valid 6-digit delivery PIN code.',
    );
  }

  let weightKg = params.weightKg || 0;
  if (!weightKg && params.items && params.items.length > 0) {
    const metrics = await computeParcelMetrics(params.items);
    weightKg = metrics.weightKg;
  }
  weightKg = Math.max(0.5, weightKg || 0.8);

  const cod = params.paymentMethod === 'COD' ? 1 : 0;
  const qs = new URLSearchParams({
    pickup_postcode: pickupPincode,
    delivery_postcode: params.deliveryPincode.trim(),
    cod: String(cod),
    weight: String(weightKg),
  });

  const raw = await shiprocketRequest<{
    status?: number;
    data?: {
      recommended_courier_company_id?: number;
      available_courier_companies?: Array<{
        courier_company_id: number;
        courier_name: string;
        rate: number;
        estimated_delivery_days: string;
        etd: string;
        cod: number;
        rating?: number;
      }>;
    };
  }>(`/courier/serviceability/?${qs.toString()}`);

  const recommendedId = raw.data?.recommended_courier_company_id;
  const companies = raw.data?.available_courier_companies || [];

  const couriers: ShiprocketCourierOption[] = companies
    .map((c) => ({
      courierCompanyId: c.courier_company_id,
      courierName: c.courier_name,
      rate: Math.round(Number(c.rate) || 0),
      estimatedDeliveryDays: String(c.estimated_delivery_days || ''),
      etd: String(c.etd || ''),
      codAvailable: c.cod === 1,
      isRecommended: c.courier_company_id === recommendedId,
      rating: Number(c.rating || 0),
    }))
    .sort((a, b) => {
      if (a.isRecommended !== b.isRecommended) return a.isRecommended ? -1 : 1;
      return a.rate - b.rate;
    });

  const recommendedCourier =
    couriers.find((c) => c.isRecommended) || couriers[0] || null;

  return {
    pickupPincode,
    deliveryPincode: params.deliveryPincode.trim(),
    weightKg,
    recommendedCourier,
    couriers,
  };
}

async function findOrderOrThrow(idOrNumber: string): Promise<IOrder> {
  const isObjectId = mongoose.Types.ObjectId.isValid(idOrNumber);
  const order = isObjectId
    ? await Order.findById(idOrNumber)
    : await Order.findOne({ orderNumber: idOrNumber.toUpperCase() });
  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }
  return order;
}

export async function createShipmentForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);

  if (order.shippingDetails?.shipmentId) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `Shipment already created (Shipment ID: ${order.shippingDetails.shipmentId})`,
    );
  }

  if (
    order.orderStatus === 'Pending' ||
    order.orderStatus === 'Cancelled' ||
    order.orderStatus === 'Returned'
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Cannot create shipment while order status is ${order.orderStatus}.`,
    );
  }

  const metrics = await computeParcelMetrics(
    order.items.map((i) => ({ productId: i.productId, qty: i.qty })),
  );

  const nameParts = order.customer.name.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || '.';

  const payload = {
    order_id: order.orderNumber,
    order_date: new Date(order.createdAt).toISOString().slice(0, 16).replace('T', ' '),
    pickup_location: env.SHIPROCKET_PICKUP_LOCATION.trim() || 'Primary',
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: order.customer.address,
    billing_city: order.customer.city,
    billing_pincode: order.customer.pin,
    billing_state: order.customer.state,
    billing_country: 'India',
    billing_email: order.customer.email,
    billing_phone: order.customer.mobile,
    shipping_is_billing: true,
    order_items: order.items.map((item) => ({
      name: item.name,
      sku: item.productId,
      units: item.qty,
      selling_price: item.price,
      discount: item.discountAmount || 0,
    })),
    payment_method: order.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
    shipping_charges: order.shipping,
    total_discount: order.discount || 0,
    sub_total: Math.max(1, order.subtotal - (order.discount || 0)),
    length: metrics.lengthCm,
    breadth: metrics.breadthCm,
    height: metrics.heightCm,
    weight: metrics.weightKg,
  };

  const res = isTestMode()
    ? {
        order_id: Math.floor(10000000 + Math.random() * 89999999),
        shipment_id: Math.floor(10000000 + Math.random() * 89999999),
      }
    : await shiprocketRequest<ShiprocketAdhocOrderResponse>(
        '/orders/create/adhoc',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );

  if (!res?.shipment_id) {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Shiprocket did not return a shipment ID.',
    );
  }

  order.shippingDetails = {
    ...(order.shippingDetails || { trackingHistory: [] }),
    shiprocketOrderId: res.order_id,
    shipmentId: res.shipment_id,
    awbCode: res.awb_code || order.shippingDetails?.awbCode,
    courierId: res.courier_company_id || order.shippingDetails?.courierId,
    courierName: res.courier_name || order.shippingDetails?.courierName,
    trackingStatus: 'Shipment Created',
    trackingHistory: [
      ...(order.shippingDetails?.trackingHistory || []),
      {
        status: 'Shipment Created',
        activity: `Shiprocket shipment #${res.shipment_id} created`,
        date: new Date(),
        eventKey: `shipment-created-${res.shipment_id}`,
      },
    ],
  };

  if (order.orderStatus === 'Confirmed') {
    order.orderStatus = 'Processing';
    order.status = 'Processing';
    order.statusHistory.push({
      status: 'Processing',
      note: `Shiprocket shipment #${res.shipment_id} created`,
      updatedBy: 'admin',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return order;
}

export async function getCouriersForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  return checkServiceability({
    deliveryPincode: order.customer.pin,
    paymentMethod: order.paymentMethod,
    items: order.items.map((i) => ({ productId: i.productId, qty: i.qty })),
  });
}

export async function assignAwbForOrder(
  orderIdOrNumber: string,
  courierId?: number,
) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Please create the Shiprocket shipment before assigning AWB.',
    );
  }
  if (order.shippingDetails?.awbCode) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `AWB already assigned (${order.shippingDetails.awbCode}).`,
    );
  }

  let selectedCourier: ShiprocketCourierOption | null = null;
  if (!isTestMode()) {
    if (!courierId) {
      const serviceability = await getCouriersForOrder(orderIdOrNumber);
      selectedCourier = serviceability.recommendedCourier;
      if (!selectedCourier) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          'No serviceable courier found for this delivery PIN code.',
        );
      }
    } else {
      const serviceability = await getCouriersForOrder(orderIdOrNumber);
      selectedCourier =
        serviceability.couriers.find((c) => c.courierCompanyId === courierId) ||
        null;
    }
  } else {
    try {
      const serviceability = await getCouriersForOrder(orderIdOrNumber);
      selectedCourier = courierId
        ? serviceability.couriers.find((c) => c.courierCompanyId === courierId) ||
          serviceability.recommendedCourier
        : serviceability.recommendedCourier;
    } catch {
      selectedCourier = null;
    }
  }

  const targetCourierId = courierId || selectedCourier?.courierCompanyId;
  const res: ShiprocketAwbResponse = isTestMode()
    ? {
        awb_assign_status: 1,
        response: {
          data: {
            awb_code: `TEST-AWB-${order.orderNumber.replace(/[^A-Z0-9]/gi, '')}`,
            courier_company_id: targetCourierId || 999,
            courier_name:
              selectedCourier?.courierName ||
              order.shippingDetails?.courierName ||
              'Test Express Courier',
          },
        },
      }
    : await shiprocketRequest<ShiprocketAwbResponse>('/courier/assign/awb', {
        method: 'POST',
        body: JSON.stringify({
          shipment_id: shipmentId,
          ...(targetCourierId ? { courier_id: targetCourierId } : {}),
        }),
      });

  const awbData = res.response?.data;
  if (!awbData?.awb_code) {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Shiprocket could not assign an AWB number for this shipment.',
    );
  }

  order.shippingDetails = {
    ...order.shippingDetails,
    awbCode: awbData.awb_code,
    courierId: awbData.courier_company_id || targetCourierId,
    courierName:
      awbData.courier_name || selectedCourier?.courierName || 'Courier',
    shippingCost: selectedCourier?.rate ?? order.shippingDetails?.shippingCost,
    estimatedDeliveryDate:
      selectedCourier?.etd || order.shippingDetails?.estimatedDeliveryDate,
    trackingStatus: 'Ready to Ship',
    trackingHistory: [
      ...(order.shippingDetails?.trackingHistory || []),
      {
        status: 'Ready to Ship',
        activity: `AWB ${awbData.awb_code} assigned (${awbData.courier_name || selectedCourier?.courierName || 'Courier'})`,
        date: new Date(),
        eventKey: `awb-${awbData.awb_code}`,
      },
    ],
  };

  if (order.orderStatus === 'Confirmed' || order.orderStatus === 'Processing') {
    order.orderStatus = 'Packed';
    order.status = 'Packed';
    order.statusHistory.push({
      status: 'Packed',
      note: `AWB ${awbData.awb_code} assigned`,
      updatedBy: 'admin',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return order;
}

export async function generateLabelForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Shipment not created yet.');
  }

  const isTestShipment =
    isTestMode() || Boolean(order.shippingDetails?.awbCode?.startsWith('TEST-AWB-'));

  const res = isTestShipment
    ? {
        label_url: `data:text/plain;charset=utf-8,${encodeURIComponent(
          `OPTIONAL MOTORS - TEST SHIPPING LABEL\nOrder: ${order.orderNumber}\nAWB: ${order.shippingDetails?.awbCode || 'N/A'}\nCourier: ${order.shippingDetails?.courierName || 'Test Courier'}\nTo: ${order.customer.name}\n${order.customer.address}, ${order.customer.city}, ${order.customer.state} - ${order.customer.pin}\nPhone: ${order.customer.mobile}\nPayment: ${order.paymentMethod} (INR ${order.total})`,
        )}`,
      }
    : await shiprocketRequest<{ label_url?: string }>(
        '/courier/generate/label',
        {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        },
      );

  if (!res.label_url) {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Shiprocket did not return a shipping label URL.',
    );
  }

  order.shippingDetails = {
    ...order.shippingDetails,
    labelUrl: res.label_url,
    trackingHistory: order.shippingDetails?.trackingHistory || [],
  };
  await order.save();
  return { labelUrl: res.label_url, order };
}

export async function generateManifestForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Shipment not created yet.');
  }

  const isTestShipment =
    isTestMode() || Boolean(order.shippingDetails?.awbCode?.startsWith('TEST-AWB-'));

  const res = isTestShipment
    ? {
        manifest_url: `data:text/plain;charset=utf-8,${encodeURIComponent(
          `OPTIONAL MOTORS - TEST MANIFEST\nOrder: ${order.orderNumber}\nShipment ID: ${shipmentId}\nAWB: ${order.shippingDetails?.awbCode || 'N/A'}\nCourier: ${order.shippingDetails?.courierName || 'Test Courier'}\nGenerated: ${new Date().toISOString()}`,
        )}`,
      }
    : await shiprocketRequest<{ manifest_url?: string }>(
        '/manifests/generate',
        {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        },
      );

  order.shippingDetails = {
    ...order.shippingDetails,
    manifestUrl: res.manifest_url || order.shippingDetails?.manifestUrl,
    trackingHistory: order.shippingDetails?.trackingHistory || [],
  };
  await order.save();
  return { manifestUrl: res.manifest_url || null, order };
}

export async function schedulePickupForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Shipment not created yet.');
  }
  if (!order.shippingDetails?.awbCode) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Assign an AWB number before scheduling pickup.',
    );
  }

  const isTestShipment =
    isTestMode() || Boolean(order.shippingDetails?.awbCode?.startsWith('TEST-AWB-'));

  const res = isTestShipment
    ? {
        pickup_status: 1,
        response: {
          pickup_scheduled_date: new Date(Date.now() + 86400000).toISOString(),
          data: '[Test Mode] Pickup scheduled for next business day',
        },
      }
    : await shiprocketRequest<{
        pickup_status?: number;
        response?: {
          pickup_scheduled_date?: string;
          data?: string;
        };
      }>('/courier/generate/pickup', {
        method: 'POST',
        body: JSON.stringify({ shipment_id: [shipmentId] }),
      });

  const scheduledDate =
    res.response?.pickup_scheduled_date || new Date().toISOString();

  order.shippingDetails = {
    ...order.shippingDetails,
    pickupStatus: 'Pickup Scheduled',
    pickupScheduledDate: scheduledDate,
    trackingStatus: 'Pickup Scheduled',
    trackingHistory: [
      ...(order.shippingDetails?.trackingHistory || []),
      {
        status: 'Pickup Scheduled',
        activity:
          res.response?.data || `Pickup scheduled for ${scheduledDate}`,
        date: new Date(),
        eventKey: `pickup-scheduled-${shipmentId}`,
      },
    ],
  };

  await order.save();
  return order;
}

function mapShiprocketStatusToOrderStatus(rawStatus: string): {
  trackingLabel: string;
  orderStatus?: OrderStatus;
} {
  const s = rawStatus.toLowerCase();
  if (s.includes('delivered') && !s.includes('out for')) {
    return { trackingLabel: 'Delivered', orderStatus: 'Delivered' };
  }
  if (s.includes('out for delivery')) {
    return { trackingLabel: 'Out for Delivery', orderStatus: 'Out for Delivery' };
  }
  if (s.includes('rto') || s.includes('return')) {
    return { trackingLabel: 'RTO / Returned', orderStatus: 'Returned' };
  }
  if (s.includes('cancel')) {
    return { trackingLabel: 'Cancelled', orderStatus: 'Cancelled' };
  }
  if (s.includes('in transit') || s.includes('shipped') || s.includes('dispatched')) {
    return { trackingLabel: 'In Transit', orderStatus: 'Shipped' };
  }
  if (s.includes('picked up')) {
    return { trackingLabel: 'Picked Up', orderStatus: 'Shipped' };
  }
  if (s.includes('pickup')) {
    return { trackingLabel: 'Pickup Scheduled' };
  }
  return { trackingLabel: rawStatus || 'In Transit' };
}

export async function trackOrderShipment(
  orderIdOrNumber: string,
  requester?: { sub: string; role: string },
) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  if (
    requester &&
    requester.role !== 'admin' &&
    String(order.userId || '') !== requester.sub
  ) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'You do not have permission to track this order.',
    );
  }

  const awb = order.shippingDetails?.awbCode;
  const shipmentId = order.shippingDetails?.shipmentId;

  if (
    (!awb && !shipmentId) ||
    isTestMode() ||
    Boolean(awb?.startsWith('TEST-AWB-'))
  ) {
    return {
      trackingStatus: order.shippingDetails?.trackingStatus || 'Order Placed',
      awbCode: awb || null,
      courierName: order.shippingDetails?.courierName || null,
      estimatedDeliveryDate:
        order.shippingDetails?.estimatedDeliveryDate || null,
      trackingUrl: order.shippingDetails?.trackingUrl || null,
      trackingHistory: order.shippingDetails?.trackingHistory || [],
      orderStatus: order.orderStatus,
    };
  }

  const endpoint = awb
    ? `/courier/track/awb/${encodeURIComponent(awb)}`
    : `/courier/track/shipment/${shipmentId}`;

  const raw = await shiprocketRequest<{
    tracking_data?: {
      track_url?: string;
      etd?: string;
      shipment_track?: Array<{
        current_status?: string;
        courier_name?: string;
        edd?: string;
      }>;
      shipment_track_activities?: Array<{
        date?: string;
        status?: string;
        activity?: string;
        location?: string;
      }>;
    };
  }>(endpoint);

  const trackData = raw.tracking_data;
  const latestTrack = trackData?.shipment_track?.[0];
  const rawCurrent = latestTrack?.current_status || '';
  const mapped = rawCurrent
    ? mapShiprocketStatusToOrderStatus(rawCurrent)
    : null;

  const existingKeys = new Set(
    (order.shippingDetails?.trackingHistory || []).map(
      (h: { eventKey?: string }) => h.eventKey,
    ),
  );
  const newEvents = [...(order.shippingDetails?.trackingHistory || [])];

  for (const act of trackData?.shipment_track_activities || []) {
    const key = `${act.status || ''}|${act.activity || ''}|${act.date || ''}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      newEvents.push({
        status: act.status || 'Update',
        activity: act.activity || act.status || 'Shipment update',
        location: act.location || undefined,
        date: act.date ? new Date(act.date) : new Date(),
        eventKey: key,
      });
    }
  }

  order.shippingDetails = {
    ...(order.shippingDetails || { trackingHistory: [] }),
    trackingUrl: trackData?.track_url || order.shippingDetails?.trackingUrl,
    estimatedDeliveryDate:
      latestTrack?.edd || trackData?.etd || order.shippingDetails?.estimatedDeliveryDate,
    trackingStatus: mapped?.trackingLabel || order.shippingDetails?.trackingStatus,
    trackingHistory: newEvents,
  };

  if (mapped?.orderStatus && order.orderStatus !== mapped.orderStatus) {
    order.orderStatus = mapped.orderStatus;
    order.status = mapped.orderStatus;
    if (mapped.orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({
      status: mapped.orderStatus,
      note: `Shiprocket tracking: ${mapped.trackingLabel}`,
      updatedBy: 'shiprocket',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return {
    trackingStatus: order.shippingDetails.trackingStatus || order.orderStatus,
    awbCode: order.shippingDetails.awbCode || null,
    courierName: order.shippingDetails.courierName || null,
    estimatedDeliveryDate: order.shippingDetails.estimatedDeliveryDate || null,
    trackingUrl: order.shippingDetails.trackingUrl || null,
    trackingHistory: order.shippingDetails.trackingHistory,
    orderStatus: order.orderStatus,
  };
}

export async function processShiprocketWebhook(
  apiKeyHeader: string | undefined,
  payload: ShiprocketWebhookPayload,
) {
  const secret = env.SHIPROCKET_WEBHOOK_SECRET.trim();
  if (secret && apiKeyHeader !== secret) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid webhook security token');
  }

  const orConditions: Array<Record<string, unknown>> = [];
  if (payload.awb) orConditions.push({ 'shippingDetails.awbCode': payload.awb });
  if (payload.shipment_id) {
    orConditions.push({ 'shippingDetails.shipmentId': Number(payload.shipment_id) });
  }
  if (payload.sr_order_id) {
    orConditions.push({ 'shippingDetails.shiprocketOrderId': Number(payload.sr_order_id) });
  }
  if (payload.order_id) {
    orConditions.push({ orderNumber: String(payload.order_id).toUpperCase() });
  }

  if (orConditions.length === 0) {
    return { processed: false, reason: 'No order identifier in webhook payload' };
  }

  const order = await Order.findOne({ $or: orConditions });
  if (!order) {
    logger.warn('Shiprocket webhook received for unknown order', {
      awb: payload.awb,
      orderId: payload.order_id,
    });
    return { processed: false, reason: 'Order not found' };
  }

  const rawStatus = payload.current_status || 'In Transit';
  const mapped = mapShiprocketStatusToOrderStatus(rawStatus);
  const existingKeys = new Set(
    (order.shippingDetails?.trackingHistory || []).map(
      (h: { eventKey?: string }) => h.eventKey,
    ),
  );
  const history = [...(order.shippingDetails?.trackingHistory || [])];

  const topEventKey = `wh|${rawStatus}|${payload.current_timestamp || ''}`;
  if (!existingKeys.has(topEventKey)) {
    existingKeys.add(topEventKey);
    history.push({
      status: mapped.trackingLabel,
      activity: rawStatus,
      date: payload.current_timestamp
        ? new Date(payload.current_timestamp)
        : new Date(),
      eventKey: topEventKey,
    });
  }

  for (const scan of payload.scans || []) {
    const key = `${scan.status || ''}|${scan.activity || ''}|${scan.date || ''}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      history.push({
        status: scan.status || mapped.trackingLabel,
        activity: scan.activity || scan.status || 'Scan update',
        location: scan.location,
        date: scan.date ? new Date(scan.date) : new Date(),
        eventKey: key,
      });
    }
  }

  order.shippingDetails = {
    ...(order.shippingDetails || { trackingHistory: [] }),
    awbCode: payload.awb || order.shippingDetails?.awbCode,
    courierName: payload.courier_name || order.shippingDetails?.courierName,
    estimatedDeliveryDate:
      payload.etd || order.shippingDetails?.estimatedDeliveryDate,
    trackingStatus: mapped.trackingLabel,
    trackingHistory: history,
  };

  if (mapped.orderStatus && order.orderStatus !== mapped.orderStatus) {
    order.orderStatus = mapped.orderStatus;
    order.status = mapped.orderStatus;
    if (mapped.orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({
      status: mapped.orderStatus,
      note: `Shiprocket webhook: ${rawStatus}`,
      updatedBy: 'shiprocket-webhook',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return { processed: true, orderNumber: order.orderNumber };
}

export async function listAdminShipments(filterKey = 'all') {
  const orders = await Order.find({
    orderStatus: { $ne: 'Pending' },
    $nor: [{ paymentMethod: 'RAZORPAY', paymentStatus: 'Pending' }],
  })
    .sort({ createdAt: -1 })
    .lean();

  const matchesFilter = (o: (typeof orders)[number], key: string) => {
    const ts = (o.shippingDetails?.trackingStatus || '').toLowerCase();
    if (key === 'pending') return !o.shippingDetails?.shipmentId && o.orderStatus !== 'Cancelled';
    if (key === 'ready_to_ship') return ts === 'ready to ship' || ts === 'shipment created';
    if (key === 'pickup_scheduled') return ts === 'pickup scheduled';
    if (key === 'in_transit') return ts === 'in transit' || ts === 'picked up' || ts === 'out for delivery';
    if (key === 'delivered') return ts === 'delivered' || o.orderStatus === 'Delivered';
    if (key === 'rto') return ts.includes('rto') || o.orderStatus === 'Returned';
    return true;
  };

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => matchesFilter(o, 'pending')).length,
    ready_to_ship: orders.filter((o) => matchesFilter(o, 'ready_to_ship')).length,
    pickup_scheduled: orders.filter((o) => matchesFilter(o, 'pickup_scheduled')).length,
    in_transit: orders.filter((o) => matchesFilter(o, 'in_transit')).length,
    delivered: orders.filter((o) => matchesFilter(o, 'delivered')).length,
    rto: orders.filter((o) => matchesFilter(o, 'rto')).length,
  };

  const filtered =
    filterKey === 'all' ? orders : orders.filter((o) => matchesFilter(o, filterKey));

  return {
    counts,
    items: filtered.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      customer: o.customer,
      items: o.items,
      subtotal: o.subtotal,
      shipping: o.shipping,
      discount: o.discount,
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      status: o.status,
      shippingDetails: o.shippingDetails || undefined,
      createdAt: o.createdAt,
    })),
  };
}
