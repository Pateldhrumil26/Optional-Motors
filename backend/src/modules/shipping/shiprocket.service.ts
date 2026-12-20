import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { Order, type IOrder, type OrderStatus } from '@/modules/orders/order.model';
import { Product } from '@/modules/products/product.model';
import type {
  ServiceabilityResult,
  ShiprocketAdhocOrderResponse,
  ShiprocketAwbResponse,
  ShiprocketConnectionStatus,
  ShiprocketConnectionTestResult,
  ShiprocketCourierOption,
  ShiprocketWebhookPayload,
} from '@/modules/shipping/shiprocket.types';
import { ApiError } from '@/shared/utils/ApiError';

let cachedToken: string | null = null;
let tokenExpiresAt = 0;

const isTestMode = (): boolean => env.SHIPROCKET_TEST_MODE === 'true';

function maskEmail(rawEmail: string): string | null {
  const email = rawEmail.trim();
  if (!email) return null;
  const [local, domain] = email.split('@');
  if (!domain) return `${email.slice(0, 2)}***`;
  const prefix = local.slice(0, Math.min(3, local.length));
  return `${prefix}***@${domain}`;
}

function formatShiprocketErrors(errors: unknown): string {
  if (!errors || typeof errors !== 'object') return '';
  const messages: string[] = [];
  for (const [field, val] of Object.entries(errors as Record<string, unknown>)) {
    if (Array.isArray(val)) {
      messages.push(`${field}: ${val.join(', ')}`);
    } else if (typeof val === 'string') {
      messages.push(`${field}: ${val}`);
    }
  }
  return messages.join(' | ');
}

export function getShiprocketConnectionStatus(): ShiprocketConnectionStatus {
  const testMode = isTestMode();
  const hasEmail = Boolean(env.SHIPROCKET_EMAIL.trim());
  const hasPassword = Boolean(env.SHIPROCKET_PASSWORD.trim());
  const hasCredentials = hasEmail && hasPassword;
  const pickupLocation = env.SHIPROCKET_PICKUP_LOCATION.trim() || 'Primary';
  const pickupPincode = env.SHIPROCKET_PICKUP_PINCODE.trim();
  const pickupPincodeValid = /^\d{6}$/.test(pickupPincode);
  const webhookConfigured = Boolean(env.SHIPROCKET_WEBHOOK_SECRET.trim());

  const issues: string[] = [];
  if (!pickupPincodeValid) {
    issues.push(
      'SHIPROCKET_PICKUP_PINCODE is missing or invalid in backend/.env (must be a 6-digit warehouse PIN code, e.g. 380015).',
    );
  }
  if (!testMode && !hasCredentials) {
    issues.push(
      'SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD are required for Live Mode. Create an API User in Shiprocket Panel → Settings → API → Configure → Create API User.',
    );
  }

  let mode: 'test' | 'live' | 'unconfigured' = 'live';
  let statusLabel = 'Live Mode Configured';
  let summaryMessage =
    'Shiprocket Live Mode is active. Creating shipments and assigning AWBs will dispatch real courier orders from your Shiprocket account.';

  if (testMode) {
    mode = 'test';
    statusLabel = 'Sandbox / Test Mode Active';
    summaryMessage =
      'Shiprocket Test Mode is enabled (SHIPROCKET_TEST_MODE=true). Shipments, courier rates, AWB numbers, labels, manifests, and pickups are simulated safely so you can test the full fulfillment flow without billing your Shiprocket wallet.';
  } else if (!hasCredentials || !pickupPincodeValid) {
    mode = 'unconfigured';
    statusLabel = 'Configuration Required';
    summaryMessage =
      'Shiprocket is set to Live Mode, but required settings are incomplete in backend/.env. Complete the missing settings below or set SHIPROCKET_TEST_MODE=true for sandbox testing.';
  }

  return {
    mode,
    testMode,
    hasCredentials,
    maskedEmail: maskEmail(env.SHIPROCKET_EMAIL),
    pickupLocation,
    pickupPincode: pickupPincode || 'Not set',
    pickupPincodeValid,
    webhookConfigured,
    baseUrl: env.SHIPROCKET_BASE_URL,
    statusLabel,
    summaryMessage,
    issues,
  };
}

