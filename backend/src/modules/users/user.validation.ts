import { z } from 'zod';

const phoneRegex = /^\d{10}$/;
const pinRegex = /^\d{6}$/;

export const updateProfileSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    phone: z
      .string()
      .trim()
      .regex(phoneRegex, 'Enter a valid 10-digit mobile number'),
  }),
};

export const createAddressSchema = {
  body: z.object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    phone: z
      .string()
      .trim()
      .regex(phoneRegex, 'Enter a valid 10-digit mobile number'),
    addressLine: z.string().trim().min(5, 'Full street address is required'),
    city: z.string().trim().min(2, 'City is required'),
    state: z.string().trim().min(2, 'State is required'),
    postalCode: z
      .string()
      .trim()
      .regex(pinRegex, 'Enter a valid 6-digit PIN code'),
    country: z.string().trim().min(2).optional().default('India'),
    isDefault: z.boolean().optional().default(false),
  }),
};

export const updateAddressSchema = {
  body: createAddressSchema.body.partial(),
};
