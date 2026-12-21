import { z } from 'zod';

const phoneRegex = /^\d{10}$/;
const otpRegex = /^\d{6}$/;

export const registerSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
      email: z.string().trim().email('Valid email address is required'),
      phone: z
        .string()
        .trim()
        .regex(phoneRegex, 'Enter a valid 10-digit mobile number'),
      password: z
        .string()
        .min(6, 'Password must be at least 6 characters')
        .max(100, 'Password is too long'),
      confirmPassword: z.string().min(1, 'Please confirm your password'),
      acceptTerms: z.literal(true, {
        message: 'You must accept the Terms & Conditions to register',
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }),
};

export const verifyOtpSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email address is required'),
    otp: z
      .string()
      .trim()
      .regex(otpRegex, 'Enter a valid 6-digit OTP code'),
  }),
};

export const emailOtpSendSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email address is required'),
  }),
};

export const emailOtpVerifySchema = {
  body: z.object({
    email: z.string().trim().email('Valid email address is required'),
    otp: z
      .string()
      .trim()
      .regex(otpRegex, 'Enter a valid 6-digit OTP code'),
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().optional(),
  }),
};

export const resendOtpSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email address is required'),
    purpose: z.enum(['register', 'forgot_password']).default('register'),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email is required'),
    password: z.string().min(1, 'Password is required'),
    rememberMe: z.boolean().optional().default(false),
  }),
};

export const refreshSchema = {
  body: z
    .object({
      refreshToken: z.string().trim().optional(),
    })
    .optional(),
};

export const forgotPasswordSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email address is required'),
  }),
};

export const verifyResetOtpSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email address is required'),
    otp: z
      .string()
      .trim()
      .regex(otpRegex, 'Enter a valid 6-digit OTP code'),
  }),
};

export const resetPasswordSchema = {
  body: z
    .object({
      token: z.string().trim().min(10, 'Valid reset token is required'),
      password: z.string().min(6, 'Password must be at least 6 characters'),
      confirmPassword: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }),
};

export const verifyEmailSchema = {
  body: z.object({
    token: z.string().trim().min(10, 'Valid verification token is required'),
  }),
};

export const changePasswordSchema = {
  body: z
    .object({
      currentPassword: z.string().min(1, 'Current password is required'),
      newPassword: z
        .string()
        .min(6, 'New password must be at least 6 characters')
        .max(100),
      confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: 'New passwords do not match',
      path: ['confirmNewPassword'],
    }),
};
