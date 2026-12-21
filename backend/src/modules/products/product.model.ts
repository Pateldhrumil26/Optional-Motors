import mongoose, { Document, Schema } from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Chandeliers',
  'Pendant Lights',
  'Wall Lights',
  'Table & Floor Lamps',
  'Architectural & Track',
  'Outdoor Lights',
] as const;

export const VEHICLE_TYPES = [
  'Living & Dining',
  'Bedroom & Lounge',
  'Hospitality & Hotel',
  'Commercial & Office',
  'Outdoor & Facade',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type VehicleType = string;

export interface IProduct extends Document {
  productId: string;
  sku?: string;
  name: string;
  price: number;
  mrp?: number;
  discountPercent?: number;
  category: string;
  brand?: string;
  vehicleType?: VehicleType;
  compatibleModels?: string;
  catalog?: string;
  attributes?: Record<string, string>;
  description: string;
  image: string;
  images: string[];
  featured: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isHotSelling?: boolean;
  bodyColor?: string;
  wattageOptions?: string[];
  cctOptions?: string[];
  specSheetUrl?: string;
  madeToOrder?: boolean;
  leadTimeText?: string;
  inStock: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    productId: { type: String, required: true, unique: true, trim: true },
    sku: { type: String, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, min: 0 },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    brand: { type: String, trim: true },
    vehicleType: {
      type: String,
      trim: true,
      default: 'Universal',
    },
    compatibleModels: { type: String, trim: true },
    catalog: { type: String, trim: true },
    attributes: { type: Schema.Types.Mixed, default: {} },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isHotSelling: { type: Boolean, default: false },
    bodyColor: { type: String, trim: true, default: '' },
    wattageOptions: { type: [String], default: [] },
    cctOptions: { type: [String], default: [] },
    specSheetUrl: { type: String, trim: true, default: '' },
    madeToOrder: { type: Boolean, default: false },
    leadTimeText: { type: String, trim: true, default: '' },
    inStock: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret.productId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

productSchema.pre('save', function (next) {
  const cleanedImages = (this.images || [])
    .map((img) => img.trim())
    .filter(Boolean)
    .slice(0, 3);
  if (cleanedImages.length > 0) {
    this.images = cleanedImages;
    this.image = cleanedImages[0];
  } else if (this.image) {
    this.images = [this.image];
  }

  if (this.mrp && this.mrp > this.price && this.mrp > 0) {
    this.discountPercent = Math.round(
      ((this.mrp - this.price) / this.mrp) * 100,
    );
  } else {
    this.discountPercent = 0;
  }

  if (!this.sku) {
    this.sku = String(this.productId).toUpperCase();
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', brand: 'text', sku: 'text' });

export const Product =
  mongoose.models.Product || mongoose.model<IProduct>('Product', productSchema);
