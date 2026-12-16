import httpStatus from 'http-status';
import mongoose from 'mongoose';
import {
  LegalPage,
  UserLegalAcceptance,
  type LegalPageStatus,
} from '@/modules/legal/legal.model';
import { ApiError } from '@/shared/utils/ApiError';

export function sanitizeLegalHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<(iframe|object|embed|form|input|button|meta|link)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|form|input|button|meta|link)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript:|vbscript:|data:text\/html)[\s\S]*?\2/gi, '$1="#"')
    .trim();
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listPublicLegalPages() {
  return LegalPage.find({ status: 'published', isActive: true })
    .select('title slug content status isActive version effectiveDate isMandatoryCheckout sortOrder created_at updated_at')
    .sort({ sortOrder: 1, created_at: 1 });
}

export async function getPublicCheckoutPolicies() {
  const mandatorySlugs = [
    'terms-and-conditions',
    'privacy-policy',
    'return-policy',
    'refund-policy',
  ];
  return LegalPage.find({
    status: 'published',
    isActive: true,
    $or: [{ isMandatoryCheckout: true }, { slug: { $in: mandatorySlugs } }],
  })
    .select('title slug version effectiveDate isMandatoryCheckout sortOrder')
    .sort({ sortOrder: 1, title: 1 });
}

export async function getPublicLegalPageBySlug(slug: string) {
  const page = await LegalPage.findOne({
    slug: slug.trim().toLowerCase(),
    status: 'published',
    isActive: true,
  });
  if (!page) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Legal policy page not found.');
  }
  return page;
}

export async function listAdminLegalPages(filters?: {
  search?: string;
  status?: string;
}) {
  const query: Record<string, unknown> = {};
  if (filters?.status && filters.status !== 'all') {
    if (filters.status === 'inactive') {
      query.isActive = false;
    } else if (filters.status === 'active') {
      query.isActive = true;
    } else if (filters.status === 'published' || filters.status === 'draft') {
      query.status = filters.status;
    }
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    query.$or = [
      { title: { $regex: q, $options: 'i' } },
      { slug: { $regex: q, $options: 'i' } },
    ];
  }
  return LegalPage.find(query).sort({ sortOrder: 1, title: 1 });
}

export async function createLegalPage(input: {
  title: string;
  slug?: string;
  content: string;
  status?: LegalPageStatus;
  isActive?: boolean;
  effectiveDate?: string;
  isMandatoryCheckout?: boolean;
  sortOrder?: number;
}) {
  const slug = input.slug ? toSlug(input.slug) : toSlug(input.title);
  if (!slug) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Valid slug is required.');
  }
  const existing = await LegalPage.exists({ slug });
  if (existing) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `A legal policy with slug "${slug}" already exists.`,
    );
  }

  const parsedDate = input.effectiveDate
    ? new Date(input.effectiveDate)
    : new Date();

  return LegalPage.create({
    title: input.title.trim(),
    slug,
    content: sanitizeLegalHtml(input.content),
    status: input.status || 'draft',
    isActive: input.isActive ?? true,
    version: 1,
    effectiveDate: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
    isMandatoryCheckout: Boolean(input.isMandatoryCheckout),
    sortOrder: input.sortOrder ?? 10,
  });
}

export async function updateLegalPage(
  id: string,
  input: {
    title?: string;
    slug?: string;
    content?: string;
    status?: LegalPageStatus;
    isActive?: boolean;
    effectiveDate?: string;
    isMandatoryCheckout?: boolean;
    sortOrder?: number;
    bumpVersion?: boolean;
  },
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid legal policy ID.');
  }
  const page = await LegalPage.findById(id);
  if (!page) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Legal policy not found.');
  }

  if (input.slug) {
    const nextSlug = toSlug(input.slug);
    const conflict = await LegalPage.exists({
      slug: nextSlug,
      _id: { $ne: page._id },
    });
    if (conflict) {
      throw new ApiError(
        httpStatus.CONFLICT,
        `Another legal policy already uses slug "${nextSlug}".`,
      );
    }
    page.slug = nextSlug;
  }

  if (input.title !== undefined) page.title = input.title.trim();

  let contentChanged = false;
  if (input.content !== undefined) {
    const cleanHtml = sanitizeLegalHtml(input.content);
    if (cleanHtml !== page.content) {
      contentChanged = true;
      page.content = cleanHtml;
    }
  }

  if (input.status !== undefined) page.status = input.status;
  if (input.isActive !== undefined) page.isActive = input.isActive;
  if (input.isMandatoryCheckout !== undefined) {
    page.isMandatoryCheckout = input.isMandatoryCheckout;
  }
  if (input.sortOrder !== undefined) page.sortOrder = input.sortOrder;
  if (input.effectiveDate !== undefined) {
    const parsed = new Date(input.effectiveDate);
    if (!Number.isNaN(parsed.getTime())) {
      page.effectiveDate = parsed;
    }
  }

  if (contentChanged && input.bumpVersion !== false) {
    page.version = (page.version || 1) + 1;
  }

  await page.save();
  return page;
}

export async function toggleLegalPageStatus(
  id: string,
  input: { status?: LegalPageStatus; isActive?: boolean },
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid legal policy ID.');
  }
  const page = await LegalPage.findById(id);
  if (!page) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Legal policy not found.');
  }
  if (input.status !== undefined) page.status = input.status;
  if (input.isActive !== undefined) page.isActive = input.isActive;
  await page.save();
  return page;
}

export async function deleteLegalPage(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid legal policy ID.');
  }
  const deleted = await LegalPage.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Legal policy not found.');
  }
  return deleted;
}

export async function listLegalAcceptances(page = 1, limit = 25) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    UserLegalAcceptance.find()
      .populate('userId', 'name email')
      .populate('orderId', 'orderNumber total createdAt')
      .sort({ acceptedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    UserLegalAcceptance.countDocuments(),
  ]);
  return {
    items: items.map((item) => ({
      id: String(item._id),
      user: item.userId,
      order: item.orderId,
      legalPageId: String(item.legalPageId),
      slug: item.slug,
      title: item.title,
      version: item.version,
      accepted: item.accepted,
      acceptedAt: item.acceptedAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function validateAndRecordCheckoutAcceptances(params: {
  userId?: string | null;
  orderId: mongoose.Types.ObjectId;
  acceptedLegalSlugs?: string[];
  acceptedLegalTerms?: boolean;
}) {
  const requiredPolicies = await getPublicCheckoutPolicies();
  if (requiredPolicies.length === 0) return [];

  if (!params.acceptedLegalTerms) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Please accept the Terms & Conditions, Privacy Policy, Return Policy, and Refund Policy before placing your order.',
    );
  }

  const submittedSet = new Set(
    (params.acceptedLegalSlugs || []).map((s) => s.trim().toLowerCase()),
  );
  if (submittedSet.size > 0) {
    const missing = requiredPolicies.filter((p) => !submittedSet.has(p.slug));
    if (missing.length > 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Mandatory policy acceptance missing for: ${missing.map((m) => m.title).join(', ')}`,
      );
    }
  }

  if (!params.userId || !mongoose.isValidObjectId(params.userId)) {
    return [];
  }

  const now = new Date();
  const docs = requiredPolicies.map((policy) => ({
    userId: new mongoose.Types.ObjectId(params.userId!),
    orderId: params.orderId,
    legalPageId: policy._id,
    slug: policy.slug,
    title: policy.title,
    version: policy.version,
    accepted: true,
    acceptedAt: now,
  }));

  return UserLegalAcceptance.insertMany(docs);
}
