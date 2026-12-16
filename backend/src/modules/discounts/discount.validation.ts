import { z } from 'zod';
import { DISCOUNT_APPLY_TO } from '@/modules/discounts/discount.model';

const discountBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Discount name must be at least 2 characters')
      .max(120),
    discountPercent: z.coerce
      .number()
      .min(0, 'Discount % cannot be negative')
      .max(95, 'Discount % cannot exceed 95%'),
    applyTo: z.enum(DISCOUNT_APPLY_TO),
    productIds: z.array(z.string().trim().min(1)).optional().default([]),
    minPurchase: z.coerce.number().min(0).optional().default(0),
    isActive: z.boolean().optional().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.applyTo === 'products' && data.productIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select at least one product',
        path: ['productIds'],
      });
    }
  });

export const createDiscountSchema = {
  body: discountBodySchema,
};

export const updateDiscountSchema = {
  body: discountBodySchema,
};

export const validateCartPricingSchema = {
  body: z.object({
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1),
          qty: z.number().int().min(1).max(99),
        }),
      )
      .min(1, 'Cart cannot be empty'),
    couponCode: z.string().trim().max(40).optional(),
  }),
};
