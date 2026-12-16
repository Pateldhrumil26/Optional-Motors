import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalCheckbox,
  GlobalInput,
} from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface LoginFormProps {
  redirectTo?: string;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const loginCustomer = useAuthStore((s) => s.loginCustomer);
  const showToast = useStorefrontStore((s) => s.showToast);

  useEffect(() => {
    if (!initialized || !user) return;
    if (user.roleCode === 1 || user.role === 'admin') {
      void navigate({ to: '/admin/dashboard' });
    } else if (redirectTo && redirectTo.startsWith('/')) {
      void navigate({ to: redirectTo as '/' });
    } else {
      void navigate({ to: '/' });
    }
  }, [initialized, user, redirectTo, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (!password) {
      next.password = 'Password is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError(null);

    try {
      const auth = await loginCustomer({
        email: email.trim(),
        password,
        rememberMe,
      });
      showToast(`Welcome back, ${auth.user.name}!`);
      if (auth.user.roleCode === 1 || auth.user.role === 'admin') {
        await navigate({ to: '/admin/dashboard' });
      } else if (redirectTo && redirectTo.startsWith('/')) {
        await navigate({ to: redirectTo as '/' });
      } else {
        await navigate({ to: '/' });
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <h1>Sign In</h1>
            <p>Access your Optional Motors account, orders, or admin dashboard.</p>
          </div>

          {serverError && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger" title="Sign in failed">
                <p style={{ margin: 0 }}>{serverError}</p>
                {serverError.toLowerCase().includes('not verified') && (
                  <p style={{ margin: '0.4rem 0 0' }}>
                    <Link
                      to="/verify-otp"
                      style={{
                        color: 'inherit',
                        fontWeight: 600,
                        textDecoration: 'underline',
                      }}
                    >
                      Verify your email OTP now
                    </Link>
                  </p>
                )}
              </GlobalAlert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <GlobalInput
              id="loginEmail"
              type="email"
              label="Email Address"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            <GlobalInput
              id="loginPassword"
              type="password"
              label="Password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <div className="auth-row-between">
              <GlobalCheckbox
                id="rememberMe"
                label="Remember me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <Link
                to="/forgot-password"
                style={{ color: 'var(--accent)', fontSize: '0.88rem', fontWeight: 600 }}
              >
                Forgot Password?
              </Link>
            </div>

            <GlobalButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
            >
              Sign In
            </GlobalButton>
          </form>

          <div className="auth-footer-link">
            Don&apos;t have an account?{' '}
            <Link to="/register">Create Customer Account</Link>
          </div>
        </GlobalCard>
      </div>
    </div>
  );
}
