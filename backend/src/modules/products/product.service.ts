import httpStatus from 'http-status';
import { FilterQuery } from 'mongoose';
import { attachDynamicPricingToProducts } from '@/modules/discounts/discount.service';
import { IProduct, Product } from '@/modules/products/product.model';
import { ApiError } from '@/shared/utils/ApiError';

export interface ProductFilter {
  category?: string;
  search?: string;
  featured?: boolean;
  includeDisabled?: boolean;
}

export const listProducts = async (filter: ProductFilter) => {
  const query: FilterQuery<IProduct> = {};

  if (!filter.includeDisabled) {
    query.inStock = { $ne: false };
  }

  if (filter.category && filter.category !== 'All') {
    query.category = filter.category;
  }

  if (typeof filter.featured === 'boolean') {
    query.featured = filter.featured;
  }

  if (filter.search) {
    const escaped = filter.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { name: regex },
      { sku: regex },
      { brand: regex },
      { compatibleModels: regex },
      { description: regex },
      { category: regex },
    ];
  }

  const list = await Product.find(query).sort({
    createdAt: -1,
    productId: 1,
  });
  return attachDynamicPricingToProducts(list);
};

export const getProductById = async (
  id: string,
  includeDisabled = false,
) => {
  const product = await Product.findOne({ productId: id });
  if (!product || (!includeDisabled && product.inStock === false)) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Product not found');
  }
  const [enriched] = await attachDynamicPricingToProducts([product]);
  return enriched;
};

export const createProduct = async (payload: Partial<IProduct>) => {
  let rawSku = (payload.sku || payload.productId || '').trim();
  if (!rawSku) {
    const count = await Product.countDocuments();
    let seq = count + 101;
    while (await Product.exists({ productId: `om-${seq}` })) {
      seq += 1;
    }
    rawSku = `OM-${seq}`;
  }

  const productId = (
    payload.productId ||
    rawSku.toLowerCase().replace(/[^a-z0-9-_]+/g, '-')
  ).trim();

  const exists = await Product.findOne({ productId });
  if (exists) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `Product SKU/ID "${productId}" already exists`,
    );
  }

  const images = (payload.images || []).map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const primaryImage = images[0] || payload.image || '/images/products/om-101.svg';

  return Product.create({
    ...payload,
    productId,
    sku: payload.sku?.trim() || rawSku.toUpperCase(),
    image: primaryImage,
    images: images.length > 0 ? images : [primaryImage],
  });
};

export const updateProduct = async (
  id: string,
  payload: Partial<IProduct> & { mrp?: number | null },
) => {
  const product = await Product.findOne({ productId: id });
  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Product not found');
  }

  const { mrp, ...rest } = payload;
  Object.assign(product, rest);
  if (mrp === null) {
    product.mrp = undefined;
  } else if (typeof mrp === 'number') {
    product.mrp = mrp;
  }

  await product.save();
  const [enriched] = await attachDynamicPricingToProducts([product]);
  return enriched;
};

export const deleteProduct = async (id: string) => {
  const deleted = await Product.findOneAndDelete({ productId: id });
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Product not found');
  }
  return deleted;
};
