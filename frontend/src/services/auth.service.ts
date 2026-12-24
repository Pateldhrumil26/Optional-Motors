import { apiRequest } from '@/services/api';
import { ENDPOINTS } from '@/services/endpoints';
import type { AuthResponse, UserProfile } from '@/types';

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterOtpChallenge {
  requiresVerification: true;
  email: string;
  maskedEmail: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  devOtp?: string;
}

export interface ForgotPasswordOtpResponse {
  sent: boolean;
  maskedEmail: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  devOtp?: string;
}

export async function registerCustomerApi(
  payload: RegisterPayload,
): Promise<RegisterOtpChallenge> {
  const res = await apiRequest<RegisterOtpChallenge>(ENDPOINTS.AUTH_REGISTER, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function verifyRegistrationOtpApi(payload: {
  email: string;
  otp: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>(ENDPOINTS.AUTH_VERIFY_OTP, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function resendOtpApi(payload: {
  email: string;
  purpose: 'register' | 'forgot_password';
}): Promise<ForgotPasswordOtpResponse> {
  const res = await apiRequest<ForgotPasswordOtpResponse>(
    ENDPOINTS.AUTH_RESEND_OTP,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function sendDirectEmailOtpApi(payload: {
  email: string;
}): Promise<{
  sent: boolean;
  isNewUser: boolean;
  email: string;
  maskedEmail: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  devOtp?: string;
}> {
  const res = await apiRequest<{
    sent: boolean;
    isNewUser: boolean;
    email: string;
    maskedEmail: string;
    expiresInSeconds: number;
    resendCooldownSeconds: number;
    devOtp?: string;
  }>(ENDPOINTS.AUTH_EMAIL_OTP_SEND, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function verifyDirectEmailOtpApi(payload: {
  email: string;
  otp: string;
  name?: string;
  phone?: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>(ENDPOINTS.AUTH_EMAIL_OTP_VERIFY, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function loginCustomerApi(
  payload: LoginPayload,
): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>(ENDPOINTS.AUTH_LOGIN, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function loginAdminApi(
  payload: LoginPayload,
): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>(ENDPOINTS.AUTH_ADMIN_LOGIN, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function logoutApi(refreshToken?: string | null): Promise<void> {
  await apiRequest<null>(ENDPOINTS.AUTH_LOGOUT, {
    method: 'POST',
    skipAuthRefresh: true,
    body: JSON.stringify(refreshToken ? { refreshToken } : {}),
  });
}

export async function fetchCurrentUserApi(): Promise<UserProfile> {
  const res = await apiRequest<UserProfile>(ENDPOINTS.AUTH_ME);
  return res.data;
}

export async function forgotPasswordApi(
  email: string,
): Promise<ForgotPasswordOtpResponse> {
  const res = await apiRequest<ForgotPasswordOtpResponse>(
    ENDPOINTS.AUTH_FORGOT_PASSWORD,
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    },
  );
  return res.data;
}

export async function verifyResetOtpApi(payload: {
  email: string;
  otp: string;
}): Promise<{ verified: boolean; resetToken: string }> {
  const res = await apiRequest<{ verified: boolean; resetToken: string }>(
    ENDPOINTS.AUTH_VERIFY_RESET_OTP,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function resetPasswordApi(payload: {
  token: string;
  password: string;
  confirmPassword: string;
}): Promise<{ reset: boolean }> {
  const res = await apiRequest<{ reset: boolean }>(
    ENDPOINTS.AUTH_RESET_PASSWORD,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function verifyEmailApi(token: string): Promise<UserProfile> {
  const res = await apiRequest<UserProfile>(ENDPOINTS.AUTH_VERIFY_EMAIL, {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  return res.data;
}

export async function resendVerificationApi(): Promise<{
  sent?: boolean;
  alreadyVerified?: boolean;
  verificationToken?: string;
}> {
  const res = await apiRequest<{
    sent?: boolean;
    alreadyVerified?: boolean;
    verificationToken?: string;
  }>(ENDPOINTS.AUTH_RESEND_VERIFICATION, {
    method: 'POST',
  });
  return res.data;
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}): Promise<{ changed: boolean }> {
  const res = await apiRequest<{ changed: boolean }>(
    ENDPOINTS.AUTH_CHANGE_PASSWORD,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}
