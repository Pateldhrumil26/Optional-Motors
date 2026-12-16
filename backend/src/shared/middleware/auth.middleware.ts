import { NextFunction, Request, Response } from 'express';
import {
  authenticate,
  type AuthPayload,
} from '@/shared/middleware/authenticate.middleware';
import {
  authorize,
  type AllowedRole,
} from '@/shared/middleware/authorize.middleware';

export type { AuthPayload };
export { authenticate, authorize };

export const requireAuth = (roles?: AllowedRole[]) => {
  const roleGuard = roles && roles.length > 0 ? authorize(...roles) : null;

  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    await authenticate(req, res, (err?: unknown) => {
      if (err) {
        next(err);
        return;
      }
      if (roleGuard) {
        roleGuard(req, res, next);
        return;
      }
      next();
    });
  };
};
