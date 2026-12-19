import {
  validateEmail,
  validateName,
  validatePhone,
} from './common.validation';

export interface ContactFormErrors {
  name?: string;
  mobile?: string;
  email?: string;
  message?: string;
}

export function validateContactForm(values: {
  name: string;
  mobile: string;
  email: string;
  message: string;
}): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const nameErr = validateName(values.name, 2, 'Your name');
  if (nameErr) errors.name = nameErr;

  const mobileErr = validatePhone(values.mobile);
  if (mobileErr) errors.mobile = mobileErr;

  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  if (values.message.trim().length < 5) {
    errors.message = 'Message must be at least 5 characters';
  }

  return errors;
}

export function validateNewsletterForm(email: string): string | undefined {
  return validateEmail(email);
}
