import { apiRequest } from './api';
import { ENDPOINTS } from './endpoints';
import type {
  CreatedOrder,
  OrderItemPayload,
  PaymentMethod,
  ServiceabilityResult,
  ShipmentTrackingEvent,
} from '@/types';

export type AdminShipmentFilterStatus =
  | 'all'
  | 'pending'
  | 'ready_to_ship'
  | 'pickup_scheduled'
  | 'in_transit'
  | 'delivered'
  | 'rto';

export interface AdminShipmentsResponse {
  counts: {
    all: number;
    pending: number;
    ready_to_ship: number;
    pickup_scheduled: number;
    in_transit: number;
    delivered: number;
    rto: number;
  };
  items: CreatedOrder[];
}

export interface ShiprocketConnectionStatus {
  mode: 'test' | 'live' | 'unconfigured';
  testMode: boolean;
  hasCredentials: boolean;
  maskedEmail: string | null;
  pickupLocation: string;
  pickupPincode: string;
  pickupPincodeValid: boolean;
  webhookConfigured: boolean;
  baseUrl: string;
  statusLabel: string;
  summaryMessage: string;
  issues: string[];
}

export interface ShiprocketConnectionTestResult
  extends ShiprocketConnectionStatus {
  liveAuthOk: boolean;
  testedAt: string;
  testResultTitle: string;
  testResultMessage: string;
  availablePickupLocations?: string[];
}

export interface TrackingResponse {
  trackingStatus: string;
  trackingId?: string | null;
  awbCode: string | null;
  courierName: string | null;
  estimatedDeliveryDate: string | null;
  trackingUrl: string | null;
  trackingHistory: ShipmentTrackingEvent[];
  orderStatus: string;
}

export function openShippingDocumentUrl(url?: string | null): void {
  if (!url) return;
  if (!url.startsWith('data:')) {
    window.open(url, '_blank', 'noreferrer');
    return;
  }
  const commaIdx = url.indexOf(',');
  const rawBody =
    commaIdx >= 0 ? decodeURIComponent(url.slice(commaIdx + 1)) : url;
  const isHtml = url.startsWith('data:text/html');
  const htmlContent = isHtml
    ? rawBody
    : `<!doctype html><html><head><meta charset="utf-8"><title>Saturn Light Shipping Document</title><style>body{font-family:Arial,sans-serif;padding:32px;background:#f8fafc;color:#111827} .box{max-width:560px;margin:0 auto;background:#fff;border:2px solid #111827;border-radius:10px;padding:24px} pre{white-space:pre-wrap;font-family:monospace;font-size:14px;line-height:1.6;margin:0 0 18px} button{background:#ff5a1f;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-weight:700;cursor:pointer}@media print{button{display:none}}</style></head><body><div class="box"><pre>${rawBody.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre><button onclick="window.print()">Print Label</button></div></body></html>`;
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}

export async function lookupPincodeApi(pin: string): Promise<{
  pin: string;
  city: string;
  state: string;
  found: boolean;
}> {
  const res = await apiRequest<{
    pin: string;
    city: string;
    state: string;
    found: boolean;
  }>(`${ENDPOINTS.SHIPPING}/pincode/${encodeURIComponent(pin)}`);
  return res.data;
}

export async function checkServiceabilityApi(payload: {
  deliveryPincode: string;
  paymentMethod?: PaymentMethod;
  items?: OrderItemPayload[];
  weightKg?: number;
}): Promise<ServiceabilityResult> {
  const res = await apiRequest<ServiceabilityResult>(
    `${ENDPOINTS.SHIPPING}/serviceability`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function trackOrderShipmentApi(
  orderId: string,
): Promise<TrackingResponse> {
  const res = await apiRequest<TrackingResponse>(
    `${ENDPOINTS.SHIPPING}/track/${encodeURIComponent(orderId)}`,
  );
  return res.data;
}

export async function fetchShiprocketConnectionApi(): Promise<ShiprocketConnectionStatus> {
  const res = await apiRequest<ShiprocketConnectionStatus>(
    `${ENDPOINTS.SHIPPING}/admin/connection`,
  );
  return res.data;
}

export async function testShiprocketConnectionApi(): Promise<ShiprocketConnectionTestResult> {
  const res = await apiRequest<ShiprocketConnectionTestResult>(
    `${ENDPOINTS.SHIPPING}/admin/test-connection`,
    { method: 'POST' },
  );
  return res.data;
}

export async function fetchAdminShipmentsApi(
  status: AdminShipmentFilterStatus = 'all',
): Promise<AdminShipmentsResponse> {
  const res = await apiRequest<AdminShipmentsResponse>(
    `${ENDPOINTS.SHIPPING}/admin/shipments?status=${encodeURIComponent(status)}`,
  );
  return res.data;
}

export async function fetchOrderCouriersApi(
  orderId: string,
): Promise<ServiceabilityResult> {
  const res = await apiRequest<ServiceabilityResult>(
    `${ENDPOINTS.SHIPPING}/admin/orders/${encodeURIComponent(orderId)}/couriers`,
  );
  return res.data;
}

export async function createShipmentApi(orderId: string): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.SHIPPING}/admin/orders/${encodeURIComponent(orderId)}/create`,
    { method: 'POST' },
  );
  return res.data;
}

export async function assignAwbApi(
  orderId: string,
  courierId?: number,
): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.SHIPPING}/admin/orders/${encodeURIComponent(orderId)}/awb`,
    {
      method: 'POST',
      body: JSON.stringify(courierId ? { courierId } : {}),
    },
  );
  return res.data;
}

export async function generateLabelApi(
  orderId: string,
): Promise<{ labelUrl: string; order: CreatedOrder }> {
  const res = await apiRequest<{ labelUrl: string; order: CreatedOrder }>(
    `${ENDPOINTS.SHIPPING}/admin/orders/${encodeURIComponent(orderId)}/label`,
    { method: 'POST' },
  );
  return res.data;
}

export async function generateManifestApi(
  orderId: string,
): Promise<{ manifestUrl: string | null; order: CreatedOrder }> {
  const res = await apiRequest<{
    manifestUrl: string | null;
    order: CreatedOrder;
  }>(
    `${ENDPOINTS.SHIPPING}/admin/orders/${encodeURIComponent(orderId)}/manifest`,
    { method: 'POST' },
  );
  return res.data;
}

export async function schedulePickupApi(
  orderId: string,
): Promise<CreatedOrder> {
  const res = await apiRequest<CreatedOrder>(
    `${ENDPOINTS.SHIPPING}/admin/orders/${encodeURIComponent(orderId)}/pickup`,
    { method: 'POST' },
  );
  return res.data;
}
