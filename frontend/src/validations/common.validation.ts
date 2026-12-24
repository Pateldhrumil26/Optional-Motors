export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\d{10}$/;
export const PIN_REGEX = /^\d{6}$/;
export const OTP_REGEX = /^\d{6}$/;

export function validateName(
  value: string,
  minLength = 2,
  label = 'Full name',
): string | undefined {
  if (value.trim().length < minLength) {
    return `${label} must be at least ${minLength} characters`;
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  if (!EMAIL_REGEX.test(value.trim())) {
    return 'Enter a valid email address';
  }
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  if (!PHONE_REGEX.test(value.trim())) {
    return 'Enter a valid 10-digit mobile number';
  }
  return undefined;
}

export function validatePinCode(value: string): string | undefined {
  if (!PIN_REGEX.test(value.trim())) {
    return 'Enter a valid 6-digit PIN code';
  }
  return undefined;
}

export function validateOtpCode(value: string): string | undefined {
  if (!OTP_REGEX.test(value.trim())) {
    return 'Please enter the complete 6-digit OTP code.';
  }
  return undefined;
}

export function validatePassword(
  value: string,
  minLength = 6,
  label = 'Password',
): string | undefined {
  if (value.length < minLength) {
    return `${label} must be at least ${minLength} characters`;
  }
  if (value.length > 100) {
    return `${label} is too long`;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
  label = 'Passwords',
): string | undefined {
  if (!confirmPassword) {
    return 'Please confirm your password';
  }
  if (confirmPassword !== password) {
    return `${label} do not match`;
  }
  return undefined;
}

export function hasValidationErrors<T extends object>(errors: T): boolean {
  return Object.values(errors).some(Boolean);
}
