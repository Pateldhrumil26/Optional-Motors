import { Request, Response } from 'express';
import * as adminService from '@/modules/admin/admin.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getDashboard = catchAsync(async (_req: Request, res: Response) => {
  const data = await adminService.getDashboardData();
  res.success(data);
});

export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.listCustomers({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
    q: typeof req.query.q === 'string' ? req.query.q : undefined,
    status: typeof req.query.status === 'string' ? req.query.status : undefined,
    sortBy: typeof req.query.sortBy === 'string' ? req.query.sortBy : undefined,
    sortOrder:
      typeof req.query.sortOrder === 'string' ? req.query.sortOrder : undefined,
  });
  res.success(result);
});

export const getUserDetails = catchAsync(
  async (req: Request, res: Response) => {
    const details = await adminService.getCustomerDetails(String(req.params.id));
    res.success(details);
  },
);

export const updateUserStatus = catchAsync(
  async (req: Request, res: Response) => {
    const updated = await adminService.updateCustomerStatus(
      String(req.params.id),
      req.body.accountStatus,
      req.authUser!.sub,
    );
    res.success(updated, `Customer status updated to ${req.body.accountStatus}`);
  },
);

export const getUserOrders = catchAsync(async (req: Request, res: Response) => {
  const orders = await adminService.getCustomerOrders(String(req.params.id));
  res.success(orders);
});

export const getOrders = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.listAdminOrders({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 15,
    q: typeof req.query.q === 'string' ? req.query.q : undefined,
    orderStatus:
      typeof req.query.orderStatus === 'string'
        ? req.query.orderStatus
        : undefined,
    paymentMethod:
      typeof req.query.paymentMethod === 'string'
        ? req.query.paymentMethod
        : undefined,
    paymentStatus:
      typeof req.query.paymentStatus === 'string'
        ? req.query.paymentStatus
        : undefined,
    dateFrom:
      typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
    dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
    userId: typeof req.query.userId === 'string' ? req.query.userId : undefined,
  });
  res.success(result);
});

export const getOrderDetails = catchAsync(
  async (req: Request, res: Response) => {
    const order = await adminService.getAdminOrderById(String(req.params.id));
    res.success(order);
  },
);

export const updateOrderStatus = catchAsync(
  async (req: Request, res: Response) => {
    const order = await adminService.updateAdminOrderStatus(
      String(req.params.id),
      req.body,
      req.authUser!.sub,
    );
    res.success(order, 'Order status updated successfully');
  },
);
