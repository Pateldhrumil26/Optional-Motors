import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { Discount, type IDiscount } from '@/modules/discounts/discount.model';
import { Product, type IProduct } from '@/modules/products/product.model';
import { ApiError } from '@/shared/utils/ApiError';

export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;

export type ComputedDiscountStatus = 'active' | 'inactive';

export interface ProductPricingInfo {
  originalPrice: number;
  mrp: number;
  discountedPrice: number;
  discountAmount: number;
  discountPercent: number;
  savingsAmount: number;
  appliedDiscountId: string | null;
  appliedDiscountName: string | null;
  appliedDiscountType: string | null;
  bogoLabel: string | null;
}

export interface PricedCartItem {
  productId: string;
  name: string;
  category: string;
  image: string;
  qty: number;
  mrp: number;
  originalUnitPrice: number;
  finalUnitPrice: number;
  lineOriginalTotal: number;
  lineFinalTotal: number;
  lineDiscountAmount: number;
  freeQty: number;
  appliedDiscountId: string | null;
  appliedDiscountName: string | null;
}

export interface CartPricingResult {
  items: PricedCartItem[];
  originalSubtotal: number;
  autoDiscountTotal: number;
  couponDiscountTotal: number;
  discountTotal: number;
  subtotalAfterDiscount: number;
  shipping: number;
  finalTotal: number;
  totalSavings: number;
  appliedCoupon: null;
  appliedDiscounts: Array<{
    id: string;
    name: string;
    couponCode: string | null;
    amount: number;
  }>;
}

export function getDiscountRuntimeStatus(
  d: Pick<IDiscount, 'isActive'>,
): ComputedDiscountStatus {
  return d.isActive ? 'active' : 'inactive';
}

function doesDiscountMatchProduct(
  d: IDiscount,
  product: Pick<IProduct, 'productId'>,
): boolean {
  if (d.applyTo === 'all') return true;
  if (d.applyTo === 'products') {
    return d.productIds.includes(product.productId);
  }
  return false;
}

export async function getActiveAutomaticDiscounts(): Promise<IDiscount[]> {
  return Discount.find({ isActive: true })
    .sort({ discountPercent: -1, createdAt: -1 })
    .lean<IDiscount[]>();
}

export function calculateProductPricing(
  product: Pick<IProduct, 'productId' | 'category' | 'price' | 'mrp'>,
  activeAutoDiscounts: IDiscount[],
): ProductPricingInfo {
  const originalPrice = Math.max(0, product.price);
  const mrp = Math.max(originalPrice, product.mrp || originalPrice);

  let bestDiscountAmount = 0;
  let bestDiscount: IDiscount | null = null;

  for (const d of activeAutoDiscounts) {
    if (!doesDiscountMatchProduct(d, product)) continue;
    if (d.minPurchase > 0 && originalPrice < d.minPurchase) continue;
    const pct = Math.max(0, Math.min(95, d.discountPercent || 0));
    const amt = Math.min(originalPrice, Math.round((originalPrice * pct) / 100));
    if (amt > bestDiscountAmount) {
      bestDiscountAmount = amt;
      bestDiscount = d;
    }
  }

  const discountedPrice = Math.max(0, originalPrice - bestDiscountAmount);
  const anchor = mrp > discountedPrice ? mrp : originalPrice;
  const savingsAmount = Math.max(0, anchor - discountedPrice);
  const discountPercent =
    anchor > 0 ? Math.round((savingsAmount / anchor) * 100) : 0;

  return {
    originalPrice,
    mrp,
    discountedPrice,
    discountAmount: bestDiscountAmount,
    discountPercent,
    savingsAmount,
    appliedDiscountId: bestDiscount ? String(bestDiscount._id) : null,
    appliedDiscountName: bestDiscount ? bestDiscount.name : null,
    appliedDiscountType: bestDiscount ? 'percentage' : null,
    bogoLabel: null,
  };
}

