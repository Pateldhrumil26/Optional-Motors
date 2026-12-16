import mongoose, { Document, Schema, Types } from 'mongoose';

export type LegalPageStatus = 'draft' | 'published';

export interface ILegalPage extends Document {
  title: string;
  slug: string;
  content: string;
  status: LegalPageStatus;
  isActive: boolean;
  version: number;
  effectiveDate: Date;
  isMandatoryCheckout: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const legalPageSchema = new Schema<ILegalPage>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    content: { type: String, required: true },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    version: { type: Number, required: true, default: 1, min: 1 },
    effectiveDate: { type: Date, required: true, default: () => new Date() },
    isMandatoryCheckout: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 10 },
  },
  {
    collection: 'legal_pages',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

legalPageSchema.index({ status: 1, isActive: 1, sortOrder: 1 });

export const LegalPage = mongoose.model<ILegalPage>(
  'LegalPage',
  legalPageSchema,
);

export interface IUserLegalAcceptance extends Document {
  userId: Types.ObjectId;
  orderId: Types.ObjectId;
  legalPageId: Types.ObjectId;
  slug: string;
  title: string;
  version: number;
  accepted: boolean;
  acceptedAt: Date;
}

const userLegalAcceptanceSchema = new Schema<IUserLegalAcceptance>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    legalPageId: {
      type: Schema.Types.ObjectId,
      ref: 'LegalPage',
      required: true,
      index: true,
    },
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    version: { type: Number, required: true, min: 1 },
    accepted: { type: Boolean, required: true, default: true },
    acceptedAt: { type: Date, required: true, default: () => new Date() },
  },
  {
    collection: 'user_legal_acceptance',
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

userLegalAcceptanceSchema.index({ orderId: 1, legalPageId: 1 });
userLegalAcceptanceSchema.index({ userId: 1, acceptedAt: -1 });

export const UserLegalAcceptance = mongoose.model<IUserLegalAcceptance>(
  'UserLegalAcceptance',
  userLegalAcceptanceSchema,
);
