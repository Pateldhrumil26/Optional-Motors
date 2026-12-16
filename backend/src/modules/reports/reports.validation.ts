import { z } from 'zod';
import { ORDER_STATUSES } from '@/modules/orders/order.model';

export const DATE_PRESETS = [
  'today',
  'yesterday',
  'last_7_days',
  'last_30_days',
  'this_month',
  'last_month',
  'this_year',
  'custom',
  'all',
] as const;

export const reportFilterQuerySchema = {
  query: z.object({
    datePreset: z.enum(DATE_PRESETS).optional().default('all'),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    productId: z.string().trim().optional(),
    category: z.string().trim().optional(),
    customerId: z.string().trim().optional(),
    catalogId: z.string().trim().optional(),
    paymentMethod: z.enum(['COD', 'RAZORPAY']).optional(),
    orderStatus: z.enum(ORDER_STATUSES as [string, ...string[]]).optional(),
    city: z.string().trim().optional(),
    state: z.string().trim().optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(200).optional().default(50),
  }),
};

export type ReportFilterQuery = z.infer<typeof reportFilterQuerySchema.query>;
