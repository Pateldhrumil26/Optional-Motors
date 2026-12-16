import { Request, Response } from 'express';
import * as reviewService from '@/modules/reviews/review.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getReviews = catchAsync(async (_req: Request, res: Response) => {
  const reviews = await reviewService.listReviews();
  res.success(reviews);
});
