import httpStatus from 'http-status';
import mongoose from 'mongoose';
import {
  MASTER_TYPES,
  MasterRecord,
  type MasterType,
} from '@/modules/masters/master.model';
import { ApiError } from '@/shared/utils/ApiError';

export const assertValidMasterType = (rawType: string): MasterType => {
  if (!MASTER_TYPES.includes(rawType as MasterType)) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Invalid master type: ${rawType}`);
  }
  return rawType as MasterType;
};

export const listAdminMasters = async (
  type: MasterType,
  params: { q?: string; status?: string },
) => {
  const filter: Record<string, unknown> = { type };
  if (params.status === 'active') filter.isActive = true;
  if (params.status === 'inactive') filter.isActive = false;
  if (params.q && params.q.trim()) {
    const regex = new RegExp(params.q.trim(), 'i');
    filter.$or = [
      { title: regex },
      { code: regex },
      { subtitle: regex },
      { description: regex },
      { 'data.productsName': regex },
      { 'data.brand': regex },
      { 'data.category': regex },
      { 'data.vehicleType': regex },
      { 'data.compatibleModels': regex },
    ];
  }
  const items = await MasterRecord.find(filter).sort({
    sortOrder: 1,
    createdAt: -1,
  });
  return items.map((item) => item.toJSON());
};

export const createMasterRecord = async (
  type: MasterType,
  payload: {
    title: string;
    code?: string;
    subtitle?: string;
    description?: string;
    image?: string;
    data?: Record<string, unknown>;
    isActive?: boolean;
    sortOrder?: number;
  },
) => {
  const created = await MasterRecord.create({
    type,
    title: payload.title.trim(),
    code: payload.code?.trim(),
    subtitle: payload.subtitle?.trim(),
    description: payload.description?.trim(),
    image: payload.image?.trim(),
    data: payload.data || {},
    isActive: payload.isActive ?? true,
    sortOrder: payload.sortOrder ?? 0,
  });
  return created.toJSON();
};

export const updateMasterRecord = async (
  type: MasterType,
  id: string,
  payload: Partial<{
    title: string;
    code: string;
    subtitle: string;
    description: string;
    image: string;
    data: Record<string, unknown>;
    isActive: boolean;
    sortOrder: number;
  }>,
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid master record ID');
  }
  const existing = await MasterRecord.findOne({ _id: id, type });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Master record not found');
  }

  if (payload.title !== undefined) existing.title = payload.title.trim();
  if (payload.code !== undefined) existing.code = payload.code.trim();
  if (payload.subtitle !== undefined) existing.subtitle = payload.subtitle.trim();
  if (payload.description !== undefined) {
    existing.description = payload.description.trim();
  }
  if (payload.image !== undefined) existing.image = payload.image.trim();
  if (payload.data !== undefined) {
    existing.data = {
      ...(existing.data || {}),
      ...payload.data,
    };
    existing.markModified('data');
  }
  if (payload.isActive !== undefined) existing.isActive = payload.isActive;
  if (payload.sortOrder !== undefined) existing.sortOrder = payload.sortOrder;

  await existing.save();
  return existing.toJSON();
};

export const deleteMasterRecord = async (type: MasterType, id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid master record ID');
  }
  const deleted = await MasterRecord.findOneAndDelete({ _id: id, type });
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Master record not found');
  }
  return { deleted: true };
};

export const getPublicSiteMasters = async () => {
  const allActive = await MasterRecord.find({
    type: { $in: MASTER_TYPES },
    isActive: true,
  }).sort({
    sortOrder: 1,
    createdAt: -1,
  });

  const grouped: Record<MasterType, ReturnType<(typeof allActive)[number]['toJSON']>[]> = {
    categories: [],
    catalogs: [],
    'vehicle-types': [],
    'shipping-charges': [],
  };

  for (const doc of allActive) {
    const t = doc.type as MasterType;
    if (t in grouped) {
      grouped[t].push(doc.toJSON());
    }
  }

  return grouped;
};
