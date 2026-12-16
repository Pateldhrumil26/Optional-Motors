import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { ApiError } from '@/shared/utils/ApiError';

export const errorConverter = (
  err: unknown,
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  if (err instanceof ApiError) {
    next(err);
    return;
  }

  if (err instanceof ZodError) {
    next(
      new ApiError(
        httpStatus.BAD_REQUEST,
        'Validation error',
        true,
        err.flatten().fieldErrors,
      ),
    );
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    next(new ApiError(httpStatus.BAD_REQUEST, `Invalid ${err.path}: ${err.value}`));
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    next(new ApiError(httpStatus.BAD_REQUEST, messages.join(', ')));
    return;
  }

  const errorObj = err as Error & { statusCode?: number };
  const statusCode =
    errorObj.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
  const message =
    errorObj.message || String(httpStatus[statusCode as keyof typeof httpStatus] || 'Internal Server Error');

  next(new ApiError(statusCode, message, false, undefined, errorObj.stack));
};

export const errorHandler = (
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let { statusCode, message } = err;
  if (env.NODE_ENV === 'production' && !err.isOperational) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message = 'Internal Server Error';
  }

  if (env.NODE_ENV === 'development') {
    logger.error(err.stack || err.message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
    ...(env.NODE_ENV === 'development' && err.stack ? { stack: err.stack } : {}),
  });
};
