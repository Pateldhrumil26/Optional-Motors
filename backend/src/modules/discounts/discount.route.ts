import { Router } from 'express';
import * as discountController from '@/modules/discounts/discount.controller';
import {
  createDiscountSchema,
  updateDiscountSchema,
  validateCartPricingSchema,
} from '@/modules/discounts/discount.validation';
import {
  authenticate,
  optionalAuthenticate,
} from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const publicDiscountsRouter = Router();
publicDiscountsRouter.get('/offers', discountController.getPublicOffers);
publicDiscountsRouter.post(
  '/calculate-cart',
  optionalAuthenticate,
  validate(validateCartPricingSchema),
  discountController.calculateCart,
);

export const adminDiscountsRouter = Router();
adminDiscountsRouter.use(authenticate, authorize('admin'));
adminDiscountsRouter.get('/', discountController.listAdminDiscounts);
adminDiscountsRouter.post(
  '/',
  validate(createDiscountSchema),
  discountController.createDiscount,
);
adminDiscountsRouter.patch(
  '/:id',
  validate(updateDiscountSchema),
  discountController.updateDiscount,
);
adminDiscountsRouter.patch('/:id/toggle', discountController.toggleDiscount);
adminDiscountsRouter.delete('/:id', discountController.deleteDiscount);
