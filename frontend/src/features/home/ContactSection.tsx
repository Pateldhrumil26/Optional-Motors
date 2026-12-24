import { Mail, MapPin, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalTextarea,
} from '@/components/ui';
import { submitContactMessage } from '@/services/storefront.service';
import { hasValidationErrors, validateContactForm } from '@/validations';

export function ContactSection() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateContactForm({ name, mobile, email, message });
    if (hasValidationErrors(errors)) {
      const firstErr =
        Object.values(errors).find(Boolean) ||
        'Please check your contact details.';
      setFeedback({ text: firstErr, type: 'error' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await submitContactMessage({
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setFeedback({ text: res.message, type: 'success' });
      setName('');
      setMobile('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setFeedback({
        text:
          err instanceof Error
            ? err.message
            : 'Unable to send message right now.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="container">
        <div className="contact-layout">
          <div className="contact-details" data-reveal="">
            <span className="section-tag">Showroom &amp; Project Desk</span>
            <h2 className="section-title">
              Connect With <strong>Saturn Light</strong>
            </h2>
            <p>
              Planning a living room, duplex foyer, hospitality project, or
              magnetic track layout? Share your requirements with our lighting
              specialists.
            </p>
            <div className="contact-cards">
              <GlobalCard variant="info" padding="md" className="contact-card">
                <span className="icon-badge" aria-hidden="true">
                  <MapPin size={17} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="contact-label">Showroom &amp; Studio</span>
                  <p>
                    VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road,
                    Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada,
                    Ahmedabad, Gujarat 382415
                  </p>
                </div>
              </GlobalCard>
              <GlobalCard variant="info" padding="md" className="contact-card">
                <span className="icon-badge" aria-hidden="true">
                  <Phone size={17} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="contact-label">Direct Concierge</span>
                  <p>+91 97261 52534 (Mon–Sat, 10:00 AM – 8:00 PM)</p>
                </div>
              </GlobalCard>
              <GlobalCard variant="info" padding="md" className="contact-card">
                <span className="icon-badge" aria-hidden="true">
                  <Mail size={17} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="contact-label">Studio Email</span>
                  <p>support@saturnlight.com</p>
                </div>
              </GlobalCard>
            </div>
          </div>

          <GlobalCard variant="basic" padding="lg" data-reveal="">
            <form className="contact-form" onSubmit={handleSubmit}>
              <GlobalInput
                id="contactName"
                label="Your Name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="form-row">
                <GlobalInput
                  id="contactMobile"
                  type="tel"
                  label="Mobile Number"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  required
                />
                <GlobalInput
                  id="contactEmail"
                  type="email"
                  label="Email Address"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <GlobalTextarea
                id="contactMessage"
                label="Project or Lighting Inquiry"
                rows={4}
                placeholder="Tell us about your room dimensions, chandelier drop, or order..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <GlobalButton
                type="submit"
                variant="primary"
                fullWidth
                loading={submitting}
              >
                {submitting ? 'Sending Inquiry...' : 'Send Message'}
              </GlobalButton>
              {feedback && (
                <p
                  className={`form-feedback ${feedback.type}`}
                  role="status"
                  aria-live="polite"
                >
                  {feedback.text}
                </p>
              )}
            </form>
          </GlobalCard>
        </div>
      </div>
    </section>
  );
}
