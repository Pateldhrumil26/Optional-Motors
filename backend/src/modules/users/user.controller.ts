import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as userService from '@/modules/users/user.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getMe = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.getMyProfile(req.authUser!.sub);
  res.success(user);
});

export const updateMe = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.updateMyProfile(req.authUser!.sub, req.body);
  res.success(user, 'Profile updated successfully');
});

export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const result = await userService.getMyOrders(req.authUser!.sub, page, limit);
  res.success(result);
});

export const getMyAddresses = catchAsync(
  async (req: Request, res: Response) => {
    const addresses = await userService.listMyAddresses(req.authUser!.sub);
    res.success(addresses);
  },
);

export const createMyAddress = catchAsync(
  async (req: Request, res: Response) => {
    const address = await userService.createMyAddress(
      req.authUser!.sub,
      req.body,
    );
    res.success(address, 'Address added', httpStatus.CREATED);
  },
);

export const updateMyAddress = catchAsync(
  async (req: Request, res: Response) => {
    const address = await userService.updateMyAddress(
      req.authUser!.sub,
      String(req.params.addressId),
      req.body,
    );
    res.success(address, 'Address updated');
  },
);

export const deleteMyAddress = catchAsync(
  async (req: Request, res: Response) => {
    const result = await userService.deleteMyAddress(
      req.authUser!.sub,
      String(req.params.addressId),
    );
    res.success(result, 'Address removed');
  },
);
