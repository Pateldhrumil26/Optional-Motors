import { apiRequest } from '@/services/api';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  AccountStatus,
  AdminCustomerDetail,
  AdminCustomerSummary,
  AdminDashboardData,
  CreatedOrder,
  MasterRecordItem,
  MasterType,
  OrderStatus,
  PaginatedResult,
  PaymentStatus,
  Product,
  PublicMastersData,
} from '@/types';

export async function fetchAdminDashboardApi(): Promise<AdminDashboardData> {
  const res = await apiRequest<AdminDashboardData>(ENDPOINTS.ADMIN_DASHBOARD);
  return res.data;
}

export async function fetchAdminCustomersApi(params: {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
}): Promise<PaginatedResult<AdminCustomerSummary>> {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.q) query.set('q', params.q);
  if (params.status && params.status !== 'all') query.set('status', params.status);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.sortOrder) query.set('sortOrder', params.sortOrder);

  const res = await apiRequest<PaginatedResult<AdminCustomerSummary>>(
    `${ENDPOINTS.ADMIN_USERS}?${query.toString()}`,
  );
  return res.data;
}

export async function fetchAdminCustomerDetailApi(
  customerId: string,
): Promise<AdminCustomerDetail> {
  const res = await apiRequest<AdminCustomerDetail>(
    `${ENDPOINTS.ADMIN_USERS}/${encodeURIComponent(customerId)}`,
  );
  return res.data;
}

export async function updateAdminCustomerStatusApi(
  customerId: string,
  accountStatus: AccountStatus,
) {
  const res = await apiRequest(
    `${ENDPOINTS.ADMIN_USERS}/${encodeURIComponent(customerId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus }),
    },
  );
  return res.data;
}

export async function fetchAdminOrdersApi(params: {
  page?: number;
  limit?: number;
  q?: string;
  orderStatus?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<PaginatedResult<CreatedOrder>> {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.q) query.set('q', params.q);
  if (params.orderStatus && params.orderStatus !== 'All') {
    query.set('orderStatus', params.orderStatus);
  }
  if (params.paymentMethod && params.paymentMethod !== 'All') {
    query.set('paymentMethod', params.paymentMethod);
  }
  if (params.paymentStatus && params.paymentStatus !== 'All') {
    query.set('paymentStatus', params.paymentStatus);
  }
  if (params.dateFrom) query.set('dateFrom', params.dateFrom);
  if (params.dateTo) query.set('dateTo', params.dateTo);

  const res = await apiRequest<PaginatedResult<CreatedOrder>>(
    `${ENDPOINTS.ADMIN_ORDERS}?${query.toString()}`,
  );
  return res.data;
}

export async function fetchAdminOrderDetailApi(
  orderId: string,
): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.ADMIN_ORDERS}/${encodeURIComponent(orderId)}`,
  );
  return res.data;
}

export async function updateAdminOrderStatusApi(
  orderId: string,
  payload: {
    orderStatus: OrderStatus;
    paymentStatus?: PaymentStatus;
    trackingId?: string;
    note?: string;
  },
): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.ADMIN_ORDERS}/${encodeURIComponent(orderId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function createAdminProductApi(
  payload: Omit<Product, 'id'> & { productId?: string },
): Promise<Product> {
  const res = await apiRequest<Product>(ENDPOINTS.PRODUCTS, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminProductApi(
  productId: string,
  payload: Omit<Partial<Product>, 'mrp'> & { mrp?: number | null },
): Promise<Product> {
  const res = await apiRequest<Product>(
    `${ENDPOINTS.PRODUCTS}/${encodeURIComponent(productId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteAdminProductApi(productId: string): Promise<void> {
  await apiRequest<{ deleted: boolean }>(
    `${ENDPOINTS.PRODUCTS}/${encodeURIComponent(productId)}`,
    { method: 'DELETE' },
  );
}

export async function fetchPublicMastersApi(): Promise<PublicMastersData> {
  const res = await apiRequest<PublicMastersData>(ENDPOINTS.MASTERS_PUBLIC);
  return res.data;
}

export async function fetchAdminMastersApi(
  type: MasterType,
  params: { q?: string; status?: string } = {},
): Promise<MasterRecordItem[]> {
  const query = new URLSearchParams();
  if (params.q) query.set('q', params.q);
  if (params.status && params.status !== 'all') query.set('status', params.status);
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const res = await apiRequest<MasterRecordItem[]>(
    `${ENDPOINTS.ADMIN_MASTERS}/${type}${suffix}`,
  );
  return res.data;
}

export async function createAdminMasterApi(
  type: MasterType,
  payload: Partial<MasterRecordItem>,
): Promise<MasterRecordItem> {
  const res = await apiRequest<MasterRecordItem>(
    `${ENDPOINTS.ADMIN_MASTERS}/${type}`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function updateAdminMasterApi(
  type: MasterType,
  id: string,
  payload: Partial<MasterRecordItem>,
): Promise<MasterRecordItem> {
  const res = await apiRequest<MasterRecordItem>(
    `${ENDPOINTS.ADMIN_MASTERS}/${type}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteAdminMasterApi(
  type: MasterType,
  id: string,
): Promise<void> {
  await apiRequest<{ deleted: boolean }>(
    `${ENDPOINTS.ADMIN_MASTERS}/${type}/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export interface ContactMessageItem {
  id: string;
  name: string;
  mobile?: string;
  email: string;
  message: string;
  createdAt: string;
}

export async function fetchAdminContactsApi(
  search?: string,
): Promise<ContactMessageItem[]> {
  const qs = search?.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : '';
  const res = await apiRequest<ContactMessageItem[]>(
    `${ENDPOINTS.ADMIN_CONTACTS}${qs}`,
  );
  return res.data;
}

export async function deleteAdminContactApi(id: string): Promise<void> {
  await apiRequest<{ deleted: boolean }>(
    `${ENDPOINTS.ADMIN_CONTACTS}/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}
