import { Review } from '@/modules/reviews/review.model';

export const listReviews = async () => {
  return Review.find({ verified: true }).sort({ createdAt: 1 });
};
