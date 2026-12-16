import { Request, Response } from 'express';
import * as reportsService from '@/modules/reports/reports.service';
import type { ReportFilterQuery } from '@/modules/reports/reports.validation';
import { catchAsync } from '@/shared/utils/catchAsync';

const q = (req: Request) => req.query as unknown as Partial<ReportFilterQuery>;

export const getOverview = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getOverviewReport(q(req));
  res.success(data);
});

export const getSales = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getSalesReport(q(req));
  res.success(data);
});

export const getProducts = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getProductReport(q(req));
  res.success(data);
});

export const getCustomers = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getCustomerReport(q(req));
  res.success(data);
});

export const getCustomerOrders = catchAsync(
  async (req: Request, res: Response) => {
    const data = await reportsService.getCustomerOrderHistoryReport(
      String(req.params.customerId),
    );
    res.success(data);
  },
);

export const getCategories = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getCategoryReport(q(req));
  res.success(data);
});

export const getOrders = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getOrderReport(q(req));
  res.success(data);
});

export const getPayments = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getPaymentReport(q(req));
  res.success(data);
});

export const getCatalogs = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getCatalogReport(q(req));
  res.success(data);
});

export const getVehicles = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getVehicleReport(q(req));
  res.success(data);
});

export const getLocations = catchAsync(async (req: Request, res: Response) => {
  const data = await reportsService.getLocationReport(q(req));
  res.success(data);
});

export const getProfitDiscounts = catchAsync(
  async (req: Request, res: Response) => {
    const data = await reportsService.getProfitDiscountReport(q(req));
    res.success(data);
  },
);

export const getRegistrations = catchAsync(
  async (req: Request, res: Response) => {
    const data = await reportsService.getRegistrationReport(q(req));
    res.success(data);
  },
);

export const getReviews = catchAsync(async (_req: Request, res: Response) => {
  const data = await reportsService.getReviewReport();
  res.success(data);
});
