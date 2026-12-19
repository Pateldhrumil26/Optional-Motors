import { useState, type FormEvent } from 'react';
import { GlobalButton, GlobalCard, GlobalInput } from '@/components/ui';
import { subscribeNewsletter } from '@/services/storefront.service';
import { validateNewsletterForm } from '@/validations';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const emailErr = validateNewsletterForm(email);
    if (emailErr) {
      setFeedback({ text: emailErr, type: 'error' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await subscribeNewsletter(email.trim());
      setFeedback({ text: res.message, type: 'success' });
      setEmail('');
    } catch (err) {
      setFeedback({
        text:
          err instanceof Error
            ? err.message
            : 'Unable to subscribe right now.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section newsletter-section">
      <div className="container">
        <GlobalCard
          variant="basic"
          padding="lg"
          radius="lg"
          className="newsletter-box"
        >
          <div>
            <span className="section-tag">Stay Ahead</span>
            <h2 className="section-title">
              Get New Drop Alerts &amp; Exclusive Deals
            </h2>
            <p className="newsletter-sub">
              Join 8,000+ car enthusiasts receiving new accessory launches and
              seasonal offers.
            </p>
          </div>
          <div>
            <form className="newsletter-form" onSubmit={handleSubmit}>
              <GlobalInput
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email for newsletter"
                containerClassName="!mb-0 flex-1"
              />
              <GlobalButton
                type="submit"
                variant="primary"
                loading={submitting}
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </GlobalButton>
            </form>
            {feedback && (
              <p
                className={`form-feedback ${feedback.type}`}
                role="status"
                aria-live="polite"
              >
                {feedback.text}
              </p>
            )}
          </div>
        </GlobalCard>
      </div>
    </section>
  );
}
