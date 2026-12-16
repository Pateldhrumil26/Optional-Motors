import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createLegalPageSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(160),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens')
      .optional(),
    content: z.string().trim().min(10, 'Policy content is required'),
    status: z.enum(['draft', 'published']).optional().default('draft'),
    isActive: z.boolean().optional().default(true),
    effectiveDate: z.string().optional(),
    isMandatoryCheckout: z.boolean().optional().default(false),
    sortOrder: z.number().int().min(0).max(999).optional().default(10),
  }),
};

export const updateLegalPageSchema = {
  params: z.object({
    id: z.string().trim().min(1),
  }),
  body: z.object({
    title: z.string().trim().min(2).max(160).optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens')
      .optional(),
    content: z.string().trim().min(10).optional(),
    status: z.enum(['draft', 'published']).optional(),
    isActive: z.boolean().optional(),
    effectiveDate: z.string().optional(),
    isMandatoryCheckout: z.boolean().optional(),
    sortOrder: z.number().int().min(0).max(999).optional(),
    bumpVersion: z.boolean().optional().default(true),
  }),
};

export const toggleLegalStatusSchema = {
  params: z.object({
    id: z.string().trim().min(1),
  }),
  body: z.object({
    status: z.enum(['draft', 'published']).optional(),
    isActive: z.boolean().optional(),
  }),
};
