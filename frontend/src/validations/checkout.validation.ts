import {
  validateEmail,
  validateName,
  validatePhone,
  validatePinCode,
} from './common.validation';

export interface CheckoutFormErrors {
  name?: string;
  mobile?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pin?: string;
}

export function validateCheckoutForm(values: {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
}): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  const nameErr = validateName(values.name, 2, 'Full name');
  if (nameErr) errors.name = nameErr;

  const mobileErr = validatePhone(values.mobile);
  if (mobileErr) errors.mobile = mobileErr;

  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  if (values.address.trim().length < 5) {
    errors.address = 'Enter your full street address.';
  }
  if (values.city.trim().length < 2) {
    errors.city = 'Enter your city.';
  }
  if (values.state.trim().length < 2) {
    errors.state = 'Enter your state.';
  }

  const pinErr = validatePinCode(values.pin);
  if (pinErr) errors.pin = pinErr;

  return errors;
}
