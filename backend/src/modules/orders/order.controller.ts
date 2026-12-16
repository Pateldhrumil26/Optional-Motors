import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as orderService from '@/modules/orders/order.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getRazorpayConfig = catchAsync(
  async (_req: Request, res: Response) => {
    res.success(orderService.getRazorpayPublicConfig());
  },
);

export const createOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await orderService.createOrder({
    ...req.body,
    userId: req.authUser?.sub || null,
  });
  res.success(order, 'Order placed successfully!', httpStatus.CREATED);
});

export const verifyPayment = catchAsync(async (req: Request, res: Response) => {
  const order = await orderService.verifyRazorpayPayment(
    String(req.params.id),
    req.body,
    req.authUser,
  );
  res.success(order, 'Payment verified successfully');
});

export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const orders = await orderService.listOrdersByUser(req.authUser!.sub);
  res.success(orders);
});

export const getOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await orderService.getOrderForUser(
    String(req.params.id),
    req.authUser!.sub,
    req.authUser!.role,
  );
  res.success(order);
});

export const cancelMyOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await orderService.cancelOrderByUser(
    String(req.params.id),
    req.authUser!.sub,
  );
  res.success(order, 'Order cancelled successfully');
});

export const getOrders = catchAsync(async (_req: Request, res: Response) => {
  const orders = await orderService.listOrders();
  res.success(orders);
});
