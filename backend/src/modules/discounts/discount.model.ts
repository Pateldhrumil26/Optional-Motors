import mongoose, { Document, Schema } from 'mongoose';

export const DISCOUNT_APPLY_TO = ['all', 'products'] as const;
export type DiscountApplyTo = (typeof DISCOUNT_APPLY_TO)[number];

export interface IDiscount extends Document {
  name: string;
  discountPercent: number;
  applyTo: DiscountApplyTo;
  productIds: string[];
  minPurchase: number;
  usedCount: number;
  isActive: boolean;
  revenueGenerated: number;
  totalDiscountGiven: number;
  createdAt: Date;
  updatedAt: Date;
}

const discountSchema = new Schema<IDiscount>(
  {
    name: { type: String, required: true, trim: true },
    discountPercent: { type: Number, required: true, min: 0, max: 95, default: 10 },
    applyTo: {
      type: String,
      enum: DISCOUNT_APPLY_TO,
      required: true,
      default: 'all',
    },
    productIds: { type: [String], default: [] },
    minPurchase: { type: Number, default: 0, min: 0 },
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    revenueGenerated: { type: Number, default: 0, min: 0 },
    totalDiscountGiven: { type: Number, default: 0, min: 0 },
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

export const Discount =
  mongoose.models.Discount ||
  mongoose.model<IDiscount>('Discount', discountSchema);
