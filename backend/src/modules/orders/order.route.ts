import { Router } from 'express';
import * as orderController from '@/modules/orders/order.controller';
import {
  createOrderSchema,
  verifyPaymentSchema,
} from '@/modules/orders/order.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const ordersRouter = Router();

ordersRouter.get('/razorpay-key', orderController.getRazorpayConfig);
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
