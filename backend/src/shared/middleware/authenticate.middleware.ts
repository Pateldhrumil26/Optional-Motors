import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { User, type UserRole } from '@/modules/users/user.model';
import { ApiError } from '@/shared/utils/ApiError';

export interface AuthPayload {
  sub: string;
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthPayload;
    }
  }
}

function extractAccessToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookieToken = req.cookies?.om_access_token;
  if (typeof cookieToken === 'string' && cookieToken.trim()) {
    return cookieToken.trim();
  }
  return undefined;
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = extractAccessToken(req);

  if (!token) {
    next(new ApiError(httpStatus.UNAUTHORIZED, 'Authentication required'));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    const user = await User.findById(payload.sub).select('role accountStatus email');

    if (!user) {
      next(new ApiError(httpStatus.UNAUTHORIZED, 'Account no longer exists'));
      return;
    }

    if (user.accountStatus === 'blocked') {
      next(
        new ApiError(
          httpStatus.FORBIDDEN,
          'Your account has been blocked. Please contact support.',
        ),
      );
      return;
    }

    req.authUser = {
      sub: String(user._id),
      email: user.email,
      role: user.role,
    };
    next();
  } catch {
    next(new ApiError(httpStatus.UNAUTHORIZED, 'Invalid or expired token'));
  }
};

export const optionalAuthenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = extractAccessToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    const user = await User.findById(payload.sub).select('role accountStatus email');
    if (user && user.accountStatus === 'active') {
      req.authUser = {
        sub: String(user._id),
        email: user.email,
        role: user.role,
      };
    }
  } catch {
    // ignore invalid optional token
  }
  next();
};
