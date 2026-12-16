import express from 'express';
import {
  createLegalPageHandler,
  deleteLegalPageHandler,
  getCheckoutPoliciesHandler,
  getPublicLegalPageBySlugHandler,
  getPublicLegalPagesHandler,
  listAdminLegalPagesHandler,
  listLegalAcceptancesHandler,
  toggleLegalStatusHandler,
  updateLegalPageHandler,
} from '@/modules/legal/legal.controller';
import {
  createLegalPageSchema,
  toggleLegalStatusSchema,
  updateLegalPageSchema,
} from '@/modules/legal/legal.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const publicLegalRouter = express.Router();
publicLegalRouter.get('/', getPublicLegalPagesHandler);
publicLegalRouter.get('/checkout-policies', getCheckoutPoliciesHandler);
publicLegalRouter.get('/:slug', getPublicLegalPageBySlugHandler);

export const adminLegalRouter = express.Router();
adminLegalRouter.use(authenticate, authorize('admin'));
adminLegalRouter.get('/', listAdminLegalPagesHandler);
adminLegalRouter.get('/acceptances', listLegalAcceptancesHandler);
adminLegalRouter.post(
  '/',
  validate(createLegalPageSchema),
  createLegalPageHandler,
);
adminLegalRouter.patch(
  '/:id',
  validate(updateLegalPageSchema),
  updateLegalPageHandler,
);
adminLegalRouter.patch(
  '/:id/status',
  validate(toggleLegalStatusSchema),
  toggleLegalStatusHandler,
);
adminLegalRouter.delete('/:id', deleteLegalPageHandler);
