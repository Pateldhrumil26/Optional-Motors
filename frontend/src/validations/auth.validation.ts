import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from './common.validation';

export interface RegisterFormErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

export function validateRegisterForm(values: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  const nameErr = validateName(values.name, 2, 'Full name');
  if (nameErr) errors.name = nameErr;

  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  const pwdErr = validatePassword(values.password, 6, 'Password');
  if (pwdErr) errors.password = pwdErr;

  const confirmErr = validateConfirmPassword(
    values.password,
    values.confirmPassword,
  );
  if (confirmErr) errors.confirmPassword = confirmErr;

  if (!values.acceptTerms) {
    errors.acceptTerms = 'You must accept the Terms & Conditions';
  }

  return errors;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export function validateLoginForm(values: {
  email: string;
  password: string;
}): LoginFormErrors {
  const errors: LoginFormErrors = {};

  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  if (!values.password) {
    errors.password = 'Password is required';
  }

  return errors;
}

export interface ResetPasswordFormErrors {
  token?: string;
  password?: string;
  confirmPassword?: string;
}

export function validateResetPasswordForm(values: {
  token?: string;
  requireToken?: boolean;
  password: string;
  confirmPassword: string;
}): ResetPasswordFormErrors {
  const errors: ResetPasswordFormErrors = {};

  if (values.requireToken && (!values.token || values.token.trim().length < 10)) {
    errors.token = 'Valid reset token is required';
  }

  const pwdErr = validatePassword(values.password, 6, 'New password');
  if (pwdErr) errors.password = pwdErr;

  const confirmErr = validateConfirmPassword(
    values.password,
    values.confirmPassword,
  );
  if (confirmErr) errors.confirmPassword = confirmErr;

  return errors;
}

export interface ChangePasswordFormErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

export function validateChangePasswordForm(values: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}): ChangePasswordFormErrors {
  const errors: ChangePasswordFormErrors = {};

  if (!values.currentPassword) {
    errors.currentPassword = 'Current password is required';
  }

  const newPwdErr = validatePassword(values.newPassword, 6, 'New password');
  if (newPwdErr) errors.newPassword = newPwdErr;

  const confirmErr = validateConfirmPassword(
    values.newPassword,
    values.confirmNewPassword,
    'New passwords',
  );
  if (confirmErr) errors.confirmNewPassword = confirmErr;

  return errors;
}
