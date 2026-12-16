import { z } from 'zod';

export const createOrderSchema = {
  body: z.object({
    customer: z.object({
      name: z.string().trim().min(2, 'Please enter your full name.'),
      mobile: z
        .string()
        .trim()
        .regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number.'),
      email: z.string().trim().email('Enter a valid email address.'),
      address: z.string().trim().min(5, 'Enter your full street address.'),
      city: z.string().trim().min(2, 'Enter your city.'),
      state: z.string().trim().min(2, 'Enter your state.'),
      pin: z
        .string()
        .trim()
        .regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code.'),
    }),
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1),
          qty: z.number().int().min(1).max(99),
        }),
      )
      .min(1, 'At least one item is required.'),
    paymentMethod: z.enum(['COD', 'RAZORPAY']).optional().default('COD'),
    couponCode: z.string().trim().max(40).optional(),
    idempotencyKey: z.string().trim().min(8).max(128).optional(),
    courierId: z.number().int().positive().optional(),
    acceptedLegalTerms: z.boolean().optional(),
    acceptedLegalSlugs: z.array(z.string().trim()).optional(),
  }),
};

export const verifyPaymentSchema = {
  body: z.object({
    razorpayOrderId: z.string().trim().min(1, 'Razorpay order ID is required'),
    razorpayPaymentId: z
      .string()
      .trim()
      .min(1, 'Razorpay payment ID is required'),
    razorpaySignature: z
      .string()
      .trim()
      .min(1, 'Razorpay signature is required'),
  }),
};
