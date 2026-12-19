import { Mail, MapPin, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { GlobalButton, GlobalCard, GlobalInput, GlobalTextarea } from '@/components/ui';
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
      const firstErr = Object.values(errors).find(Boolean) || 'Please check your contact details.';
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
          <div className="contact-details">
            <span className="section-tag">Get In Touch</span>
            <h2 className="section-title">Contact Optional Motors</h2>
            <p>
              Need help choosing compatible accessories or tracking an order?
              Reach out to our team.
            </p>
            <div className="contact-cards">
              <GlobalCard variant="info" padding="sm" className="contact-card">
                <span className="icon-badge" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <div>
                  <span className="contact-label">Showroom &amp; Warehouse</span>
                  <p>
                    Plot 42, Auto Hub Industrial Area, Ahmedabad, Gujarat 380015
                  </p>
                </div>
              </GlobalCard>
              <GlobalCard variant="info" padding="sm" className="contact-card">
                <span className="icon-badge" aria-hidden="true">
                  <Phone size={18} />
                </span>
                <div>
                  <span className="contact-label">Phone &amp; Support</span>
                  <p>+91 98765 43210 (Mon–Sat, 9:30 AM – 7:00 PM)</p>
                </div>
              </GlobalCard>
              <GlobalCard variant="info" padding="sm" className="contact-card">
                <span className="icon-badge" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div>
                  <span className="contact-label">Email</span>
                  <p>support@optionalmotors.com</p>
                </div>
              </GlobalCard>
            </div>
          </div>

          <GlobalCard variant="basic" padding="lg" radius="lg">
            <form className="contact-form" onSubmit={handleSubmit}>
              <GlobalInput
                id="contactName"
                label="Your Name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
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
              <GlobalTextarea
                id="contactMessage"
                label="Message"
                rows={4}
                placeholder="How can we help your build?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <GlobalButton
                type="submit"
                variant="primary"
                loading={submitting}
              >
                {submitting ? 'Sending...' : 'Send Message'}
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
