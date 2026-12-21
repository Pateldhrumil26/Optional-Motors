import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '@/config/env';
import * as authController from '@/modules/auth/auth.controller';
import {
  changePasswordSchema,
  emailOtpSendSchema,
  emailOtpVerifySchema,
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  verifyOtpSchema,
  verifyResetOtpSchema,
} from '@/modules/auth/auth.validation';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'production' ? 30 : 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'production' ? 15 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many OTP requests. Please try again later.',
  },
});

authRouter.post(
  '/email-otp/send',
  otpLimiter,
  validate(emailOtpSendSchema),
  authController.sendDirectEmailOtp,
);
authRouter.post(
  '/email-otp/verify',
  authLimiter,
  validate(emailOtpVerifySchema),
  authController.verifyDirectEmailOtp,
);
authRouter.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  authController.register,
);
authRouter.post(
  '/verify-otp',
  authLimiter,
  validate(verifyOtpSchema),
  authController.verifyOtp,
);
authRouter.post(
  '/resend-otp',
  otpLimiter,
  validate(resendOtpSchema),
  authController.resendOtp,
);
authRouter.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  authController.login,
);
authRouter.post(
  '/admin/login',
  authLimiter,
  validate(loginSchema),
  authController.adminLogin,
);
authRouter.post('/refresh', validate(refreshSchema), authController.refresh);
authRouter.post('/logout', authController.logout);
authRouter.post(
  '/forgot-password',
  otpLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);
authRouter.post(
  '/verify-reset-otp',
  authLimiter,
  validate(verifyResetOtpSchema),
  authController.verifyResetOtp,
);
authRouter.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword,
);
authRouter.post(
  '/verify-email',
  validate(verifyEmailSchema),
  authController.verifyEmail,
);
authRouter.post(
  '/resend-verification',
  authenticate,
  authController.resendVerification,
);
authRouter.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword,
);
authRouter.get('/me', authenticate, authController.me);