export async function verifyShiprocketConnection(): Promise<ShiprocketConnectionTestResult> {
  const status = getShiprocketConnectionStatus();
  const testedAt = new Date().toISOString();

  if (!status.hasCredentials) {
    if (status.testMode) {
      return {
        ...status,
        liveAuthOk: false,
        testedAt,
        testResultTitle: 'Sandbox / Test Mode Ready (No Live API Credentials Set)',
        testResultMessage:
          'Simulated Shiprocket fulfillment works right now because SHIPROCKET_TEST_MODE=true. When you are ready for real courier dispatch, add your Shiprocket API User email & password in backend/.env and set SHIPROCKET_TEST_MODE=false.',
      };
    }
    return {
      ...status,
      liveAuthOk: false,
      testedAt,
      testResultTitle: 'Shiprocket Credentials Missing',
      testResultMessage:
        'SHIPROCKET_EMAIL or SHIPROCKET_PASSWORD is empty in backend/.env. Go to Shiprocket Panel → Settings → API → Configure → Create API User, copy the API User email & password into backend/.env, and restart/save.',
    };
  }

  try {
    const token = await getShiprocketToken(true);
    let availablePickupLocations: string[] | undefined;

    try {
      const pickupRes = await fetch(
        `${env.SHIPROCKET_BASE_URL}/settings/company/pickup`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (pickupRes.ok) {
        const pickupJson = (await pickupRes.json().catch(() => null)) as {
          data?: {
            shipping_address?: Array<{ pickup_location?: string; pin_code?: string }>;
          };
        } | null;
        const locs = (pickupJson?.data?.shipping_address || [])
          .map((a) =>
            a.pickup_location
              ? `${a.pickup_location}${a.pin_code ? ` (${a.pin_code})` : ''}`
              : '',
          )
          .filter(Boolean);
        if (locs.length > 0) {
          availablePickupLocations = locs;
        }
      }
    } catch {
      // Optional pickup location check; ignore if account role restricts it
    }

    const locationNote =
      availablePickupLocations && availablePickupLocations.length > 0
        ? ` Available pickup locations on account: ${availablePickupLocations.join(', ')}.`
        : '';

    return {
      ...status,
      liveAuthOk: true,
      testedAt,
      availablePickupLocations,
      testResultTitle: status.testMode
        ? 'Shiprocket API Login Verified (Currently in Test Mode)'
        : 'Connected to Shiprocket Live API Successfully',
      testResultMessage: status.testMode
        ? `Your Shiprocket API credentials (${status.maskedEmail}) authenticated successfully! Note: SHIPROCKET_TEST_MODE is still set to "true", so shipments remain simulated until you change SHIPROCKET_TEST_MODE=false in backend/.env.${locationNote}`
        : `Authenticated with Shiprocket API as ${status.maskedEmail}. Live courier rates, AWB assignment, labels, and pickup scheduling are ready.${locationNote}`,
    };
  } catch (err) {
    const reason =
      err instanceof Error ? err.message : 'Unable to authenticate with Shiprocket.';
    if (status.testMode) {
      return {
        ...status,
        liveAuthOk: false,
        testedAt,
        testResultTitle: 'Test Mode Active — Live Credentials Not Authenticated',
        testResultMessage: `Sandbox / Test Mode shipments work normally right now, so you can test creating shipments, assigning AWBs, and printing labels. However, live Shiprocket API login with ${status.maskedEmail} returned: "${reason}" — before switching SHIPROCKET_TEST_MODE=false, replace SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD in backend/.env with a valid Shiprocket API User (Settings → API → Create API User).`,
      };
    }
    return {
      ...status,
      liveAuthOk: false,
      testedAt,
      testResultTitle: 'Shiprocket Live Connection Failed',
      testResultMessage: `${reason} Check that SHIPROCKET_EMAIL (${status.maskedEmail}) and SHIPROCKET_PASSWORD in backend/.env belong to an active Shiprocket API User (Settings → API → Configure → Create API User), not your Google/SSO dashboard login.`,
    };
  }
}

function ensureShiprocketConfigured(): void {
  if (!env.SHIPROCKET_EMAIL.trim() || !env.SHIPROCKET_PASSWORD.trim()) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Shiprocket API credentials are missing in backend/.env. Set SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD (from Shiprocket Panel → Settings → API → Create API User), or set SHIPROCKET_TEST_MODE=true for sandbox testing.',
    );
  }
}

export async function getShiprocketToken(forceRefresh = false): Promise<string> {
  ensureShiprocketConfigured();
  const now = Date.now();
  if (!forceRefresh && cachedToken && now < tokenExpiresAt) {
    return cachedToken;
  }

  let response: Response;
  try {
    response = await fetch(`${env.SHIPROCKET_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: env.SHIPROCKET_EMAIL.trim(),
        password: env.SHIPROCKET_PASSWORD,
      }),
    });
  } catch {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Could not connect to Shiprocket server (apiv2.shiprocket.in). Check your internet connection or try again in a moment.',
    );
  }

  const data = (await response.json().catch(() => null)) as {
    token?: string;
    message?: string;
  } | null;

  if (!response.ok || !data?.token) {
    const apiReason = data?.message ? `: ${data.message}` : '.';
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      `Shiprocket authentication failed${apiReason} Ensure SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD are from a dedicated Shiprocket API User (Settings → API → Create API User).`,
    );
  }

  cachedToken = data.token;
  // Shiprocket tokens last 10 days; cache for 9.5 days
  tokenExpiresAt = now + 9.5 * 24 * 60 * 60 * 1000;
  return cachedToken;
}

async function shiprocketRequest<T>(
  path: string,
  options: RequestInit = {},
  retried = false,
): Promise<T> {
  const token = await getShiprocketToken(retried);

  let response: Response;
  try {
    response = await fetch(`${env.SHIPROCKET_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Unable to reach Shiprocket API (apiv2.shiprocket.in). Please check network connectivity and try again.',
    );
  }

  if (response.status === 401 && !retried) {
    cachedToken = null;
    tokenExpiresAt = 0;
    return shiprocketRequest<T>(path, options, true);
  }

  const json = (await response.json().catch(() => null)) as T & {
    message?: string;
    errors?: unknown;
  };

  if (!response.ok) {
    const baseMsg = (json as { message?: string } | null)?.message || '';
    const fieldDetails = formatShiprocketErrors(
      (json as { errors?: unknown } | null)?.errors,
    );
    const combined = [baseMsg, fieldDetails].filter(Boolean).join(' — ');
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      combined || `Shiprocket API returned HTTP ${response.status} on ${path}.`,
    );
  }

  return json;
}

