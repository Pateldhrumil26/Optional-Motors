import httpStatus from 'http-status';
import { Order } from '@/modules/orders/order.model';
import { Address } from '@/modules/users/address.model';
import { User } from '@/modules/users/user.model';
import { ApiError } from '@/shared/utils/ApiError';

export const getMyProfile = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  return user.toJSON();
};

export const updateMyProfile = async (
  userId: string,
  payload: { name: string; phone: string },
) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        name: payload.name.trim(),
        phone: payload.phone.trim(),
      },
    },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  return user.toJSON();
};

export const getMyOrders = async (
  userId: string,
  page = 1,
  limit = 20,
) => {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [orders, total] = await Promise.all([
    Order.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit),
    Order.countDocuments({ userId }),
  ]);

  return {
    items: orders.map((o) => o.toJSON()),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

export const listMyAddresses = async (userId: string) => {
  const addresses = await Address.find({ userId }).sort({
    isDefault: -1,
    createdAt: -1,
  });
  return addresses.map((a) => a.toJSON());
};

export const createMyAddress = async (
  userId: string,
  payload: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
    isDefault?: boolean;
  },
) => {
  const existingCount = await Address.countDocuments({ userId });
  const shouldBeDefault = payload.isDefault || existingCount === 0;

  if (shouldBeDefault) {
    await Address.updateMany({ userId }, { $set: { isDefault: false } });
  }

  const address = await Address.create({
    ...payload,
    userId,
    country: payload.country || 'India',
    isDefault: shouldBeDefault,
  });

  return address.toJSON();
};

export const updateMyAddress = async (
  userId: string,
  addressId: string,
  payload: Partial<{
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  }>,
) => {
  const address = await Address.findOne({ _id: addressId, userId });
  if (!address) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Address not found');
  }

  if (payload.isDefault) {
    await Address.updateMany(
      { userId, _id: { $ne: addressId } },
      { $set: { isDefault: false } },
    );
  }

  Object.assign(address, payload);
  await address.save();
  return address.toJSON();
};

export const deleteMyAddress = async (userId: string, addressId: string) => {
  const deleted = await Address.findOneAndDelete({ _id: addressId, userId });
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Address not found');
  }

  if (deleted.isDefault) {
    const fallback = await Address.findOne({ userId }).sort({ createdAt: -1 });
    if (fallback) {
      fallback.isDefault = true;
      await fallback.save();
    }
  }

  return { deleted: true };
};