export async function attachDynamicPricingToProducts(
  products: IProduct[],
): Promise<Array<Record<string, unknown>>> {
  const activeAuto = await getActiveAutomaticDiscounts();
  return products.map((p) => {
    const json =
      typeof p.toJSON === 'function'
        ? (p.toJSON() as Record<string, unknown>)
        : ({ ...p } as Record<string, unknown>);
    const pricing = calculateProductPricing(p, activeAuto);
    return {
      ...json,
      originalPrice: pricing.originalPrice,
      mrp: pricing.mrp,
      discountedPrice: pricing.discountedPrice,
      discountAmount: pricing.discountAmount,
      discountPercent: pricing.discountPercent,
      savingsAmount: pricing.savingsAmount,
      appliedDiscountName: pricing.appliedDiscountName,
      appliedDiscountType: pricing.appliedDiscountType,
      bogoLabel: pricing.bogoLabel,
    };
  });
}

export async function calculateCartPricing(params: {
  items: Array<{ productId: string; qty: number }>;
  couponCode?: string | null;
  userId?: string | null;
}): Promise<CartPricingResult> {
  const productIds = params.items.map((i) => i.productId);
  const products = await Product.find({ productId: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p.productId, p]));
  const activeAuto = await getActiveAutomaticDiscounts();

  let originalSubtotal = 0;
  let discountTotal = 0;
  const discountTotalsMap = new Map<
    string,
    { id: string; name: string; couponCode: string | null; amount: number }
  >();
  const pricedItems: PricedCartItem[] = [];

  for (const reqItem of params.items) {
    const product = productMap.get(reqItem.productId);
    if (!product) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Product not found: ${reqItem.productId}`,
      );
    }
    if (product.inStock === false) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Product is currently out of stock: ${product.name}`,
      );
    }

    const qty = Math.max(1, Math.min(99, reqItem.qty));
    const lineOriginalTotal = product.price * qty;
    originalSubtotal += lineOriginalTotal;

    let bestLineDiscount = 0;
    let bestDiscount: IDiscount | null = null;

    const cartTotalPreCheck = params.items.reduce((sum, item) => {
      const p = productMap.get(item.productId);
      return sum + (p ? p.price * Math.max(1, Math.min(99, item.qty)) : 0);
    }, 0);

    for (const d of activeAuto) {
      if (!doesDiscountMatchProduct(d, product)) continue;
      const thresholdBase =
        d.applyTo === 'all' ? cartTotalPreCheck : lineOriginalTotal;
      if (d.minPurchase > 0 && thresholdBase < d.minPurchase) continue;
      const pct = Math.max(0, Math.min(95, d.discountPercent || 0));
      const amt = Math.min(
        lineOriginalTotal,
        Math.round((lineOriginalTotal * pct) / 100),
      );
      if (amt > bestLineDiscount) {
        bestLineDiscount = amt;
        bestDiscount = d;
      }
    }

    const lineFinalTotal = Math.max(0, lineOriginalTotal - bestLineDiscount);
    const finalUnitPrice =
      qty > 0 ? Math.round(lineFinalTotal / qty) : product.price;
    discountTotal += bestLineDiscount;

    if (bestDiscount && bestLineDiscount > 0) {
      const id = String(bestDiscount._id);
      const existing = discountTotalsMap.get(id);
      if (existing) {
        existing.amount += bestLineDiscount;
      } else {
        discountTotalsMap.set(id, {
          id,
          name: bestDiscount.name,
          couponCode: null,
          amount: bestLineDiscount,
        });
      }
    }

    pricedItems.push({
      productId: product.productId,
      name: product.name,
      category: product.category,
      image: product.image,
      qty,
      mrp: product.mrp || product.price,
      originalUnitPrice: product.price,
      finalUnitPrice,
      lineOriginalTotal,
      lineFinalTotal,
      lineDiscountAmount: bestLineDiscount,
      freeQty: 0,
      appliedDiscountId: bestDiscount ? String(bestDiscount._id) : null,
      appliedDiscountName: bestDiscount ? bestDiscount.name : null,
    });
  }

  const subtotalAfterDiscount = Math.max(0, originalSubtotal - discountTotal);
  const shipping =
    subtotalAfterDiscount === 0 ||
    subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const finalTotal = Math.max(0, subtotalAfterDiscount + shipping);
  const mrpTotal = pricedItems.reduce((s, i) => s + i.mrp * i.qty, 0);
  const totalSavings = Math.max(0, mrpTotal - subtotalAfterDiscount);

  return {
    items: pricedItems,
    originalSubtotal,
    autoDiscountTotal: discountTotal,
    couponDiscountTotal: 0,
    discountTotal,
    subtotalAfterDiscount,
    shipping,
    finalTotal,
    totalSavings,
    appliedCoupon: null,
    appliedDiscounts: [...discountTotalsMap.values()],
  };
}

