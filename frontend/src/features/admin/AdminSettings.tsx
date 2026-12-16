import { GlobalBadge, GlobalCard } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';

export function AdminSettings() {
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>Admin Settings</h1>
          <p>Store administration, security configuration, and payment status.</p>
        </div>
      </div>

      <div className="address-grid">
        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>Administrator Account</h3>
          <p>
            <strong>Name:</strong> {user?.name}
          </p>
          <p>
            <strong>Email:</strong> {user?.email}
          </p>
          <p style={{ marginTop: '0.5rem' }}>
            <GlobalBadge tone="accent">Role: {user?.role?.toUpperCase()}</GlobalBadge>
          </p>
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>Security &amp; Payments</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            JWT Access + Refresh token rotation enabled with HTTP-only cookies,
            bcrypt password hashing, and role-based route protection.
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Supported payment methods: <strong>COD</strong> and{' '}
            <strong>Razorpay (Backend HMAC-SHA256 verified)</strong>.
          </p>
        </GlobalCard>
      </div>
    </>
  );
}
