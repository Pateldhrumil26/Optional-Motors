import { Router } from 'express';
import * as newsletterController from '@/modules/newsletter/newsletter.controller';
import { subscribeSchema } from '@/modules/newsletter/newsletter.validation';
import { validate } from '@/shared/middleware/validate.middleware';

export const newsletterRouter = Router();

newsletterRouter.post(
  '/',
  validate(subscribeSchema),
  newsletterController.subscribe,
);
