import { Router } from 'express';
import { z } from 'zod';
import * as shippingController from '@/modules/shipping/shipping.controller';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';

const serviceabilitySchema = {
  body: z.object({
    deliveryPincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Enter a valid 6-digit delivery PIN code.'),
    paymentMethod: z.enum(['COD', 'RAZORPAY']).optional().default('RAZORPAY'),
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1),
          qty: z.number().int().min(1).max(99),
        }),
      )
      .optional(),
    weightKg: z.number().positive().optional(),
  }),
};

export const shippingRouter = Router();

// Public PIN code city/state auto-fill
shippingRouter.get('/pincode/:pin', shippingController.lookupPincode);

// Public / Checkout rate calculation
shippingRouter.post(
  '/serviceability',
  validate(serviceabilitySchema),
  shippingController.checkServiceability,
);

// Shiprocket webhook (secured via x-api-key header)
shippingRouter.post('/webhook', shippingController.handleWebhook);

// Authenticated customer / admin tracking
shippingRouter.get(
  '/track/:orderId',
  authenticate,
  shippingController.trackOrder,
);

// Admin shipment management
shippingRouter.get(
  '/admin/connection',
  authenticate,
  authorize('admin'),
  shippingController.getConnectionStatus,
);
shippingRouter.post(
  '/admin/test-connection',
  authenticate,
  authorize('admin'),
  shippingController.testConnection,
);
shippingRouter.get(
  '/admin/shipments',
  authenticate,
  authorize('admin'),
  shippingController.listShipments,
);
shippingRouter.get(
  '/admin/orders/:orderId/couriers',
  authenticate,
  authorize('admin'),
  shippingController.getOrderCouriers,
);
shippingRouter.post(
  '/admin/orders/:orderId/create',
  authenticate,
  authorize('admin'),
  shippingController.createShipment,
);
shippingRouter.post(
  '/admin/orders/:orderId/awb',
  authenticate,
  authorize('admin'),
  shippingController.assignAwb,
);
shippingRouter.post(
  '/admin/orders/:orderId/label',
  authenticate,
  authorize('admin'),
  shippingController.generateLabel,
);
shippingRouter.post(
  '/admin/orders/:orderId/manifest',
  authenticate,
  authorize('admin'),
  shippingController.generateManifest,
);
shippingRouter.post(
  '/admin/orders/:orderId/pickup',
  authenticate,
  authorize('admin'),
  shippingController.schedulePickup,
);
