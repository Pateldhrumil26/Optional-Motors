import mongoose, { Document, Schema } from 'mongoose';

export type BannerPlacement = 'hero' | 'space-home' | 'space-hospitality' | 'space-commercial';

export interface IBanner extends Document {
  placement: BannerPlacement;
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaLink: string;
  category?: string;
  secondaryLabel?: string;
  secondaryLink?: string;
  sortOrder: number;
  isActive: boolean;
}

const bannerSchema = new Schema<IBanner>(
  {
    placement: {
      type: String,
      enum: ['hero', 'space-home', 'space-hospitality', 'space-commercial'],
      default: 'hero',
      index: true,
    },
    eyebrow: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    highlight: { type: String, trim: true, default: '' },
    subtitle: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    ctaLabel: { type: String, required: true, trim: true },
    ctaLink: { type: String, default: '/products', trim: true },
    category: { type: String, trim: true, default: 'All' },
    secondaryLabel: { type: String, trim: true, default: '' },
    secondaryLink: { type: String, trim: true, default: '/#products' },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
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

bannerSchema.index({ placement: 1, sortOrder: 1 });

export const Banner =
  mongoose.models.Banner || mongoose.model<IBanner>('Banner', bannerSchema);
