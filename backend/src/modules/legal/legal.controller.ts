import { Request, Response } from 'express';
import httpStatus from 'http-status';
import {
  createLegalPage,
  deleteLegalPage,
  getPublicCheckoutPolicies,
  getPublicLegalPageBySlug,
  listAdminLegalPages,
  listLegalAcceptances,
  listPublicLegalPages,
  toggleLegalPageStatus,
  updateLegalPage,
} from '@/modules/legal/legal.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getPublicLegalPagesHandler = catchAsync(
  async (_req: Request, res: Response) => {
    const pages = await listPublicLegalPages();
    res.success(pages);
  },
);

export const getCheckoutPoliciesHandler = catchAsync(
  async (_req: Request, res: Response) => {
    const pages = await getPublicCheckoutPolicies();
    res.success(pages);
  },
);

export const getPublicLegalPageBySlugHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = await getPublicLegalPageBySlug(String(req.params.slug || ''));
    res.success(page);
  },
);

export const listAdminLegalPagesHandler = catchAsync(
  async (req: Request, res: Response) => {
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    const status =
      typeof req.query.status === 'string' ? req.query.status : undefined;
    const pages = await listAdminLegalPages({ search, status });
    res.success(pages);
  },
);

export const createLegalPageHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = await createLegalPage(req.body);
    res.success(page, 'Legal policy created successfully', httpStatus.CREATED);
  },
);

export const updateLegalPageHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = await updateLegalPage(String(req.params.id || ''), req.body);
    res.success(page, 'Legal policy updated successfully');
  },
);

export const toggleLegalStatusHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = await toggleLegalPageStatus(
      String(req.params.id || ''),
      req.body,
    );
    res.success(page, 'Legal policy status updated');
  },
);

export const deleteLegalPageHandler = catchAsync(
  async (req: Request, res: Response) => {
    await deleteLegalPage(String(req.params.id || ''));
    res.success(null, 'Legal policy deleted');
  },
);

export const listLegalAcceptancesHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const result = await listLegalAcceptances(page, limit);
    res.success(result);
  },
);
