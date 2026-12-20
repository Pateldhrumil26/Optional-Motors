import { z } from 'zod';
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
} from '@/modules/orders/order.model';

export const updateUserStatusSchema = {
  body: z.object({
    accountStatus: z.enum(['active', 'blocked']),
  }),
};

export const updateOrderStatusSchema = {
  body: z.object({
    orderStatus: z.enum(ORDER_STATUSES as [string, ...string[]]),
    paymentStatus: z.enum(PAYMENT_STATUSES as [string, ...string[]]).optional(),
    trackingId: z.string().trim().max(120).optional(),
    note: z.string().trim().max(300).optional(),
  }),
};
