import { apiRequest } from '@/services/api';
import { ENDPOINTS } from '@/services/endpoints';

export type DiscountApplyTo = 'all' | 'products';
export type DiscountRuntimeStatus = 'active' | 'inactive';

export interface DiscountRecord {
  id: string;
  name: string;
  discountPercent: number;
  applyTo: DiscountApplyTo;
  productIds: string[];
  minPurchase: number;
  usedCount: number;
  isActive: boolean;
  status: DiscountRuntimeStatus;
  revenueGenerated: number;
  totalDiscountGiven: number;
  createdAt: string;
}

export interface DiscountAnalytics {
  totalDiscounts: number;
  activeCount: number;
  inactiveCount: number;
  totalUsage: number;
  revenueGenerated: number;
  totalDiscountGiven: number;
}

export interface DiscountPayload {
  name: string;
  discountPercent: number;
  applyTo: DiscountApplyTo;
  productIds?: string[];
  minPurchase?: number;
  isActive?: boolean;
}

export interface CartPricingResponse {
  items: Array<{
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
  }>;
  originalSubtotal: number;
  autoDiscountTotal: number;
  couponDiscountTotal: number;
  discountTotal: number;
  subtotalAfterDiscount: number;
  shipping: number;
  finalTotal: number;
  totalSavings: number;
  appliedCoupon: {
    id: string;
    code: string;
    name: string;
  } | null;
  appliedDiscounts: Array<{
    id: string;
    name: string;
    couponCode: string | null;
    amount: number;
  }>;
}

export interface PublicOfferItem {
  id: string;
  name: string;
  discountPercent: number;
  applyTo: DiscountApplyTo;
  minPurchase: number;
}

export async function fetchAdminDiscountsApi(params?: {
  search?: string;
  status?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.status && params.status !== 'all') qs.set('status', params.status);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  const res = await apiRequest<{
    items: DiscountRecord[];
    analytics: DiscountAnalytics;
  }>(`${ENDPOINTS.ADMIN_DISCOUNTS}${suffix}`);
  return res.data;
}

export async function createAdminDiscountApi(payload: DiscountPayload) {
  const res = await apiRequest<DiscountRecord>(ENDPOINTS.ADMIN_DISCOUNTS, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminDiscountApi(
  id: string,
  payload: DiscountPayload,
) {
  const res = await apiRequest<DiscountRecord>(
    `${ENDPOINTS.ADMIN_DISCOUNTS}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function toggleAdminDiscountApi(id: string) {
  const res = await apiRequest<DiscountRecord>(
    `${ENDPOINTS.ADMIN_DISCOUNTS}/${encodeURIComponent(id)}/toggle`,
    { method: 'PATCH' },
  );
  return res.data;
}

export async function deleteAdminDiscountApi(id: string) {
  await apiRequest<{ deleted: boolean }>(
    `${ENDPOINTS.ADMIN_DISCOUNTS}/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export async function fetchPublicOffersApi() {
  const res = await apiRequest<PublicOfferItem[]>(
    `${ENDPOINTS.DISCOUNTS}/offers`,
  );
  return res.data;
}

export async function calculateCartPricingApi(payload: {
  items: Array<{ productId: string; qty: number }>;
  couponCode?: string;
}) {
  const res = await apiRequest<CartPricingResponse>(
    `${ENDPOINTS.DISCOUNTS}/calculate-cart`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}
