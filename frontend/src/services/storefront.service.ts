import { apiRequest } from '@/services/api';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  CreatedOrder,
  OrderCustomer,
  OrderItemPayload,
  PaymentMethod,
  Product,
  Review,
} from '@/types';

export async function fetchProducts(params?: {
  category?: string;
  search?: string;
  featured?: boolean;
  includeDisabled?: boolean;
}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params?.search) {
    query.set('search', params.search);
  }
  if (typeof params?.featured === 'boolean') {
    query.set('featured', String(params.featured));
  }
  if (params?.includeDisabled) {
    query.set('includeDisabled', 'true');
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const res = await apiRequest<Product[]>(`${ENDPOINTS.PRODUCTS}${suffix}`);
  return res.data;
}

export async function fetchProductById(productId: string): Promise<Product> {
  const res = await apiRequest<Product>(
    `${ENDPOINTS.PRODUCTS}/${encodeURIComponent(productId)}`,
  );
  return res.data;
}

export async function fetchReviews(): Promise<Review[]> {
  const res = await apiRequest<Review[]>(ENDPOINTS.REVIEWS);
  return res.data;
}

export async function fetchRazorpayConfig(): Promise<{
  configured: boolean;
  keyId: string;
}> {
  const res = await apiRequest<{ configured: boolean; keyId: string }>(
    `${ENDPOINTS.ORDERS}/razorpay-key`,
  );
  return res.data;
}

export async function createOrder(payload: {
  customer: OrderCustomer;
  items: OrderItemPayload[];
  paymentMethod?: PaymentMethod;
  couponCode?: string;
  idempotencyKey?: string;
  courierId?: number;
  acceptedLegalTerms?: boolean;
  acceptedLegalSlugs?: string[];
}): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(ENDPOINTS.ORDERS, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function verifyOrderPayment(
  orderId: string,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.ORDERS}/${encodeURIComponent(orderId)}/verify-payment`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function subscribeNewsletter(
  email: string,
): Promise<{ message: string }> {
  const res = await apiRequest<{ email: string }>(ENDPOINTS.NEWSLETTER, {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  return { message: res.message };
}

export async function submitContactMessage(payload: {
  name: string;
  mobile: string;
  email: string;
  message: string;
}): Promise<{ message: string }> {
  const res = await apiRequest<{ id: string }>(ENDPOINTS.CONTACT, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return { message: res.message };
}
