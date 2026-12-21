import mongoose, { Document, Schema } from 'mongoose';

export type CustomRequestStatus = 'New' | 'In Review' | 'Quoted' | 'Completed';

export interface ICustomRequest extends Document {
  name: string;
  phone: string;
  email: string;
  projectType: string;
  spaceName?: string;
  dimensions?: string;
  preferredFinish?: string;
  budget?: string;
  message: string;
  status: CustomRequestStatus;
  adminNote?: string;
}

const customRequestSchema = new Schema<ICustomRequest>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    projectType: { type: String, required: true, trim: true },
    spaceName: { type: String, trim: true, default: '' },
    dimensions: { type: String, trim: true, default: '' },
    preferredFinish: { type: String, trim: true, default: '' },
    budget: { type: String, trim: true, default: '' },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['New', 'In Review', 'Quoted', 'Completed'],
      default: 'New',
      index: true,
    },
    adminNote: { type: String, trim: true, default: '' },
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

export const CustomRequest =
  mongoose.models.CustomRequest ||
  mongoose.model<ICustomRequest>('CustomRequest', customRequestSchema);