export async function computeParcelMetrics(
  items: Array<{ productId: string; qty: number }>,
): Promise<{
  weightKg: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
}> {
  const productIds = items.map((i) => i.productId);
  const products = await Product.find({ productId: { $in: productIds } })
    .select('productId attributes')
    .lean();
  const prodMap = new Map(products.map((p) => [p.productId, p]));

  let totalWeight = 0;
  let maxLength = 25;
  let maxBreadth = 18;
  let totalHeight = 0;

  for (const item of items) {
    const prod = prodMap.get(item.productId);
    const attrs = (prod?.attributes || {}) as Record<string, string>;
    const w = parseFloat(attrs.weightKg || attrs.weight || '0.8');
    const l = parseFloat(attrs.lengthCm || attrs.length || '25');
    const b = parseFloat(attrs.breadthCm || attrs.breadth || '18');
    const h = parseFloat(attrs.heightCm || attrs.height || '10');

    totalWeight += (Number.isFinite(w) && w > 0 ? w : 0.8) * item.qty;
    if (Number.isFinite(l) && l > maxLength) maxLength = l;
    if (Number.isFinite(b) && b > maxBreadth) maxBreadth = b;
    totalHeight += (Number.isFinite(h) && h > 0 ? h : 10) * item.qty;
  }

  return {
    weightKg: Math.max(0.5, Number(totalWeight.toFixed(2))),
    lengthCm: Math.round(maxLength),
    breadthCm: Math.round(maxBreadth),
    heightCm: Math.min(80, Math.max(10, Math.round(totalHeight))),
  };
}

