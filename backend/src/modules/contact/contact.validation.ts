import { z } from 'zod';

export const createContactSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Please enter your name.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    message: z.string().trim().min(5, 'Please enter a message.'),
  }),
};
