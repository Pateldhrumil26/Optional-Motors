import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BrandLogo,
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalCheckbox,
  GlobalInput,
} from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import {
  hasValidationErrors,
  validateLoginForm,
  type LoginFormErrors,
} from '@/validations';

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = () => {
    const next = validateLoginForm({ email, password });
    setErrors(next);
    return !hasValidationErrors(next);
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
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
      setServerError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.85rem' }}>
              <BrandLogo size="sm" variant="stacked" />
            </div>
            <h1>Sign In</h1>
            <p>Access your Saturn Light account, orders, or studio admin dashboard.</p>
          </div>

          {serverError && serverError.toLowerCase().includes('not verified') && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger" title="Sign in failed">
                <p style={{ margin: 0 }}>{serverError}</p>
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
            <Link
              to="/register"
              search={redirectTo ? { redirect: redirectTo } : {}}
            >
              Create Customer Account
            </Link>
          </div>
        </GlobalCard>
      </div>
    </div>
  );
}
