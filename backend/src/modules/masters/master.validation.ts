import { z } from 'zod';
import { MASTER_TYPES } from '@/modules/masters/master.model';

export const masterTypeParamSchema = z.enum(MASTER_TYPES);

export const createMasterSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Title is required'),
    code: z.string().trim().optional(),
    subtitle: z.string().trim().optional(),
    description: z.string().trim().optional(),
    image: z.string().trim().optional(),
    data: z.record(z.string(), z.unknown()).optional().default({}),
    isActive: z.boolean().optional().default(true),
    sortOrder: z.coerce.number().int().optional().default(0),
  }),
};

export const updateMasterSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Title is required').optional(),
    code: z.string().trim().optional(),
    subtitle: z.string().trim().optional(),
    description: z.string().trim().optional(),
    image: z.string().trim().optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.coerce.number().int().optional(),
  }),
};
