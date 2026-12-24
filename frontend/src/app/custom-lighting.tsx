import { createRoute } from '@tanstack/react-router';
import { Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { rootRoute } from '@/app/__root';
import {
  GlobalAlert,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalSelect,
  GlobalTextarea,
} from '@/components/ui';
import { submitCustomRequestApi } from '@/services/cms.service';

const PROJECT_TYPES = [
  { value: 'Residential / Villa', label: 'Residential / Villa' },
  { value: 'Double-Height Chandelier', label: 'Double-Height Chandelier' },
  { value: 'Hospitality / Hotel', label: 'Hospitality / Hotel' },
  { value: 'Restaurant / Cafe', label: 'Restaurant / Cafe' },
  { value: 'Office / Commercial', label: 'Office / Commercial' },
  { value: 'Retail / Showroom', label: 'Retail / Showroom' },
];

function CustomLightingPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0].value);
  const [dimensions, setDimensions] = useState('');
  const [preferredFinish, setPreferredFinish] = useState('');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'success' | 'danger' } | null>(
    null,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await submitCustomRequestApi({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        projectType,
        dimensions: dimensions.trim(),
        preferredFinish: preferredFinish.trim(),
        budget: budget.trim(),
        message: message.trim(),
      });
      setFeedback({
        text: 'Thank you! Your custom lighting brief has been received. Our studio team will reach out within 24 hours.',
        tone: 'success',
      });
      setName('');
      setPhone('');
      setEmail('');
      setDimensions('');
      setPreferredFinish('');
      setBudget('');
      setMessage('');
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Unable to submit request.',
        tone: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 880 }}>
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Custom Lighting' }]}
        />

        <div
          className="section-header section-header--center"
          style={{ marginTop: '1.25rem' }}
        >
          <span className="section-tag">Bespoke Atelier Service</span>
          <h1 className="section-title">
            Custom <strong>Lighting Request</strong>
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 620, fontSize: '0.92rem' }}>
            Tailored chandeliers, double-height staircase drops, custom metal
            finishes, and project lighting schedules engineered for architects
            and luxury spaces.
          </p>
        </div>

        <GlobalCard variant="basic" padding="lg">
          {feedback && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone={feedback.tone}>{feedback.text}</GlobalAlert>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="sl-auth-form">
            <div className="form-row">
              <GlobalInput
                label="Full Name"
                required
                placeholder="Your name or studio name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <GlobalInput
                type="tel"
                label="Mobile Number"
                required
                maxLength={10}
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
              />
            </div>

            <div className="form-row">
              <GlobalInput
                type="email"
                label="Email Address"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <GlobalSelect
                label="Project Type"
                value={projectType}
                options={PROJECT_TYPES}
                onChange={(e) => setProjectType(e.target.value)}
              />
            </div>

            <div className="form-row form-row-3">
              <GlobalInput
                label="Space / Ceiling Dimensions"
                placeholder="e.g., 14×18 ft, 20 ft drop"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
              />
              <GlobalInput
                label="Preferred Finish"
                placeholder="e.g., Brushed Brass / Black"
                value={preferredFinish}
                onChange={(e) => setPreferredFinish(e.target.value)}
              />
              <GlobalInput
                label="Estimated Budget"
                placeholder="e.g., ₹50,000 – ₹1,50,000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>

            <GlobalTextarea
              label="Lighting Brief & Requirements"
              required
              rows={4}
              placeholder="Describe the luminaire style, Kelvin preference (2700K/3000K/3CCT), quantity, or timeline..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <GlobalButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              leftIcon={<Sparkles size={16} />}
            >
              Submit Custom Lighting Brief
            </GlobalButton>
          </form>
        </GlobalCard>
      </div>
    </section>
  );
}

export const customLightingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/custom-lighting',
  component: CustomLightingPage,
});
