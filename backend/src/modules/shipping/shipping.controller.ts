import { Request, Response } from 'express';
import * as shiprocketService from '@/modules/shipping/shiprocket.service';
import { catchAsync } from '@/shared/utils/catchAsync';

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
