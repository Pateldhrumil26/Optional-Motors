import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as masterService from '@/modules/masters/master.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getPublicMasters = catchAsync(
  async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const data = await masterService.getPublicSiteMasters();
    res.success(data);
  },
);

export const listAdminMasters = catchAsync(
  async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const type = masterService.assertValidMasterType(String(req.params.type));
    const items = await masterService.listAdminMasters(type, {
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      status:
        typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.success(items);
  },
);

export const createAdminMaster = catchAsync(
  async (req: Request, res: Response) => {
    const type = masterService.assertValidMasterType(String(req.params.type));
    const created = await masterService.createMasterRecord(type, req.body);
    res.success(created, 'Master record created', httpStatus.CREATED);
  },
);

export const updateAdminMaster = catchAsync(
  async (req: Request, res: Response) => {
    const type = masterService.assertValidMasterType(String(req.params.type));
    const updated = await masterService.updateMasterRecord(
      type,
      String(req.params.id),
      req.body,
    );
    res.success(updated, 'Master record updated');
  },
);

export const deleteAdminMaster = catchAsync(
  async (req: Request, res: Response) => {
    const type = masterService.assertValidMasterType(String(req.params.type));
    const result = await masterService.deleteMasterRecord(
      type,
      String(req.params.id),
    );
    res.success(result, 'Master record deleted');
  },
);
