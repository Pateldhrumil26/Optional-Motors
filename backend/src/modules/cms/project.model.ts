import mongoose, { Document, Schema } from 'mongoose';

export type ProjectSector = 'Hospitality' | 'Commercial' | 'Residential';

export interface IProject extends Document {
  title: string;
  slug: string;
  sector: ProjectSector;
  location: string;
  client?: string;
  description: string;
  image: string;
  featured: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    sector: {
      type: String,
      enum: ['Hospitality', 'Commercial', 'Residential'],
      default: 'Residential',
      index: true,
    },
    location: { type: String, required: true, trim: true },
    client: { type: String, trim: true, default: '' },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    featured: { type: Boolean, default: false },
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

projectSchema.index({ sector: 1, sortOrder: 1 });

export const Project =
  mongoose.models.Project || mongoose.model<IProject>('Project', projectSchema);
