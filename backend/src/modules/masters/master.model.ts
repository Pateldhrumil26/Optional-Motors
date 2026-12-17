import mongoose, { Document, Schema } from 'mongoose';

export const MASTER_TYPES = [
  'categories',
  'catalogs',
  'vehicle-types',
  'shipping-charges',
] as const;

export type MasterType = (typeof MASTER_TYPES)[number];

export interface IMasterRecord extends Document {
  type: MasterType;
  title: string;
  code?: string;
  subtitle?: string;
  description?: string;
  image?: string;
  data: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const masterRecordSchema = new Schema<IMasterRecord>(
  {
    type: {
      type: String,
      enum: MASTER_TYPES,
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    code: { type: String, trim: true, index: true },
    subtitle: { type: String, trim: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true },
    data: { type: Schema.Types.Mixed, default: {} },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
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

masterRecordSchema.index({ type: 1, sortOrder: 1, createdAt: -1 });

export const MasterRecord =
  mongoose.models.MasterRecord ||
  mongoose.model<IMasterRecord>('MasterRecord', masterRecordSchema);
