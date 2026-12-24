import { Review } from '@/modules/reviews/review.model';

export const listReviews = async (productId?: string) => {
  const filter: Record<string, unknown> = { status: { $ne: 'hidden' } };
  if (productId) {
    filter.$or = [{ productId }, { productId: '' }, { productId: { $exists: false } }];
  }
  return Review.find(filter).sort({ createdAt: -1 }).limit(productId ? 12 : 20);
};
