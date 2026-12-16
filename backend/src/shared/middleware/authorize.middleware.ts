import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import type { UserRole } from '@/modules/users/user.model';
import { ApiError } from '@/shared/utils/ApiError';

export type AllowedRole = UserRole | 'ADMIN' | 'CUSTOMER';

export const authorize = (...roles: AllowedRole[]) => {
  const normalizedAllowed = roles.map((r) => r.toLowerCase() as UserRole);

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new ApiError(httpStatus.UNAUTHORIZED, 'Authentication required'));
      return;
    }

    if (
      normalizedAllowed.length > 0 &&
      !normalizedAllowed.includes(req.authUser.role)
    ) {
      next(new ApiError(httpStatus.FORBIDDEN, 'Insufficient permissions'));
      return;
    }

    next();
  };
};