export async function checkServiceability(params: {
  deliveryPincode: string;
  paymentMethod?: 'COD' | 'RAZORPAY';
  items?: Array<{ productId: string; qty: number }>;
  weightKg?: number;
}): Promise<ServiceabilityResult> {
  const rawPickup = env.SHIPROCKET_PICKUP_PINCODE.trim();
  const pickupPincode = /^\d{6}$/.test(rawPickup)
    ? rawPickup
    : isTestMode()
      ? '380015'
      : '';
  if (!/^\d{6}$/.test(pickupPincode)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Warehouse pickup PIN code (SHIPROCKET_PICKUP_PINCODE) is missing or invalid in backend/.env. Set a valid 6-digit PIN code (e.g. 380015).',
    );
  }
  if (!/^\d{6}$/.test(params.deliveryPincode.trim())) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Customer delivery PIN code must be a valid 6-digit Indian PIN code.',
    );
  }

  let weightKg = params.weightKg || 0;
  if (!weightKg && params.items && params.items.length > 0) {
    const metrics = await computeParcelMetrics(params.items);
    weightKg = metrics.weightKg;
  }
  weightKg = Math.max(0.5, weightKg || 0.8);

  if (isTestMode()) {
    const deliveryPin = params.deliveryPincode.trim();
    const sameState = deliveryPin.slice(0, 2) === pickupPincode.slice(0, 2);
    const baseRate = sameState ? 65 : 115;
    const weightExtra = Math.max(0, Math.ceil(weightKg - 0.5)) * 25;
    const codFee = params.paymentMethod === 'COD' ? 35 : 0;

    const addDays = (days: number) =>
      new Date(Date.now() + days * 86400000).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

    const simCouriers: ShiprocketCourierOption[] = [
      {
        courierCompanyId: 101,
        courierName: 'Delhivery Surface (Sandbox)',
        rate: baseRate + weightExtra + codFee,
        estimatedDeliveryDays: sameState ? '2-3' : '4-5',
        etd: addDays(sameState ? 3 : 5),
        codAvailable: true,
        isRecommended: true,
        isSurface: true,
        rating: 4.7,
      },
      {
        courierCompanyId: 102,
        courierName: 'Blue Dart Express Air (Sandbox)',
        rate: baseRate + weightExtra + codFee + 45,
        estimatedDeliveryDays: sameState ? '1-2' : '2-3',
        etd: addDays(sameState ? 2 : 3),
        codAvailable: true,
        isRecommended: false,
        isSurface: false,
        rating: 4.9,
      },
      {
        courierCompanyId: 103,
        courierName: 'Xpressbees Surface (Sandbox)',
        rate: Math.max(49, baseRate + weightExtra + codFee - 10),
        estimatedDeliveryDays: sameState ? '3-4' : '5-6',
        etd: addDays(sameState ? 4 : 6),
        codAvailable: true,
        isRecommended: false,
        isSurface: true,
        rating: 4.4,
      },
    ];

    return {
      pickupPincode,
      deliveryPincode: deliveryPin,
      weightKg,
      recommendedCourier: simCouriers[0],
      couriers: simCouriers,
    };
  }

  const cod = params.paymentMethod === 'COD' ? 1 : 0;
  const qs = new URLSearchParams({
    pickup_postcode: pickupPincode,
    delivery_postcode: params.deliveryPincode.trim(),
    cod: String(cod),
    weight: String(weightKg),
  });

  const raw = await shiprocketRequest<{
    status?: number;
    data?: {
      recommended_courier_company_id?: number;
      available_courier_companies?: Array<{
        courier_company_id: number;
        courier_name: string;
        rate: number;
        estimated_delivery_days: string;
        etd: string;
        cod: number;
        is_surface?: boolean;
        rating?: number;
      }>;
    };
  }>(`/courier/serviceability/?${qs.toString()}`);

  const recommendedId = raw.data?.recommended_courier_company_id;
  const companies = raw.data?.available_courier_companies || [];

  const couriers: ShiprocketCourierOption[] = companies
    .map((c) => ({
      courierCompanyId: c.courier_company_id,
      courierName: c.courier_name,
      rate: Math.round(Number(c.rate) || 0),
      estimatedDeliveryDays: String(c.estimated_delivery_days || ''),
      etd: String(c.etd || ''),
      codAvailable: c.cod === 1,
      isRecommended: c.courier_company_id === recommendedId,
      isSurface:
        typeof c.is_surface === 'boolean'
          ? c.is_surface
          : c.courier_name.toLowerCase().includes('surface'),
      rating: Number(c.rating || 0),
    }))
    .sort((a, b) => {
      if (a.isRecommended !== b.isRecommended) return a.isRecommended ? -1 : 1;
      return a.rate - b.rate;
    });

  const recommendedCourier =
    couriers.find((c) => c.isRecommended) || couriers[0] || null;

  return {
    pickupPincode,
    deliveryPincode: params.deliveryPincode.trim(),
    weightKg,
    recommendedCourier,
    couriers,
  };
}

async function findOrderOrThrow(idOrNumber: string): Promise<IOrder> {
  const isObjectId = mongoose.Types.ObjectId.isValid(idOrNumber);
  const order = isObjectId
    ? await Order.findById(idOrNumber)
    : await Order.findOne({ orderNumber: idOrNumber.toUpperCase() });
  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }
  return order;
}

