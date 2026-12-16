import { Router } from 'express';
import * as userController from '@/modules/users/user.controller';
import {
  createAddressSchema,
  updateAddressSchema,
  updateProfileSchema,
} from '@/modules/users/user.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get('/me', userController.getMe);
usersRouter.patch('/me', validate(updateProfileSchema), userController.updateMe);
usersRouter.get('/me/orders', userController.getMyOrders);

usersRouter.get('/me/addresses', userController.getMyAddresses);
usersRouter.post(
  '/me/addresses',
  validate(createAddressSchema),
  userController.createMyAddress,
);
usersRouter.patch(
  '/me/addresses/:addressId',
  validate(updateAddressSchema),
  userController.updateMyAddress,
);
usersRouter.delete('/me/addresses/:addressId', userController.deleteMyAddress);
