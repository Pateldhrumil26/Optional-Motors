import { apiRequest } from '@/services/api';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  CreatedOrder,
  CustomerAddress,
  PaginatedResult,
  UserProfile,
} from '@/types';

export async function fetchMyProfileApi(): Promise<UserProfile> {
  const res = await apiRequest<UserProfile>(ENDPOINTS.USERS_ME);
  return res.data;
}

export async function updateMyProfileApi(payload: {
  name: string;
  phone: string;
}): Promise<UserProfile> {
  const res = await apiRequest<UserProfile>(ENDPOINTS.USERS_ME, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function fetchMyOrdersApi(
  page = 1,
  limit = 20,
): Promise<PaginatedResult<CreatedOrder>> {
  const res = await apiRequest<PaginatedResult<CreatedOrder>>(
    `${ENDPOINTS.USERS_ME_ORDERS}?page=${page}&limit=${limit}`,
  );
  return res.data;
}

export async function fetchOrderDetailApi(idOrNumber: string): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.ORDERS}/${encodeURIComponent(idOrNumber)}`,
  );
  return res.data;
}

export async function cancelMyOrderApi(idOrNumber: string): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.ORDERS}/${encodeURIComponent(idOrNumber)}/cancel`,
    { method: 'PATCH' },
  );
  return res.data;
}

export async function fetchMyAddressesApi(): Promise<CustomerAddress[]> {
  const res = await apiRequest<CustomerAddress[]>(ENDPOINTS.USERS_ME_ADDRESSES);
  return res.data;
}

export async function createMyAddressApi(payload: {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}): Promise<CustomerAddress> {
  const res = await apiRequest<CustomerAddress>(ENDPOINTS.USERS_ME_ADDRESSES, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateMyAddressApi(
  addressId: string,
  payload: Partial<{
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  }>,
): Promise<CustomerAddress> {
  const res = await apiRequest<CustomerAddress>(
    `${ENDPOINTS.USERS_ME_ADDRESSES}/${encodeURIComponent(addressId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteMyAddressApi(addressId: string): Promise<void> {
  await apiRequest<{ deleted: boolean }>(
    `${ENDPOINTS.USERS_ME_ADDRESSES}/${encodeURIComponent(addressId)}`,
    { method: 'DELETE' },
  );
}