export async function createShipmentForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);

  if (order.shippingDetails?.shipmentId) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `Shipment already created (Shipment ID: ${order.shippingDetails.shipmentId})`,
    );
  }

  if (
    order.orderStatus === 'Pending' ||
    order.orderStatus === 'Cancelled' ||
    order.orderStatus === 'Returned'
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Cannot create shipment while order status is ${order.orderStatus}.`,
    );
  }

  const metrics = await computeParcelMetrics(
    order.items.map((i) => ({ productId: i.productId, qty: i.qty })),
  );

  const nameParts = order.customer.name.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || '.';

  const payload = {
    order_id: order.orderNumber,
    order_date: new Date(order.createdAt).toISOString().slice(0, 16).replace('T', ' '),
    pickup_location: env.SHIPROCKET_PICKUP_LOCATION.trim() || 'Primary',
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: order.customer.address,
    billing_city: order.customer.city,
    billing_pincode: order.customer.pin,
    billing_state: order.customer.state,
    billing_country: 'India',
    billing_email: order.customer.email,
    billing_phone: order.customer.mobile,
    shipping_is_billing: true,
    order_items: order.items.map((item) => ({
      name: item.name,
      sku: item.productId,
      units: item.qty,
      selling_price: item.price,
      discount: item.discountAmount || 0,
    })),
    payment_method: order.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
    shipping_charges: order.shipping,
    total_discount: order.discount || 0,
    sub_total: Math.max(1, order.subtotal - (order.discount || 0)),
    length: metrics.lengthCm,
    breadth: metrics.breadthCm,
    height: metrics.heightCm,
    weight: metrics.weightKg,
  };

  const res = isTestMode()
    ? {
        order_id: Math.floor(10000000 + Math.random() * 89999999),
        shipment_id: Math.floor(10000000 + Math.random() * 89999999),
      }
    : await shiprocketRequest<ShiprocketAdhocOrderResponse>(
        '/orders/create/adhoc',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );

  if (!res?.shipment_id || !res?.order_id) {
    const srReason = res?.message
      ? ` Shiprocket message: "${res.message}".`
      : '';
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      `Shiprocket could not create a shipment for this order.${srReason} Verify that SHIPROCKET_PICKUP_LOCATION ("${payload.pickup_location}") matches an active pickup address nickname in your Shiprocket account and that customer PIN/phone are valid.`,
    );
  }

  order.shippingDetails = {
    ...(order.shippingDetails || { trackingHistory: [] }),
    shiprocketOrderId: res.order_id,
    shipmentId: res.shipment_id,
    awbCode: res.awb_code || order.shippingDetails?.awbCode,
    courierId: res.courier_company_id || order.shippingDetails?.courierId,
    courierName: res.courier_name || order.shippingDetails?.courierName,
    trackingStatus: 'Shipment Created',
    trackingHistory: [
      ...(order.shippingDetails?.trackingHistory || []),
      {
        status: 'Shipment Created',
        activity: `Shiprocket shipment #${res.shipment_id} created`,
        date: new Date(),
        eventKey: `shipment-created-${res.shipment_id}`,
      },
    ],
  };

  if (order.orderStatus === 'Confirmed') {
    order.orderStatus = 'Processing';
    order.status = 'Processing';
    order.statusHistory.push({
      status: 'Processing',
      note: `Shiprocket shipment #${res.shipment_id} created`,
      updatedBy: 'admin',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return order;
}

export async function getCouriersForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  return checkServiceability({
    deliveryPincode: order.customer.pin,
    paymentMethod: order.paymentMethod,
    items: order.items.map((i) => ({ productId: i.productId, qty: i.qty })),
  });
}

export async function assignAwbForOrder(
  orderIdOrNumber: string,
  courierId?: number,
) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Please create the Shiprocket shipment before assigning AWB.',
    );
  }
  if (order.shippingDetails?.awbCode) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `AWB already assigned (${order.shippingDetails.awbCode}).`,
    );
  }

  let selectedCourier: ShiprocketCourierOption | null = null;
  if (!isTestMode()) {
    if (!courierId) {
      const serviceability = await getCouriersForOrder(orderIdOrNumber);
      selectedCourier = serviceability.recommendedCourier;
      if (!selectedCourier) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          'No serviceable courier found for this delivery PIN code.',
        );
      }
    } else {
      const serviceability = await getCouriersForOrder(orderIdOrNumber);
      selectedCourier =
        serviceability.couriers.find((c) => c.courierCompanyId === courierId) ||
        null;
    }
  } else {
    try {
      const serviceability = await getCouriersForOrder(orderIdOrNumber);
      selectedCourier = courierId
        ? serviceability.couriers.find((c) => c.courierCompanyId === courierId) ||
          serviceability.recommendedCourier
        : serviceability.recommendedCourier;
    } catch {
      selectedCourier = null;
    }
  }

  const targetCourierId = courierId || selectedCourier?.courierCompanyId;
  const res: ShiprocketAwbResponse = isTestMode()
    ? {
        awb_assign_status: 1,
        response: {
          data: {
            awb_code: `TEST-AWB-${order.orderNumber.replace(/[^A-Z0-9]/gi, '')}`,
            courier_company_id: targetCourierId || 999,
            courier_name:
              selectedCourier?.courierName ||
              order.shippingDetails?.courierName ||
              'Test Express Courier',
          },
        },
      }
    : await shiprocketRequest<ShiprocketAwbResponse>('/courier/assign/awb', {
        method: 'POST',
        body: JSON.stringify({
          shipment_id: shipmentId,
          ...(targetCourierId ? { courier_id: targetCourierId } : {}),
        }),
      });

  const awbData = res.response?.data;
  if (!awbData?.awb_code) {
    const specificErr =
      awbData?.awb_assign_error ||
      res.message ||
      'Verify your Shiprocket wallet has sufficient balance and the pickup address is verified.';
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      `Shiprocket could not assign an AWB number: ${specificErr}`,
    );
  }

  order.shippingDetails = {
    ...order.shippingDetails,
    awbCode: awbData.awb_code,
    courierId: awbData.courier_company_id || targetCourierId,
    courierName:
      awbData.courier_name || selectedCourier?.courierName || 'Courier',
    shippingCost: selectedCourier?.rate ?? order.shippingDetails?.shippingCost,
    estimatedDeliveryDate:
      selectedCourier?.etd || order.shippingDetails?.estimatedDeliveryDate,
    trackingStatus: 'Ready to Ship',
    trackingHistory: [
      ...(order.shippingDetails?.trackingHistory || []),
      {
        status: 'Ready to Ship',
        activity: `AWB ${awbData.awb_code} assigned (${awbData.courier_name || selectedCourier?.courierName || 'Courier'})`,
        date: new Date(),
        eventKey: `awb-${awbData.awb_code}`,
      },
    ],
  };

  if (order.orderStatus === 'Confirmed' || order.orderStatus === 'Processing') {
    order.orderStatus = 'Packed';
    order.status = 'Packed';
    order.statusHistory.push({
      status: 'Packed',
      note: `AWB ${awbData.awb_code} assigned`,
      updatedBy: 'admin',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return order;
}

export async function generateLabelForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Shipment not created yet.');
  }

  const isTestShipment =
    isTestMode() || Boolean(order.shippingDetails?.awbCode?.startsWith('TEST-AWB-'));

  const res = isTestShipment
    ? {
        label_url: `data:text/plain;charset=utf-8,${encodeURIComponent(
          `SATURN LIGHT - TEST SHIPPING LABEL\nOrder: ${order.orderNumber}\nAWB: ${order.shippingDetails?.awbCode || 'N/A'}\nCourier: ${order.shippingDetails?.courierName || 'Test Courier'}\nTo: ${order.customer.name}\n${order.customer.address}, ${order.customer.city}, ${order.customer.state} - ${order.customer.pin}\nPhone: ${order.customer.mobile}\nPayment: ${order.paymentMethod} (INR ${order.total})`,
        )}`,
      }
    : await shiprocketRequest<{ label_url?: string }>(
        '/courier/generate/label',
        {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        },
      );

  if (!res.label_url) {
    throw new ApiError(
      httpStatus.BAD_GATEWAY,
      'Shiprocket did not return a shipping label URL.',
    );
  }

  order.shippingDetails = {
    ...order.shippingDetails,
    labelUrl: res.label_url,
    trackingHistory: order.shippingDetails?.trackingHistory || [],
  };
  await order.save();
  return { labelUrl: res.label_url, order };
}

