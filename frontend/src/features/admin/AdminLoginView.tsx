import { Link, useNavigate } from '@tanstack/react-router';
import { Shield } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalCheckbox,
  GlobalInput,
  Spinner,
} from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function AdminLoginView() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const loginAdmin = useAuthStore((s) => s.loginAdmin);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialized && user?.role === 'admin') {
      void navigate({ to: '/admin/dashboard' });
    }
  }, [initialized, user, navigate]);

  if (!initialized || user?.role === 'admin') {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Spinner size={34} />
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Admin email and password are required');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await loginAdmin({
        email: email.trim(),
        password,
        rememberMe,
      });
      showToast('Admin session authenticated');
      await navigate({ to: '/admin/dashboard' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid admin credentials or insufficient privileges',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page" style={{ minHeight: '100vh' }}>
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <img
                src="/images/saturn-logo-full.png"
                alt="Saturn Light"
                className="sl-logo-light-only"
                style={{ height: 74, width: 'auto', objectFit: 'contain' }}
              />
              <img
                src="/images/saturn-logo-full-dark.png"
                alt="Saturn Light"
                className="sl-logo-dark-only"
                style={{ height: 74, width: 'auto', objectFit: 'contain' }}
              />
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                color: 'var(--brand-teal)',
                marginBottom: '0.4rem',
              }}
            >
              <Shield size={16} />
              <span
                style={{
                  fontWeight: 600,
                  fontSize: '0.74rem',
                  letterSpacing: '0.14em',
                }}
              >
                SATURN LIGHT ERP
              </span>
            </div>
            <h1>Admin Portal Sign In</h1>
            <p>
              Authorized administrators only. Sign in to access the ERP
              dashboard.
            </p>
          </div>

          {error && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger" title="Authentication Failed">
                {error}
              </GlobalAlert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <GlobalInput
              id="adminEmail"
              type="email"
              label="Admin Email"
              required
              placeholder="admin@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <GlobalInput
              id="adminPassword"
              type="password"
              label="Password"
              required
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <GlobalCheckbox
              id="adminRemember"
              label="Keep admin session signed in"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <GlobalButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
            >
              Sign In to ERP Admin Panel
            </GlobalButton>
          </form>

          <div className="auth-footer-link">
            <Link to="/">Return to Customer Website</Link>
          </div>
        </GlobalCard>
      </div>
    </div>
  );
}
