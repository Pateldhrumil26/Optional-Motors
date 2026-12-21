import mongoose, { Document, Schema } from 'mongoose';

export type ReviewStatus = 'approved' | 'pending' | 'hidden';

export interface IReview extends Document {
  productId?: string;
  author: string;
  vehicle: string;
  city: string;
  rating: number;
  quote: string;
  verified: boolean;
  status: ReviewStatus;
}

const reviewSchema = new Schema<IReview>(
  {
    productId: { type: String, trim: true, index: true, default: '' },
    author: { type: String, required: true, trim: true },
    vehicle: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['approved', 'pending', 'hidden'],
      default: 'approved',
      index: true,
    },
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

export const Review =
  mongoose.models.Review || mongoose.model<IReview>('Review', reviewSchema);
