import { z } from 'zod';

export const subscribeSchema = {
  body: z.object({
    email: z.string().trim().email('Please enter a valid email address.'),
  }),
};
