import { Link, useNavigate } from '@tanstack/react-router';
import { Shield } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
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
    <div className="sl-auth-page sl-auth-page--full">
      <div className="sl-auth-card">
        <div className="sl-auth-brand">
          <img
            src="/images/saturn-logo-full.png"
            alt="Saturn Light"
            className="sl-logo-light-only"
            style={{ height: 84, width: 'auto', objectFit: 'contain' }}
          />
          <img
            src="/images/saturn-logo-full-dark.png"
            alt="Saturn Light"
            className="sl-logo-dark-only"
            style={{ height: 84, width: 'auto', objectFit: 'contain' }}
          />
        </div>

        <div className="sl-auth-heading">
          <span className="sl-auth-badge">
            <Shield size={13} /> SATURN LIGHT ERP
          </span>
          <h1>Admin Portal</h1>
          <p>Authorized administrators only. Sign in to manage Saturn Light.</p>
        </div>

        {error && (
          <div style={{ marginBottom: '1rem' }}>
            <GlobalAlert tone="danger" title="Authentication Failed">
              {error}
            </GlobalAlert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="sl-auth-form" noValidate>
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
              Sign In to Admin Panel
            </GlobalButton>
          </form>

          <div className="sl-auth-divider">Storefront</div>

          <div className="sl-auth-footer">
            <Link to="/">Return to Customer Website</Link>
          </div>
      </div>
    </div>
  );
}
