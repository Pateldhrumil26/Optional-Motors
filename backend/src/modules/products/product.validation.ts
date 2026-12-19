import { z } from 'zod';

export const listProductsSchema = {
  query: z.object({
    category: z.string().trim().optional(),
    search: z.string().trim().optional(),
    featured: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    includeDisabled: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
  }),
};

export const createProductSchema = {
  body: z.object({
    productId: z.string().trim().min(2).optional(),
    sku: z.string().trim().min(2).optional(),
    name: z.string().trim().min(2, 'Product name is required'),
    price: z.coerce.number().nonnegative('Selling price must be >= 0'),
    mrp: z.coerce.number().nonnegative().optional(),
    category: z.string().trim().min(1, 'Category is required'),
    brand: z.string().trim().optional(),
    vehicleType: z.string().trim().min(1).optional().default('Universal'),
    compatibleModels: z.string().trim().optional(),
    catalog: z.string().trim().optional(),
    attributes: z.record(z.string(), z.string()).optional(),
    description: z.string().trim().min(5, 'Description must be at least 5 characters'),
    image: z.string().trim().optional(),
    images: z
      .array(z.string().trim())
      .max(3, 'Up to 3 product images allowed')
      .optional(),
    featured: z.boolean().optional().default(false),
    inStock: z.boolean().optional().default(true),
  }),
};

export const updateProductSchema = {
  body: z.object({
    productId: z.string().trim().min(2).optional(),
    sku: z.string().trim().min(2).optional(),
    name: z.string().trim().min(2, 'Product name is required').optional(),
    price: z.coerce.number().nonnegative('Selling price must be >= 0').optional(),
    mrp: z.coerce.number().nonnegative().nullable().optional(),
    category: z.string().trim().min(1, 'Category is required').optional(),
    brand: z.string().trim().optional(),
    vehicleType: z.string().trim().min(1).optional(),
    compatibleModels: z.string().trim().optional(),
    catalog: z.string().trim().optional(),
    attributes: z.record(z.string(), z.string()).optional(),
    description: z
      .string()
      .trim()
      .min(5, 'Description must be at least 5 characters')
      .optional(),
    image: z.string().trim().optional(),
    images: z
      .array(z.string().trim())
      .max(3, 'Up to 3 product images allowed')
      .optional(),
    featured: z.boolean().optional(),
    inStock: z.boolean().optional(),
  }),
};
