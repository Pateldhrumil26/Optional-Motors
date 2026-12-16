import { Router } from 'express';
import * as masterController from '@/modules/masters/master.controller';
import {
  createMasterSchema,
  updateMasterSchema,
} from '@/modules/masters/master.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const publicMastersRouter = Router();

publicMastersRouter.get('/public', masterController.getPublicMasters);

export const adminMastersRouter = Router();

adminMastersRouter.use(authenticate, authorize('admin'));

adminMastersRouter.get('/:type', masterController.listAdminMasters);
adminMastersRouter.post(
  '/:type',
  validate(createMasterSchema),
  masterController.createAdminMaster,
);
adminMastersRouter.patch(
  '/:type/:id',
  validate(updateMasterSchema),
  masterController.updateAdminMaster,
);
adminMastersRouter.delete('/:type/:id', masterController.deleteAdminMaster);