export async function generateManifestForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Shipment not created yet.');
  }

  const isTestShipment =
    isTestMode() || Boolean(order.shippingDetails?.awbCode?.startsWith('TEST-AWB-'));

  const res = isTestShipment
    ? {
        manifest_url: `data:text/plain;charset=utf-8,${encodeURIComponent(
          `SATURN LIGHT - TEST MANIFEST\nOrder: ${order.orderNumber}\nShipment ID: ${shipmentId}\nAWB: ${order.shippingDetails?.awbCode || 'N/A'}\nCourier: ${order.shippingDetails?.courierName || 'Test Courier'}\nGenerated: ${new Date().toISOString()}`,
        )}`,
      }
    : await shiprocketRequest<{ manifest_url?: string }>(
        '/manifests/generate',
        {
          method: 'POST',
          body: JSON.stringify({ shipment_id: [shipmentId] }),
        },
      );

  order.shippingDetails = {
    ...order.shippingDetails,
    manifestUrl: res.manifest_url || order.shippingDetails?.manifestUrl,
    trackingHistory: order.shippingDetails?.trackingHistory || [],
  };
  await order.save();
  return { manifestUrl: res.manifest_url || null, order };
}

export async function schedulePickupForOrder(orderIdOrNumber: string) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  const shipmentId = order.shippingDetails?.shipmentId;
  if (!shipmentId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Shipment not created yet.');
  }
  if (!order.shippingDetails?.awbCode) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Assign an AWB number before scheduling pickup.',
    );
  }

  const isTestShipment =
    isTestMode() || Boolean(order.shippingDetails?.awbCode?.startsWith('TEST-AWB-'));

  const res = isTestShipment
    ? {
        pickup_status: 1,
        response: {
          pickup_scheduled_date: new Date(Date.now() + 86400000).toISOString(),
          data: '[Test Mode] Pickup scheduled for next business day',
        },
      }
    : await shiprocketRequest<{
        pickup_status?: number;
        response?: {
          pickup_scheduled_date?: string;
          data?: string;
        };
      }>('/courier/generate/pickup', {
        method: 'POST',
        body: JSON.stringify({ shipment_id: [shipmentId] }),
      });

  const scheduledDate =
    res.response?.pickup_scheduled_date || new Date().toISOString();

  order.shippingDetails = {
    ...order.shippingDetails,
    pickupStatus: 'Pickup Scheduled',
    pickupScheduledDate: scheduledDate,
    trackingStatus: 'Pickup Scheduled',
    trackingHistory: [
      ...(order.shippingDetails?.trackingHistory || []),
      {
        status: 'Pickup Scheduled',
        activity:
          res.response?.data || `Pickup scheduled for ${scheduledDate}`,
        date: new Date(),
        eventKey: `pickup-scheduled-${shipmentId}`,
      },
    ],
  };

  await order.save();
  return order;
}

function mapShiprocketStatusToOrderStatus(rawStatus: string): {
  trackingLabel: string;
  orderStatus?: OrderStatus;
} {
  const s = rawStatus.toLowerCase();
  if (s.includes('delivered') && !s.includes('out for')) {
    return { trackingLabel: 'Delivered', orderStatus: 'Delivered' };
  }
  if (s.includes('out for delivery')) {
    return { trackingLabel: 'Out for Delivery', orderStatus: 'Out for Delivery' };
  }
  if (s.includes('rto') || s.includes('return')) {
    return { trackingLabel: 'RTO / Returned', orderStatus: 'Returned' };
  }
  if (s.includes('cancel')) {
    return { trackingLabel: 'Cancelled', orderStatus: 'Cancelled' };
  }
  if (s.includes('in transit') || s.includes('shipped') || s.includes('dispatched')) {
    return { trackingLabel: 'In Transit', orderStatus: 'Shipped' };
  }
  if (s.includes('picked up')) {
    return { trackingLabel: 'Picked Up', orderStatus: 'Shipped' };
  }
  if (s.includes('pickup')) {
    return { trackingLabel: 'Pickup Scheduled' };
  }
  return { trackingLabel: rawStatus || 'In Transit' };
}

