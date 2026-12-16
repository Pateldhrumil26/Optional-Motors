import { NextFunction, Request, Response } from 'express';

declare global {
  namespace Express {
    interface Response {
      success: <T>(data: T, message?: string, statusCode?: number) => Response;
    }
  }
}

export const responseMiddleware = (
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  res.success = function <T>(
    data: T,
    message = 'Success',
    statusCode = 200,
  ): Response {
    return this.status(statusCode).json({
      success: true,
      message,
      data,
    });
  };
  next();
};
