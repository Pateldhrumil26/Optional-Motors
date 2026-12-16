import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as discountService from '@/modules/discounts/discount.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getPublicOffers = catchAsync(async (_req: Request, res: Response) => {
  const offers = await discountService.listPublicOffers();
  res.success(offers);
});

export const calculateCart = catchAsync(async (req: Request, res: Response) => {
  const pricing = await discountService.calculateCartPricing({
    items: req.body.items,
    couponCode: req.body.couponCode,
    userId: req.authUser?.sub || null,
  });
  res.success(pricing);
});

export const listAdminDiscounts = catchAsync(
  async (req: Request, res: Response) => {
    const data = await discountService.listAdminDiscounts({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.success(data);
  },
);

export const createDiscount = catchAsync(
  async (req: Request, res: Response) => {
    const created = await discountService.createAdminDiscount(req.body);
    res.success(created, 'Discount created successfully', httpStatus.CREATED);
  },
);

export const updateDiscount = catchAsync(
  async (req: Request, res: Response) => {
    const updated = await discountService.updateAdminDiscount(
      String(req.params.id),
      req.body,
    );
    res.success(updated, 'Discount updated successfully');
  },
);

export const toggleDiscount = catchAsync(
  async (req: Request, res: Response) => {
    const updated = await discountService.toggleAdminDiscount(
      String(req.params.id),
    );
    res.success(updated, 'Discount status updated');
  },
);

export const deleteDiscount = catchAsync(
  async (req: Request, res: Response) => {
    const result = await discountService.deleteAdminDiscount(
      String(req.params.id),
    );
    res.success(result, 'Discount deleted');
  },
);
