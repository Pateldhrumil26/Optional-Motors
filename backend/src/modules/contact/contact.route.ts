import { Router } from 'express';
import * as contactController from '@/modules/contact/contact.controller';
import { createContactSchema } from '@/modules/contact/contact.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const contactRouter = Router();

contactRouter.post(
  '/',
  validate(createContactSchema),
  contactController.submitMessage,
);

export const adminContactsRouter = Router();
adminContactsRouter.use(authenticate, authorize('admin'));
adminContactsRouter.get('/', contactController.listAdminMessages);
adminContactsRouter.delete('/:id', contactController.deleteAdminMessage);
