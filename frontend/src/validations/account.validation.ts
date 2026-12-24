import {
  validateName,
  validatePhone,
  validatePinCode,
} from './common.validation';

export interface ProfileFormErrors {
  name?: string;
  phone?: string;
}

export function validateProfileForm(values: {
  name: string;
  phone: string;
}): ProfileFormErrors {
  const errors: ProfileFormErrors = {};

  const nameErr = validateName(values.name, 2, 'Full name');
  if (nameErr) errors.name = nameErr;

  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  return errors;
}

export interface AddressFormErrors {
  fullName?: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export function validateAddressForm(values: {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}): AddressFormErrors {
  const errors: AddressFormErrors = {};

  const nameErr = validateName(values.fullName, 2, 'Full name');
  if (nameErr) errors.fullName = nameErr;

  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  if (values.addressLine.trim().length < 5) {
    errors.addressLine = 'Street address must be at least 5 characters';
  }
  if (values.city.trim().length < 2) {
    errors.city = 'Enter a valid city';
  }
  if (values.state.trim().length < 2) {
    errors.state = 'Enter a valid state';
  }

  const pinErr = validatePinCode(values.postalCode);
  if (pinErr) errors.postalCode = pinErr;

  if (values.country.trim().length < 2) {
    errors.country = 'Enter a valid country';
  }

  return errors;
}
