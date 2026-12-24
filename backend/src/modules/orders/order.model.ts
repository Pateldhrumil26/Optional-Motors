import mongoose, { Document, Schema, Types } from 'mongoose';

export type PaymentMethod = 'COD' | 'RAZORPAY';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';
export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Paid',
  'Failed',
  'Refunded',
];

export interface IOrderItem {
  productId: string;
  name: string;
  originalPrice?: number;
  price: number;
  discountAmount?: number;
  appliedDiscountName?: string | null;
  qty: number;
  image?: string;
}

export interface IAppliedOrderDiscount {
  id: string;
  name: string;
  couponCode?: string | null;
  amount: number;
}

export interface IOrderCustomer {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  note?: string;
  updatedBy?: string;
  updatedAt: Date;
}

export interface IPaymentDetails {
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  verifiedAt?: Date;
}

export interface IShipmentTrackingEvent {
  status: string;
  activity: string;
  location?: string;
  date: Date;
  eventKey?: string;
}

export interface IShippingDetails {
  shiprocketOrderId?: number;
  shipmentId?: number;
  trackingId?: string;
  awbCode?: string;
  courierId?: number;
  courierName?: string;
  shippingCost?: number;
  estimatedDeliveryDate?: string;
  trackingStatus?: string;
  pickupStatus?: string;
  pickupScheduledDate?: string;
  labelUrl?: string;
  manifestUrl?: string;
  trackingUrl?: string;
  trackingHistory: IShipmentTrackingEvent[];
}

export interface IOrder extends Document {
  orderNumber: string;
  userId?: Types.ObjectId | null;
  customer: IOrderCustomer;
  items: IOrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode?: string | null;
  appliedDiscounts?: IAppliedOrderDiscount[];
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  status: OrderStatus;
  paymentDetails?: IPaymentDetails;
  shippingDetails?: IShippingDetails;
  idempotencyKey?: string;
  statusHistory: IOrderStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    originalPrice: { type: Number, min: 0 },
    price: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    appliedDiscountName: { type: String, trim: true, default: null },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String, trim: true },
  },
  { _id: false },
);

const orderCustomerSchema = new Schema<IOrderCustomer>(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pin: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const statusHistorySchema = new Schema<IOrderStatusHistory>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String, trim: true },
    updatedBy: { type: String, trim: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const paymentDetailsSchema = new Schema<IPaymentDetails>(
  {
    razorpayOrderId: { type: String, trim: true },
    razorpayPaymentId: { type: String, trim: true },
    razorpaySignature: { type: String, trim: true },
    verifiedAt: { type: Date },
  },
  { _id: false },
);

const shipmentTrackingEventSchema = new Schema<IShipmentTrackingEvent>(
  {
    status: { type: String, required: true, trim: true },
    activity: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    date: { type: Date, default: Date.now },
    eventKey: { type: String, trim: true },
  },
  { _id: false },
);

const shippingDetailsSchema = new Schema<IShippingDetails>(
  {
    shiprocketOrderId: { type: Number, index: true },
    shipmentId: { type: Number, index: true },
    trackingId: { type: String, trim: true, index: true },
    awbCode: { type: String, trim: true, index: true },
    courierId: { type: Number },
    courierName: { type: String, trim: true },
    shippingCost: { type: Number, min: 0 },
    estimatedDeliveryDate: { type: String, trim: true },
    trackingStatus: { type: String, trim: true },
    pickupStatus: { type: String, trim: true },
    pickupScheduledDate: { type: String, trim: true },
    labelUrl: { type: String, trim: true },
    manifestUrl: { type: String, trim: true },
    trackingUrl: { type: String, trim: true },
    trackingHistory: { type: [shipmentTrackingEventSchema], default: [] },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      default: null,
    },
    customer: { type: orderCustomerSchema, required: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    couponCode: { type: String, trim: true, default: null },
    appliedDiscounts: {
      type: [
        {
          id: { type: String, required: true },
          name: { type: String, required: true },
          couponCode: { type: String, default: null },
          amount: { type: Number, required: true, min: 0 },
        },
      ],
      default: [],
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'RAZORPAY'],
      default: 'COD',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'Pending',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending',
      index: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending',
    },
    paymentDetails: { type: paymentDetailsSchema },
    shippingDetails: { type: shippingDetailsSchema },
    idempotencyKey: { type: String, sparse: true, unique: true, trim: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

orderSchema.index({ 'customer.email': 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ userId: 1, createdAt: -1 });

export const Order =
  mongoose.models.Order || mongoose.model<IOrder>('Order', orderSchema);
