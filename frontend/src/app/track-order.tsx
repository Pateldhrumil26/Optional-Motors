import { createRoute } from '@tanstack/react-router';
import { Package, Truck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { rootRoute } from '@/app/__root';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalInput,
} from '@/components/ui';
import {
  trackOrderPublicApi,
  type TrackOrderResponse,
} from '@/services/cms.service';
import { formatCurrency } from '@/utils/format';

function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackOrderResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await trackOrderPublicApi(orderNumber.trim(), contact.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to track order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Track Your Order' }]}
        />

        <div
          className="section-header section-header--center"
          style={{ marginTop: '1.25rem' }}
        >
          <span className="section-tag">Live Dispatch Status</span>
          <h1 className="section-title">
            Track Your <strong>Order</strong>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Enter your Order Number along with your registered email or 10-digit
            mobile number.
          </p>
        </div>

        <GlobalCard variant="basic" padding="lg">
          <form onSubmit={(e) => void handleSubmit(e)} className="sl-auth-form">
            <div className="form-row">
              <GlobalInput
                label="Order Number"
                required
                placeholder="e.g., OM-2026-1001"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
              />
              <GlobalInput
                label="Email or Mobile Number"
                required
                placeholder="you@example.com or 9876543210"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>
            <GlobalButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              leftIcon={<Truck size={16} />}
            >
              Track Shipment
            </GlobalButton>
          </form>

          {error && (
            <div style={{ marginTop: '1rem' }}>
              <GlobalAlert tone="danger">{error}</GlobalAlert>
            </div>
          )}

          {result && (
            <div
              style={{
                marginTop: '1.5rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Package size={18} style={{ color: 'var(--brand-blue)' }} />
                  <strong style={{ fontSize: '1rem' }}>{result.orderNumber}</strong>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <GlobalBadge tone="accent">{result.orderStatus}</GlobalBadge>
                  <GlobalBadge tone={result.paymentStatus === 'Paid' ? 'success' : 'warning'}>
                    {result.paymentMethod} • {result.paymentStatus}
                  </GlobalBadge>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.75rem',
                  padding: '0.85rem',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.84rem',
                }}
              >
                <div>
                  <span className="sl-spec-label">Total</span>
                  <strong>{formatCurrency(result.total)}</strong>
                </div>
                <div>
                  <span className="sl-spec-label">Destination</span>
                  <strong>
                    {[result.city, result.state].filter(Boolean).join(', ') || '—'}
                  </strong>
                </div>
                {result.shippingDetails?.courierName && (
                  <div>
                    <span className="sl-spec-label">Courier</span>
                    <strong>{result.shippingDetails.courierName}</strong>
                  </div>
                )}
                {result.shippingDetails?.awbCode && (
                  <div>
                    <span className="sl-spec-label">AWB Code</span>
                    <strong>{result.shippingDetails.awbCode}</strong>
                  </div>
                )}
              </div>

              {result.statusHistory.length > 0 && (
                <div className="order-timeline">
                  {result.statusHistory.map((step, idx) => (
                    <div className="order-timeline-item" key={idx}>
                      <strong>{step.status}</strong>
                      {step.note && (
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {step.note}
                        </p>
                      )}
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {new Date(step.updatedAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </GlobalCard>
      </div>
    </section>
  );
}

export const trackOrderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/track-order',
  component: TrackOrderPage,
});
