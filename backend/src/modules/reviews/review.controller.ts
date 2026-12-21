import { Request, Response } from 'express';
import * as reviewService from '@/modules/reviews/review.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getReviews = catchAsync(async (req: Request, res: Response) => {
  const productId =
    typeof req.query.productId === 'string' && req.query.productId.trim()
      ? req.query.productId.trim()
      : undefined;
  const reviews = await reviewService.listReviews(productId);
  res.success(reviews);
});
