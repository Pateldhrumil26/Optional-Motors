import { apiRequest } from '@/services/api';

export interface ShowroomItem {
  name: string;
  address: string;
  phone: string;
  hours: string;
  mapUrl?: string;
}

export interface PillarItem {
  title: string;
  desc: string;
  icon: string;
}

export interface BrandStat {
  value: string;
  label: string;
}

export interface BrandStory {
  eyebrow: string;
  title: string;
  highlight: string;
  paragraphs: string[];
  stats: BrandStat[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PartnerItem {
  name: string;
  logoUrl?: string;
  sector?: string;
}

export type ProjectSector = 'Hospitality' | 'Commercial' | 'Residential';

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  sector: ProjectSector;
  location: string;
  client?: string;
  description: string;
  image: string;
  featured: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreSettingsData {
  id?: string;
  brandName: string;
  tagline: string;
  announcementMessages: string[];
  promoCode: string;
  freeShippingThreshold: number;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  address: string;
  mapUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  copyrightText?: string;
  showrooms: ShowroomItem[];
  whyChooseUs?: PillarItem[];
  marqueeItems?: string[];
  brandStory?: BrandStory;
  faqs?: FaqItem[];
  partners?: PartnerItem[];
}

export type BannerPlacement =
  | 'hero'
  | 'space-home'
  | 'space-hospitality'
  | 'space-commercial';

export interface BannerItem {
  id: string;
  placement: BannerPlacement;
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaLink: string;
  category?: string;
  secondaryLabel?: string;
  secondaryLink?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  status: 'draft' | 'published';
  featured: boolean;
  publishedAt?: string;
}

export interface CustomRequestItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  projectType: string;
  spaceName?: string;
  dimensions?: string;
  preferredFinish?: string;
  budget?: string;
  message: string;
  status: 'New' | 'In Review' | 'Quoted' | 'Completed';
  adminNote?: string;
  createdAt?: string;
}

export interface AdminReviewItem {
  id: string;
  productId?: string;
  author: string;
  vehicle: string;
  city: string;
  rating: number;
  quote: string;
  verified: boolean;
  status: 'approved' | 'pending' | 'hidden';
  createdAt?: string;
}

export interface TrackOrderResponse {
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  total: number;
  city?: string;
  state?: string;
  items: Array<{ name: string; qty: number; price: number }>;
  shippingDetails?: {
    awbCode?: string;
    courierName?: string;
    estimatedDeliveryDate?: string;
    trackingStatus?: string;
    trackingUrl?: string;
  } | null;
  statusHistory: Array<{ status: string; note?: string; updatedAt: string }>;
  createdAt?: string;
}

// Public APIs
export const fetchStoreSettingsApi = async () =>
  (await apiRequest<StoreSettingsData>('/cms/settings')).data;

export const fetchBannersApi = async (placement?: BannerPlacement) =>
  (
    await apiRequest<BannerItem[]>(
      placement ? `/cms/banners?placement=${placement}` : '/cms/banners',
    )
  ).data;

export const fetchBlogsApi = async () =>
  (await apiRequest<BlogPostItem[]>('/cms/blogs')).data;

export const fetchBlogBySlugApi = async (slug: string) =>
  (await apiRequest<BlogPostItem>(`/cms/blogs/${encodeURIComponent(slug)}`)).data;

export const submitCustomRequestApi = async (
  payload: Omit<CustomRequestItem, 'id' | 'status' | 'adminNote' | 'createdAt'>,
) =>
  (
    await apiRequest<CustomRequestItem>('/cms/custom-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  ).data;

export const submitProductReviewApi = async (payload: {
  productId?: string;
  author: string;
  vehicle?: string;
  city: string;
  rating: number;
  quote: string;
}) =>
  (
    await apiRequest<AdminReviewItem>('/cms/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  ).data;

export const trackOrderPublicApi = async (orderNumber: string, contact: string) =>
  (
    await apiRequest<TrackOrderResponse>('/orders/track', {
      method: 'POST',
      body: JSON.stringify({ orderNumber, contact }),
    })
  ).data;

// Admin CMS APIs
export const fetchAdminSettingsApi = async () =>
  (await apiRequest<StoreSettingsData>('/admin/cms/settings')).data;

export const updateAdminSettingsApi = async (payload: Partial<StoreSettingsData>) =>
  (
    await apiRequest<StoreSettingsData>('/admin/cms/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  ).data;

export const fetchAdminBannersApi = async () =>
  (await apiRequest<BannerItem[]>('/admin/cms/banners')).data;

export const createAdminBannerApi = async (payload: Omit<BannerItem, 'id'>) =>
  (
    await apiRequest<BannerItem>('/admin/cms/banners', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  ).data;

export const updateAdminBannerApi = async (
  id: string,
  payload: Partial<Omit<BannerItem, 'id'>>,
) =>
  (
    await apiRequest<BannerItem>(`/admin/cms/banners/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  ).data;

export const deleteAdminBannerApi = async (id: string) =>
  (
    await apiRequest<{ id: string }>(`/admin/cms/banners/${id}`, {
      method: 'DELETE',
    })
  ).data;

export const fetchAdminBlogsApi = async () =>
  (await apiRequest<BlogPostItem[]>('/admin/cms/blogs')).data;

export const createAdminBlogApi = async (
  payload: Omit<BlogPostItem, 'id' | 'slug' | 'publishedAt'> & { slug?: string },
) =>
  (
    await apiRequest<BlogPostItem>('/admin/cms/blogs', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  ).data;

export const updateAdminBlogApi = async (
  id: string,
  payload: Partial<BlogPostItem>,
) =>
  (
    await apiRequest<BlogPostItem>(`/admin/cms/blogs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  ).data;

export const deleteAdminBlogApi = async (id: string) =>
  (
    await apiRequest<{ id: string }>(`/admin/cms/blogs/${id}`, {
      method: 'DELETE',
    })
  ).data;

export const fetchAdminCustomRequestsApi = async () =>
  (await apiRequest<CustomRequestItem[]>('/admin/cms/custom-requests')).data;

export const updateAdminCustomRequestApi = async (
  id: string,
  payload: { status: CustomRequestItem['status']; adminNote?: string },
) =>
  (
    await apiRequest<CustomRequestItem>(`/admin/cms/custom-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  ).data;

export const deleteAdminCustomRequestApi = async (id: string) =>
  (
    await apiRequest<{ id: string }>(`/admin/cms/custom-requests/${id}`, {
      method: 'DELETE',
    })
  ).data;

export const fetchAdminReviewsApi = async () =>
  (await apiRequest<AdminReviewItem[]>('/admin/cms/reviews')).data;

export const updateAdminReviewApi = async (
  id: string,
  payload: { status?: AdminReviewItem['status']; verified?: boolean },
) =>
  (
    await apiRequest<AdminReviewItem>(`/admin/cms/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  ).data;

export const deleteAdminReviewApi = async (id: string) =>
  (
    await apiRequest<{ id: string }>(`/admin/cms/reviews/${id}`, {
      method: 'DELETE',
    })
  ).data;

export const fetchProjectsApi = async (sector?: string) => {
  const qs =
    sector && sector !== 'All'
      ? `?sector=${encodeURIComponent(sector)}`
      : '';
  return (await apiRequest<ProjectItem[]>(`/cms/projects${qs}`)).data;
};

export const fetchAdminProjectsApi = async () =>
  (await apiRequest<ProjectItem[]>('/admin/cms/projects')).data;

export const createAdminProjectApi = async (
  payload: Omit<ProjectItem, 'id' | 'slug'> & { slug?: string },
) =>
  (
    await apiRequest<ProjectItem>('/admin/cms/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  ).data;

export const updateAdminProjectApi = async (
  id: string,
  payload: Partial<ProjectItem>,
) =>
  (
    await apiRequest<ProjectItem>(`/admin/cms/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  ).data;

export const deleteAdminProjectApi = async (id: string) =>
  (
    await apiRequest<{ id: string }>(`/admin/cms/projects/${id}`, {
      method: 'DELETE',
    })
  ).data;