export async function trackOrderShipment(
  orderIdOrNumber: string,
  requester?: { sub: string; role: string },
) {
  const order = await findOrderOrThrow(orderIdOrNumber);
  if (
    requester &&
    requester.role !== 'admin' &&
    String(order.userId || '') !== requester.sub
  ) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'You do not have permission to track this order.',
    );
  }

  const awb =
    order.shippingDetails?.awbCode || order.shippingDetails?.trackingId;
  const trackingId = order.shippingDetails?.trackingId || awb || null;
  const shipmentId = order.shippingDetails?.shipmentId;

  if (
    !shipmentId ||
    (!awb && !shipmentId) ||
    isTestMode() ||
    Boolean(awb?.startsWith('TEST-AWB-'))
  ) {
    return {
      trackingStatus:
        order.shippingDetails?.trackingStatus || order.orderStatus || 'Order Placed',
      trackingId,
      awbCode: awb || null,
      courierName: order.shippingDetails?.courierName || null,
      estimatedDeliveryDate:
        order.shippingDetails?.estimatedDeliveryDate || null,
      trackingUrl: order.shippingDetails?.trackingUrl || null,
      trackingHistory: order.shippingDetails?.trackingHistory || [],
      orderStatus: order.orderStatus,
    };
  }

  const endpoint = awb
    ? `/courier/track/awb/${encodeURIComponent(awb)}`
    : `/courier/track/shipment/${shipmentId}`;

  const raw = await shiprocketRequest<{
    tracking_data?: {
      track_url?: string;
      etd?: string;
      shipment_track?: Array<{
        current_status?: string;
        courier_name?: string;
        edd?: string;
      }>;
      shipment_track_activities?: Array<{
        date?: string;
        status?: string;
        activity?: string;
        location?: string;
      }>;
    };
  }>(endpoint);

  const trackData = raw.tracking_data;
  const latestTrack = trackData?.shipment_track?.[0];
  const rawCurrent = latestTrack?.current_status || '';
  const mapped = rawCurrent
    ? mapShiprocketStatusToOrderStatus(rawCurrent)
    : null;

  const existingKeys = new Set(
    (order.shippingDetails?.trackingHistory || []).map(
      (h: { eventKey?: string }) => h.eventKey,
    ),
  );
  const newEvents = [...(order.shippingDetails?.trackingHistory || [])];

  for (const act of trackData?.shipment_track_activities || []) {
    const key = `${act.status || ''}|${act.activity || ''}|${act.date || ''}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      newEvents.push({
        status: act.status || 'Update',
        activity: act.activity || act.status || 'Shipment update',
        location: act.location || undefined,
        date: act.date ? new Date(act.date) : new Date(),
        eventKey: key,
      });
    }
  }

  order.shippingDetails = {
    ...(order.shippingDetails || { trackingHistory: [] }),
    trackingUrl: trackData?.track_url || order.shippingDetails?.trackingUrl,
    estimatedDeliveryDate:
      latestTrack?.edd || trackData?.etd || order.shippingDetails?.estimatedDeliveryDate,
    trackingStatus: mapped?.trackingLabel || order.shippingDetails?.trackingStatus,
    trackingHistory: newEvents,
  };

  if (mapped?.orderStatus && order.orderStatus !== mapped.orderStatus) {
    order.orderStatus = mapped.orderStatus;
    order.status = mapped.orderStatus;
    if (mapped.orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({
      status: mapped.orderStatus,
      note: `Shiprocket tracking: ${mapped.trackingLabel}`,
      updatedBy: 'shiprocket',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return {
    trackingStatus: order.shippingDetails.trackingStatus || order.orderStatus,
    awbCode: order.shippingDetails.awbCode || null,
    courierName: order.shippingDetails.courierName || null,
    estimatedDeliveryDate: order.shippingDetails.estimatedDeliveryDate || null,
    trackingUrl: order.shippingDetails.trackingUrl || null,
    trackingHistory: order.shippingDetails.trackingHistory,
    orderStatus: order.orderStatus,
  };
}

export async function processShiprocketWebhook(
  apiKeyHeader: string | undefined,
  payload: ShiprocketWebhookPayload,
) {
  const secret = env.SHIPROCKET_WEBHOOK_SECRET.trim();
  if (secret && apiKeyHeader !== secret) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid webhook security token');
  }

  const orConditions: Array<Record<string, unknown>> = [];
  if (payload.awb) orConditions.push({ 'shippingDetails.awbCode': payload.awb });
  if (payload.shipment_id) {
    orConditions.push({ 'shippingDetails.shipmentId': Number(payload.shipment_id) });
  }
  if (payload.sr_order_id) {
    orConditions.push({ 'shippingDetails.shiprocketOrderId': Number(payload.sr_order_id) });
  }
  if (payload.order_id) {
    orConditions.push({ orderNumber: String(payload.order_id).toUpperCase() });
  }

  if (orConditions.length === 0) {
    return { processed: false, reason: 'No order identifier in webhook payload' };
  }

  const order = await Order.findOne({ $or: orConditions });
  if (!order) {
    logger.warn('Shiprocket webhook received for unknown order', {
      awb: payload.awb,
      orderId: payload.order_id,
    });
    return { processed: false, reason: 'Order not found' };
  }

  const rawStatus = payload.current_status || 'In Transit';
  const mapped = mapShiprocketStatusToOrderStatus(rawStatus);
  const existingKeys = new Set(
    (order.shippingDetails?.trackingHistory || []).map(
      (h: { eventKey?: string }) => h.eventKey,
    ),
  );
  const history = [...(order.shippingDetails?.trackingHistory || [])];

  const topEventKey = `wh|${rawStatus}|${payload.current_timestamp || ''}`;
  if (!existingKeys.has(topEventKey)) {
    existingKeys.add(topEventKey);
    history.push({
      status: mapped.trackingLabel,
      activity: rawStatus,
      date: payload.current_timestamp
        ? new Date(payload.current_timestamp)
        : new Date(),
      eventKey: topEventKey,
    });
  }

  for (const scan of payload.scans || []) {
    const key = `${scan.status || ''}|${scan.activity || ''}|${scan.date || ''}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      history.push({
        status: scan.status || mapped.trackingLabel,
        activity: scan.activity || scan.status || 'Scan update',
        location: scan.location,
        date: scan.date ? new Date(scan.date) : new Date(),
        eventKey: key,
      });
    }
  }

  order.shippingDetails = {
    ...(order.shippingDetails || { trackingHistory: [] }),
    awbCode: payload.awb || order.shippingDetails?.awbCode,
    courierName: payload.courier_name || order.shippingDetails?.courierName,
    estimatedDeliveryDate:
      payload.etd || order.shippingDetails?.estimatedDeliveryDate,
    trackingStatus: mapped.trackingLabel,
    trackingHistory: history,
  };

  if (mapped.orderStatus && order.orderStatus !== mapped.orderStatus) {
    order.orderStatus = mapped.orderStatus;
    order.status = mapped.orderStatus;
    if (mapped.orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({
      status: mapped.orderStatus,
      note: `Shiprocket webhook: ${rawStatus}`,
      updatedBy: 'shiprocket-webhook',
      updatedAt: new Date(),
    });
  }

  await order.save();
  return { processed: true, orderNumber: order.orderNumber };
}

