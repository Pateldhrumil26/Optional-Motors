import { useState, type FormEvent } from 'react';
import { GlobalButton, GlobalInput } from '@/components/ui';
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
    <section className="newsletter-section">
      <div className="container">
        <div className="newsletter-box" data-reveal="">
          <div>
            <span className="section-tag">Atelier Invitations</span>
            <h2 className="section-title">
              Receive New Luminaire Releases &amp; <strong>Trade Privileges</strong>
            </h2>
            <p className="newsletter-sub">
              Join architects, interior designers, and homeowners receiving
              early access to new chandelier editions and seasonal lookbooks.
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
                className="prestige-btn-white"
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
        </div>
      </div>
    </section>
  );
}
