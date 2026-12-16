import { Router } from 'express';
import * as adminController from '@/modules/admin/admin.controller';
import {
  updateOrderStatusSchema,
  updateUserStatusSchema,
} from '@/modules/admin/admin.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const adminRouter = Router();

adminRouter.use(authenticate, authorize('admin'));

adminRouter.get('/dashboard', adminController.getDashboard);

adminRouter.get('/users', adminController.getUsers);
adminRouter.get('/users/:id', adminController.getUserDetails);
adminRouter.patch(
  '/users/:id/status',
  validate(updateUserStatusSchema),
  adminController.updateUserStatus,
);
adminRouter.get('/users/:id/orders', adminController.getUserOrders);

adminRouter.get('/orders', adminController.getOrders);
adminRouter.get('/orders/:id', adminController.getOrderDetails);
adminRouter.patch(
  '/orders/:id/status',
  validate(updateOrderStatusSchema),
  adminController.updateOrderStatus,
);
