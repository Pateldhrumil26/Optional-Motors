import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { ContactMessage } from '@/modules/contact/contact.model';
import { ApiError } from '@/shared/utils/ApiError';

export const submitContact = async (payload: {
  name: string;
  email: string;
  message: string;
}) => {
  return ContactMessage.create({
    name: payload.name,
    email: payload.email.toLowerCase(),
    message: payload.message,
  });
};

export const listAdminContacts = async (search?: string) => {
  const filter: Record<string, unknown> = {};
  if (search?.trim()) {
    const regex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i',
    );
    filter.$or = [{ name: regex }, { email: regex }, { message: regex }];
  }

  const docs = await ContactMessage.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    message: d.message,
    createdAt: (d as { createdAt?: Date }).createdAt,
  }));
};

export const deleteAdminContact = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid contact ID');
  }
  const deleted = await ContactMessage.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Contact message not found');
  }
  return { deleted: true };
};
