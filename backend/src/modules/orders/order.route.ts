import { Router } from 'express';
import httpStatus from 'http-status';
import { Order } from '@/modules/orders/order.model';
import * as orderController from '@/modules/orders/order.controller';
import {
  createOrderSchema,
  verifyPaymentSchema,
} from '@/modules/orders/order.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';
import { ApiError } from '@/shared/utils/ApiError';
import { catchAsync } from '@/shared/utils/catchAsync';

export const ordersRouter = Router();

ordersRouter.get('/razorpay-key', orderController.getRazorpayConfig);
ordersRouter.post(
  '/track',
  catchAsync(async (req, res) => {
    const orderNumber = String(req.body?.orderNumber || '').trim();
    const contact = String(req.body?.contact || '').trim().toLowerCase();
    if (!orderNumber || !contact) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Enter both Order Number and Email or 10-digit Mobile Number.',
      );
    }
    const order = await Order.findOne({
      orderNumber: { $regex: new RegExp(`^${orderNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (!order) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Order not found. Please check your Order Number.');
    }
    const emailMatch = (order.customer?.email || '').trim().toLowerCase() === contact;
    const phoneDigits = contact.replace(/\D/g, '');
    const phoneMatch =
      phoneDigits.length >= 10 &&
      (order.customer?.mobile || '').replace(/\D/g, '').endsWith(phoneDigits.slice(-10));
    if (!emailMatch && !phoneMatch) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'Email or mobile number does not match this order.',
      );
    }
    res.success({
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      total: order.total,
      city: order.customer?.city,
      state: order.customer?.state,
      items: (order.items || []).map((i: { name: string; qty: number; price: number }) => ({
        name: i.name,
        qty: i.qty,
        price: i.price,
      })),
      shippingDetails: order.shippingDetails || null,
      statusHistory: order.statusHistory || [],
      createdAt: order.createdAt,
    });
  }),
);
ordersRouter.post(
  '/',
  authenticate,
  validate(createOrderSchema),
  orderController.createOrder,
);
ordersRouter.post(
  '/:id/verify-payment',
  authenticate,
  validate(verifyPaymentSchema),
  orderController.verifyPayment,
);
ordersRouter.get('/my-orders', authenticate, orderController.getMyOrders);
ordersRouter.get('/', authenticate, authorize('admin'), orderController.getOrders);
ordersRouter.get('/:id', authenticate, orderController.getOrder);
ordersRouter.patch('/:id/cancel', authenticate, orderController.cancelMyOrder);
