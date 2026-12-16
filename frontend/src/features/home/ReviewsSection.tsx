import { GlobalCard } from '@/components/ui';
import type { Review } from '@/types';

interface ReviewsSectionProps {
  reviews: Review[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section className="section reviews-section" id="reviews">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-tag">Verified Drivers</span>
            <h2 className="section-title">What Enthusiasts Say</h2>
          </div>
        </div>

        <div className="reviews-grid">
          {reviews.map((review) => (
            <GlobalCard
              key={review.id}
              variant="info"
              padding="lg"
              radius="lg"
              className="review-card"
            >
              <div
                className="review-stars"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {'★'.repeat(review.rating)}
              </div>
              <p className="review-quote">&ldquo;{review.quote}&rdquo;</p>
              <div className="review-author">
                <strong>{review.author}</strong>
                <span>
                  {review.vehicle} &bull; {review.city}
                </span>
              </div>
            </GlobalCard>
          ))}
        </div>
      </div>
    </section>
  );
}
