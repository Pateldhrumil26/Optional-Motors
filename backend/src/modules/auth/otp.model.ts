import mongoose, { Document, Schema, Types } from 'mongoose';

export type OtpPurpose = 'register' | 'forgot_password';

export interface PendingRegistrationData {
  name: string;
  phone: string;
  passwordHash: string;
}

export interface IOtp extends Document {
  userId?: Types.ObjectId | null;
  email: string;
  purpose: OtpPurpose;
  otpHash: string;
  pendingRegistration?: PendingRegistrationData;
  attempts: number;
  lastSentAt: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const otpSchema = new Schema<IOtp>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ['register', 'forgot_password'],
      required: true,
      index: true,
    },
    otpHash: { type: String, required: true, select: false },
    pendingRegistration: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
      passwordHash: { type: String, select: false },
    },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

otpSchema.index({ email: 1, purpose: 1 }, { unique: true });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Otp =
  mongoose.models.Otp || mongoose.model<IOtp>('Otp', otpSchema);
