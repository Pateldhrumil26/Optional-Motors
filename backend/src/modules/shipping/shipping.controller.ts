import { Request, Response } from 'express';
import * as shiprocketService from '@/modules/shipping/shiprocket.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const lookupPincode = catchAsync(async (req: Request, res: Response) => {
  const pin = String(req.params.pin || '').trim();
  if (!/^\d{6}$/.test(pin)) {
    res.success({ pin, city: '', state: '', found: false });
    return;
  }

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`,
    );
    const json = (await response.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{ District?: string; Block?: string; State?: string }>;
    }>;
    const po = json?.[0]?.PostOffice?.[0];
    if (json?.[0]?.Status === 'Success' && po) {
      res.success({
        pin,
        city: po.District || po.Block || '',
        state: po.State || '',
        found: true,
      });
      return;
    }
  } catch {
    // Fall back to prefix-based state hint if external postal API is unreachable
  }

  const prefix2 = Number(pin.slice(0, 2));
  let fallbackState = '';
  if (prefix2 >= 36 && prefix2 <= 39) fallbackState = 'Gujarat';
  else if (prefix2 === 11) fallbackState = 'Delhi';
  else if (prefix2 >= 12 && prefix2 <= 13) fallbackState = 'Haryana';
  else if (prefix2 >= 14 && prefix2 <= 16) fallbackState = 'Punjab';
  else if (prefix2 >= 20 && prefix2 <= 28) fallbackState = 'Uttar Pradesh';
  else if (prefix2 >= 30 && prefix2 <= 34) fallbackState = 'Rajasthan';
  else if (prefix2 >= 40 && prefix2 <= 44) fallbackState = 'Maharashtra';
  else if (prefix2 >= 45 && prefix2 <= 48) fallbackState = 'Madhya Pradesh';
  else if (prefix2 >= 50 && prefix2 <= 53) fallbackState = 'Telangana / Andhra Pradesh';
  else if (prefix2 >= 56 && prefix2 <= 59) fallbackState = 'Karnataka';
  else if (prefix2 >= 60 && prefix2 <= 64) fallbackState = 'Tamil Nadu';
  else if (prefix2 >= 67 && prefix2 <= 69) fallbackState = 'Kerala';
  else if (prefix2 >= 70 && prefix2 <= 74) fallbackState = 'West Bengal';
  else if (prefix2 >= 80 && prefix2 <= 85) fallbackState = 'Bihar / Jharkhand';

  res.success({
    pin,
    city: '',
    state: fallbackState,
    found: Boolean(fallbackState),
  });
});

export const checkServiceability = catchAsync(
  async (req: Request, res: Response) => {
    const data = await shiprocketService.checkServiceability({
      deliveryPincode: String(req.body.deliveryPincode || ''),
      paymentMethod: req.body.paymentMethod === 'COD' ? 'COD' : 'RAZORPAY',
      items: Array.isArray(req.body.items) ? req.body.items : undefined,
      weightKg: req.body.weightKg ? Number(req.body.weightKg) : undefined,
    });
    res.success(data);
  },
);

export const listShipments = catchAsync(
  async (req: Request, res: Response) => {
    const filter =
      typeof req.query.status === 'string' ? req.query.status : 'all';
    const data = await shiprocketService.listAdminShipments(filter);
    res.success(data);
  },
);

export const getConnectionStatus = catchAsync(
  async (_req: Request, res: Response) => {
    const data = shiprocketService.getShiprocketConnectionStatus();
    res.success(data);
  },
);

export const testConnection = catchAsync(
  async (_req: Request, res: Response) => {
    const data = await shiprocketService.verifyShiprocketConnection();
    res.success(data, data.testResultTitle);
  },
);

export const getOrderCouriers = catchAsync(
  async (req: Request, res: Response) => {
    const data = await shiprocketService.getCouriersForOrder(
      String(req.params.orderId),
    );
    res.success(data);
  },
);

export const createShipment = catchAsync(
  async (req: Request, res: Response) => {
    const order = await shiprocketService.createShipmentForOrder(
      String(req.params.orderId),
    );
    res.success(order, 'Shiprocket shipment created successfully');
  },
);

export const assignAwb = catchAsync(async (req: Request, res: Response) => {
  const courierId = req.body?.courierId
    ? Number(req.body.courierId)
    : undefined;
  const order = await shiprocketService.assignAwbForOrder(
    String(req.params.orderId),
    courierId,
  );
  res.success(order, 'AWB assigned successfully');
});

export const generateLabel = catchAsync(
  async (req: Request, res: Response) => {
    const result = await shiprocketService.generateLabelForOrder(
      String(req.params.orderId),
    );
    res.success(result, 'Shipping label generated');
  },
);

export const generateManifest = catchAsync(
  async (req: Request, res: Response) => {
    const result = await shiprocketService.generateManifestForOrder(
      String(req.params.orderId),
    );
    res.success(result, 'Manifest generated');
  },
);

export const schedulePickup = catchAsync(
  async (req: Request, res: Response) => {
    const order = await shiprocketService.schedulePickupForOrder(
      String(req.params.orderId),
    );
    res.success(order, 'Pickup scheduled successfully');
  },
);

export const trackOrder = catchAsync(async (req: Request, res: Response) => {
  const data = await shiprocketService.trackOrderShipment(
    String(req.params.orderId),
    req.authUser ? { sub: req.authUser.sub, role: req.authUser.role } : undefined,
  );
  res.success(data);
});

export const handleWebhook = catchAsync(async (req: Request, res: Response) => {
  const apiKey =
    typeof req.headers['x-api-key'] === 'string'
      ? req.headers['x-api-key']
      : undefined;
  const result = await shiprocketService.processShiprocketWebhook(
    apiKey,
    req.body,
  );
  res.success(result, 'Webhook processed');
});
