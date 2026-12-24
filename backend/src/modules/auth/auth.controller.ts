import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { env } from '@/config/env';
import * as authService from '@/modules/auth/auth.service';
import { catchAsync } from '@/shared/utils/catchAsync';

const getSessionMeta = (req: Request, rememberMe?: boolean) => ({
  userAgent: req.headers['user-agent'] || 'Unknown',
  ipAddress: req.ip || req.socket.remoteAddress || 'Unknown',
  rememberMe,
});

const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
  expiresAt: Date,
) => {
  const isProd = env.NODE_ENV === 'production';
  res.cookie('om_refresh_token', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    expires: expiresAt,
    path: '/',
  });
  res.cookie('om_access_token', accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: env.JWT_ACCESS_EXPIRATION_MINUTES * 60 * 1000,
    path: '/',
  });
};

const clearAuthCookies = (res: Response) => {
  res.clearCookie('om_refresh_token', { path: '/' });
  res.clearCookie('om_access_token', { path: '/' });
};

export const sendDirectEmailOtp = catchAsync(
  async (req: Request, res: Response) => {
    const result = await authService.sendDirectEmailOtp(req.body);
    res.success(result, '6-digit verification code sent to your email.');
  },
);

export const verifyDirectEmailOtp = catchAsync(
  async (req: Request, res: Response) => {
    const result = await authService.verifyDirectEmailOtp(
      req.body,
      getSessionMeta(req, true),
    );
    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken,
      result.expiresAt,
    );
    res.success(result, 'Signed in successfully');
  },
);

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  res.success(
    result,
    'OTP sent to your email. Please verify to activate your account.',
    httpStatus.CREATED,
  );
});

export const verifyOtp = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.verifyRegistrationOtp(
    req.body,
    getSessionMeta(req, true),
  );
  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken,
    result.expiresAt,
  );
  res.success(result, 'Email verified and account activated');
});

export const resendOtp = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.resendOtp(req.body);
  res.success(result, 'A new 6-digit OTP has been sent to your email.');
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUser(
    req.body,
    getSessionMeta(req, req.body.rememberMe),
  );
  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken,
    result.expiresAt,
  );
  res.success(result, 'Logged in successfully');
});

export const adminLogin = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUser(
    req.body,
    getSessionMeta(req, req.body.rememberMe),
    { requireAdmin: true },
  );
  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken,
    result.expiresAt,
  );
  res.success(result, 'Admin logged in successfully');
});

export const refresh = catchAsync(async (req: Request, res: Response) => {
  const refreshToken =
    req.body?.refreshToken || req.cookies?.om_refresh_token || '';
  const result = await authService.refreshSession(
    refreshToken,
    getSessionMeta(req),
  );
  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken,
    result.expiresAt,
  );
  res.success(result, 'Session refreshed');
});

export const logout = catchAsync(async (_req: Request, res: Response) => {
  await authService.logoutSession();
  clearAuthCookies(res);
  res.success(null, 'Logged out successfully');
});

export const forgotPassword = catchAsync(
  async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body.email);
    res.success(
      result,
      'If an account exists with this email, a 6-digit OTP has been sent.',
    );
  },
);

export const verifyResetOtp = catchAsync(
  async (req: Request, res: Response) => {
    const result = await authService.verifyResetOtp(req.body);
    res.success(result, 'OTP verified. You may now set a new password.');
  },
);

export const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.resetPassword(
    req.body.token,
    req.body.password,
  );
  res.success(result, 'Password has been reset successfully');
});

export const verifyEmail = catchAsync(async (req: Request, res: Response) => {
  const user = await authService.verifyEmail(req.body.token);
  res.success(user, 'Email verified successfully');
});

export const resendVerification = catchAsync(
  async (req: Request, res: Response) => {
    const result = await authService.resendVerification(req.authUser!.sub);
    res.success(result, 'Verification token generated');
  },
);

export const changePassword = catchAsync(
  async (req: Request, res: Response) => {
    const result = await authService.changePassword(
      req.authUser!.sub,
      req.body.currentPassword,
      req.body.newPassword,
    );
    res.success(result, 'Password updated successfully');
  },
);

export const me = catchAsync(async (req: Request, res: Response) => {
  const user = await authService.getUserProfile(req.authUser!.sub);
  res.success(user);
});