export async function reserveDiscountUsage(params: {
  appliedDiscounts: Array<{ id: string; amount: number }>;
  userId?: string | null;
  orderTotal: number;
  countRevenueNow: boolean;
}): Promise<void> {
  for (const entry of params.appliedDiscounts) {
    if (!mongoose.Types.ObjectId.isValid(entry.id)) continue;
    await Discount.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(entry.id), isActive: true },
      {
        $inc: {
          usedCount: 1,
          totalDiscountGiven: entry.amount,
          ...(params.countRevenueNow
            ? { revenueGenerated: params.orderTotal }
            : {}),
        },
      },
    );
  }
}

export async function recordPaidOrderDiscountRevenue(
  appliedDiscounts: Array<{ id: string }>,
  orderTotal: number,
): Promise<void> {
  for (const entry of appliedDiscounts) {
    if (!mongoose.Types.ObjectId.isValid(entry.id)) continue;
    await Discount.updateOne(
      { _id: new mongoose.Types.ObjectId(entry.id) },
      { $inc: { revenueGenerated: orderTotal } },
    );
  }
}

export async function listPublicOffers() {
  const docs = await Discount.find({ isActive: true })
    .sort({ discountPercent: -1, createdAt: -1 })
    .lean<IDiscount[]>();

  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    discountPercent: d.discountPercent || 0,
    applyTo: d.applyTo,
    minPurchase: d.minPurchase,
  }));
}

export async function listAdminDiscounts(query: {
  search?: string;
  status?: string;
}) {
  const filter: Record<string, unknown> = {};
  if (query.search?.trim()) {
    const regex = new RegExp(
      query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i',
    );
    filter.name = regex;
  }

  const docs = await Discount.find(filter)
    .sort({ createdAt: -1 })
    .lean<IDiscount[]>();

  const serialized = docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    discountPercent: d.discountPercent || 0,
    applyTo: d.applyTo,
    productIds: d.productIds || [],
    minPurchase: d.minPurchase || 0,
    usedCount: d.usedCount || 0,
    isActive: Boolean(d.isActive),
    status: getDiscountRuntimeStatus(d),
    revenueGenerated: d.revenueGenerated || 0,
    totalDiscountGiven: d.totalDiscountGiven || 0,
    createdAt: d.createdAt,
  }));

  const filteredByStatus =
    query.status && query.status !== 'all'
      ? serialized.filter((item) => item.status === query.status)
      : serialized;

  const analytics = {
    totalDiscounts: serialized.length,
    activeCount: serialized.filter((d) => d.status === 'active').length,
    inactiveCount: serialized.filter((d) => d.status === 'inactive').length,
    totalUsage: serialized.reduce((s, d) => s + d.usedCount, 0),
    revenueGenerated: serialized.reduce((s, d) => s + d.revenueGenerated, 0),
    totalDiscountGiven: serialized.reduce((s, d) => s + d.totalDiscountGiven, 0),
  };

  return { items: filteredByStatus, analytics };
}

export async function createAdminDiscount(payload: Record<string, unknown>) {
  const created = await Discount.create(payload);
  return created.toJSON();
}

export async function updateAdminDiscount(
  id: string,
  payload: Record<string, unknown>,
) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid discount ID');
  }
  const existing = await Discount.findById(id);
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Discount not found');
  }

  Object.assign(existing, payload);
  await existing.save();
  return existing.toJSON();
}

export async function toggleAdminDiscount(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid discount ID');
  }
  const existing = await Discount.findById(id);
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Discount not found');
  }
  existing.isActive = !existing.isActive;
  await existing.save();
  return existing.toJSON();
}

export async function deleteAdminDiscount(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid discount ID');
  }
  const deleted = await Discount.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Discount not found');
  }
  return { deleted: true };
}
