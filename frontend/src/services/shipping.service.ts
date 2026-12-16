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

export interface TrackingResponse {
  trackingStatus: string;
  awbCode: string | null;
  courierName: string | null;
  estimatedDeliveryDate: string | null;
  trackingUrl: string | null;
  trackingHistory: ShipmentTrackingEvent[];
  orderStatus: string;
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
