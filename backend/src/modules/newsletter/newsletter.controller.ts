import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as newsletterService from '@/modules/newsletter/newsletter.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const subscribe = catchAsync(async (req: Request, res: Response) => {
  const result = await newsletterService.subscribeEmail(req.body.email);
  const message = result.alreadySubscribed
    ? 'You are already subscribed to Saturn Light updates.'
    : 'Subscribed! Watch your inbox for new Saturn Light collections.';
  res.success(result, message, result.alreadySubscribed ? httpStatus.OK : httpStatus.CREATED);
});
