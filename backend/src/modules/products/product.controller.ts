import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as productService from '@/modules/products/product.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const getProducts = catchAsync(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const products = await productService.listProducts({
    category: req.query.category as string | undefined,
    search: req.query.search as string | undefined,
    featured:
      req.query.featured === 'true'
        ? true
        : req.query.featured === 'false'
          ? false
          : undefined,
    includeDisabled: req.query.includeDisabled === 'true',
  });
  res.success(products);
});

export const getProduct = catchAsync(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const product = await productService.getProductById(
    String(req.params.id),
    req.query.includeDisabled === 'true',
  );
  res.success(product);
});

export const createProduct = catchAsync(async (req: Request, res: Response) => {
  const product = await productService.createProduct(req.body);
  res.success(product, 'Product created', httpStatus.CREATED);
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const product = await productService.updateProduct(
    String(req.params.id),
    req.body,
  );
  res.success(product, 'Product updated');
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  await productService.deleteProduct(String(req.params.id));
  res.success({ deleted: true }, 'Product deleted');
});
