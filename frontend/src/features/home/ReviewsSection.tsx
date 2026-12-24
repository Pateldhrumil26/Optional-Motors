import { GlobalCard } from '@/components/ui';
import type { Review } from '@/types';

interface ReviewsSectionProps {
  reviews: Review[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section className="section reviews-section" id="reviews">
      <div className="container">
        <div className="section-header section-header--center" data-reveal="">
          <span className="section-tag">Verified Buyers</span>
          <h2 className="section-title">
            What <strong>Enthusiasts Say</strong>
          </h2>
        </div>

        <div className="reviews-grid">
          {reviews.map((review, idx) => (
            <GlobalCard
              key={review.id}
              variant="info"
              padding="lg"
              className="review-card"
              data-reveal=""
              style={{
                ['--reveal-delay' as string]: `${idx * 80}ms`,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                  }}
                >
                  <div
                    className="review-stars"
                    style={{ marginBottom: 0 }}
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {'★'.repeat(review.rating)}
                  </div>
                  <span
                    style={{
                      fontSize: '0.64rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      backgroundColor: 'var(--text-primary)',
                      color: 'var(--bg-primary)',
                      padding: '0.18rem 0.5rem',
                      fontWeight: 500,
                    }}
                  >
                    Verified
                  </span>
                </div>
                <p className="review-quote">&ldquo;{review.quote}&rdquo;</p>
              </div>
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
