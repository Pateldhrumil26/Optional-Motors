import mongoose, { Document, Schema } from 'mongoose';

export interface IReview extends Document {
  author: string;
  vehicle: string;
  city: string;
  rating: number;
  quote: string;
  verified: boolean;
}

const reviewSchema = new Schema<IReview>(
  {
    author: { type: String, required: true, trim: true },
    vehicle: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: true },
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

export const Review = mongoose.model<IReview>('Review', reviewSchema);