export async function listAdminShipments(filterKey = 'all') {
  const orders = await Order.find({
    orderStatus: { $ne: 'Pending' },
    $nor: [{ paymentMethod: 'RAZORPAY', paymentStatus: 'Pending' }],
  })
    .sort({ createdAt: -1 })
    .lean();

  const matchesFilter = (o: (typeof orders)[number], key: string) => {
    const ts = (o.shippingDetails?.trackingStatus || '').toLowerCase();
    if (key === 'pending') return !o.shippingDetails?.shipmentId && o.orderStatus !== 'Cancelled';
    if (key === 'ready_to_ship') return ts === 'ready to ship' || ts === 'shipment created';
    if (key === 'pickup_scheduled') return ts === 'pickup scheduled';
    if (key === 'in_transit') return ts === 'in transit' || ts === 'picked up' || ts === 'out for delivery';
    if (key === 'delivered') return ts === 'delivered' || o.orderStatus === 'Delivered';
    if (key === 'rto') return ts.includes('rto') || o.orderStatus === 'Returned';
    return true;
  };

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => matchesFilter(o, 'pending')).length,
    ready_to_ship: orders.filter((o) => matchesFilter(o, 'ready_to_ship')).length,
    pickup_scheduled: orders.filter((o) => matchesFilter(o, 'pickup_scheduled')).length,
    in_transit: orders.filter((o) => matchesFilter(o, 'in_transit')).length,
    delivered: orders.filter((o) => matchesFilter(o, 'delivered')).length,
    rto: orders.filter((o) => matchesFilter(o, 'rto')).length,
  };

  const filtered =
    filterKey === 'all' ? orders : orders.filter((o) => matchesFilter(o, filterKey));

  return {
    counts,
    items: filtered.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      customer: o.customer,
      items: o.items,
      subtotal: o.subtotal,
      shipping: o.shipping,
      discount: o.discount,
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      status: o.status,
      shippingDetails: o.shippingDetails || undefined,
      createdAt: o.createdAt,
    })),
  };
}
