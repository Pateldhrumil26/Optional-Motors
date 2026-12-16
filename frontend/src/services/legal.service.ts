import { apiRequest } from './api';
import { ENDPOINTS } from './endpoints';
import type { PaginationMeta } from '@/types';

export type LegalPageStatus = 'draft' | 'published';

export interface LegalPageItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: LegalPageStatus;
  isActive: boolean;
  version: number;
  effectiveDate: string;
  isMandatoryCheckout: boolean;
  sortOrder: number;
  created_at?: string;
  updated_at?: string;
}

export interface LegalAcceptanceItem {
  id: string;
  user?: { _id?: string; name?: string; email?: string } | null;
  order?: {
    _id?: string;
    orderNumber?: string;
    total?: number;
    createdAt?: string;
  } | null;
  legalPageId: string;
  slug: string;
  title: string;
  version: number;
  accepted: boolean;
  acceptedAt: string;
}

export async function fetchPublicLegalPagesApi(): Promise<LegalPageItem[]> {
  const res = await apiRequest<LegalPageItem[]>(ENDPOINTS.LEGAL);
  return res.data;
}

export async function fetchCheckoutPoliciesApi(): Promise<LegalPageItem[]> {
  const res = await apiRequest<LegalPageItem[]>(
    `${ENDPOINTS.LEGAL}/checkout-policies`,
  );
  return res.data;
}

export async function fetchPublicLegalPageBySlugApi(
  slug: string,
): Promise<LegalPageItem> {
  const res = await apiRequest<LegalPageItem>(
    `${ENDPOINTS.LEGAL}/${encodeURIComponent(slug)}`,
  );
  return res.data;
}

export async function fetchAdminLegalPagesApi(params?: {
  search?: string;
  status?: string;
}): Promise<LegalPageItem[]> {
  const q = new URLSearchParams();
  if (params?.search) q.set('search', params.search);
  if (params?.status) q.set('status', params.status);
  const qs = q.toString();
  const res = await apiRequest<LegalPageItem[]>(
    `${ENDPOINTS.ADMIN_LEGAL}${qs ? `?${qs}` : ''}`,
  );
  return res.data;
}

export async function createLegalPageApi(payload: {
  title: string;
  slug?: string;
  content: string;
  status: LegalPageStatus;
  isActive: boolean;
  effectiveDate?: string;
  isMandatoryCheckout?: boolean;
  sortOrder?: number;
}): Promise<LegalPageItem> {
  const res = await apiRequest<LegalPageItem>(ENDPOINTS.ADMIN_LEGAL, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateLegalPageApi(
  id: string,
  payload: {
    title?: string;
    slug?: string;
    content?: string;
    status?: LegalPageStatus;
    isActive?: boolean;
    effectiveDate?: string;
    isMandatoryCheckout?: boolean;
    sortOrder?: number;
    bumpVersion?: boolean;
  },
): Promise<LegalPageItem> {
  const res = await apiRequest<LegalPageItem>(
    `${ENDPOINTS.ADMIN_LEGAL}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function toggleLegalStatusApi(
  id: string,
  payload: { status?: LegalPageStatus; isActive?: boolean },
): Promise<LegalPageItem> {
  const res = await apiRequest<LegalPageItem>(
    `${ENDPOINTS.ADMIN_LEGAL}/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteLegalPageApi(id: string): Promise<void> {
  await apiRequest<null>(
    `${ENDPOINTS.ADMIN_LEGAL}/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export async function fetchLegalAcceptancesApi(
  page = 1,
  limit = 25,
): Promise<{ items: LegalAcceptanceItem[]; pagination: PaginationMeta }> {
  const res = await apiRequest<{
    items: LegalAcceptanceItem[];
    pagination: PaginationMeta;
  }>(`${ENDPOINTS.ADMIN_LEGAL}/acceptances?page=${page}&limit=${limit}`);
  return res.data;
}
