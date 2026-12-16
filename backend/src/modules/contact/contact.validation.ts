import { z } from 'zod';

export const createContactSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Please enter your name.'),
    mobile: z
      .string()
      .trim()
      .regex(/^\d{10}$/, 'Please enter a valid 10-digit mobile number.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    message: z.string().trim().min(5, 'Please enter a message.'),
  }),
};
