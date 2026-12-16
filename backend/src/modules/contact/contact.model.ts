import mongoose, { Document, Schema } from 'mongoose';

export interface IContactMessage extends Document {
  name: string;
  mobile: string;
  email: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
}

const contactSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, trim: true, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['new', 'replied', 'closed'],
      default: 'new',
    },
  },
  { timestamps: true },
);

export const ContactMessage = mongoose.model<IContactMessage>(
  'ContactMessage',
  contactSchema,
);
