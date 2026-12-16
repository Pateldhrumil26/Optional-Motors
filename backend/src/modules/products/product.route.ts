import { Router } from 'express';
import * as productController from '@/modules/products/product.controller';
import {
  createProductSchema,
  listProductsSchema,
  updateProductSchema,
} from '@/modules/products/product.validation';
import { requireAuth } from '@/shared/middleware/auth.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

export const productsRouter = Router();

productsRouter.get('/', validate(listProductsSchema), productController.getProducts);
productsRouter.get('/:id', productController.getProduct);
productsRouter.post(
  '/',
  requireAuth(['admin']),
  validate(createProductSchema),
  productController.createProduct,
);
productsRouter.patch(
  '/:id',
  requireAuth(['admin']),
  validate(updateProductSchema),
  productController.updateProduct,
);
productsRouter.delete(
  '/:id',
  requireAuth(['admin']),
  productController.deleteProduct,
);
