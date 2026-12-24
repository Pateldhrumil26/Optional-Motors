import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Mail } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BrandLogo,
  GlobalAlert,
  GlobalButton,
  GlobalCheckbox,
  GlobalInput,
} from '@/components/ui';
import { sendDirectEmailOtpApi } from '@/services/auth.service';
import { subscribeNewsletter } from '@/services/storefront.service';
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
  const verifyDirectEmailOtp = useAuthStore((s) => s.verifyDirectEmailOtp);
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

  const [authMode, setAuthMode] = useState<'otp' | 'password'>(() =>
    redirectTo?.startsWith('/admin') ? 'password' : 'otp',
  );
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [subscribeOffers, setSubscribeOffers] = useState(true);

  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleSendEmailOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrors({ email: 'Please enter a valid Gmail or email address' });
      return;
    }

    setErrors({});
    setServerError(null);
    setSubmitting(true);
    try {
      const res = await sendDirectEmailOtpApi({ email: cleanEmail });
      setIsNewUser(res.isNewUser);
      setMaskedEmail(res.maskedEmail);
      setCooldown(res.resendCooldownSeconds || 30);
      setDevOtpHint(res.devOtp || null);
      setOtpStep('code');
      if (subscribeOffers) {
        void subscribeNewsletter(cleanEmail).catch(() => {});
      }
      showToast(`6-digit OTP sent to ${res.maskedEmail}`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not send OTP to email.';
      setServerError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmailOtp = async (e: FormEvent) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setServerError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setSubmitting(true);
    setServerError(null);
    try {
      const auth = await verifyDirectEmailOtp({
        email: email.trim(),
        otp: cleanOtp,
        ...(isNewUser && name.trim().length >= 2 ? { name: name.trim() } : {}),
      });
      showToast(
        isNewUser
          ? `Welcome to Saturn Light, ${auth.user.name}!`
          : `Welcome back, ${auth.user.name}!`,
      );
      if (auth.user.roleCode === 1 || auth.user.role === 'admin') {
        await navigate({ to: '/admin/dashboard' });
      } else if (redirectTo && redirectTo.startsWith('/')) {
        await navigate({ to: redirectTo as '/' });
      } else {
        await navigate({ to: '/' });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Invalid or expired OTP code.';
      setServerError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const validatePasswordForm = () => {
    const next = validateLoginForm({ email, password });
    setErrors(next);
    return !hasValidationErrors(next);
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;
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
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.';
      setServerError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sl-auth-page">
      <div className="sl-auth-card">
        <div className="sl-auth-brand">
          <Link to="/" aria-label="Saturn Light Home">
            <BrandLogo size="sm" variant="stacked" />
          </Link>
        </div>

        <div className="sl-auth-heading">
          <h1>Sign in</h1>
          <p>
            {authMode === 'otp'
              ? otpStep === 'email'
                ? 'Sign in or create an account with your Gmail / Email'
                : `Enter the 6-digit code sent to ${maskedEmail || email}`
              : 'Enter your email and password to access your account'}
          </p>
        </div>

        {serverError && (
          <div style={{ marginBottom: '1rem' }}>
            <GlobalAlert tone="danger" title="Authentication notice">
              <p style={{ margin: 0 }}>{serverError}</p>
            </GlobalAlert>
          </div>
        )}

        {authMode === 'otp' ? (
          otpStep === 'email' ? (
            <form
              onSubmit={(e) => void handleSendEmailOtp(e)}
              className="sl-auth-form"
              noValidate
            >
              <GlobalInput
                id="otpEmail"
                type="email"
                label="Email / Gmail"
                required
                placeholder="you@gmail.com"
                autoComplete="email"
                leftIcon={<Mail size={16} strokeWidth={1.6} />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />

              <GlobalCheckbox
                id="subscribeOffers"
                label="Email me with news and offers"
                checked={subscribeOffers}
                onChange={(e) => setSubscribeOffers(e.target.checked)}
              />

              <GlobalButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                rightIcon={<ArrowRight size={16} />}
              >
                Continue with Email OTP
              </GlobalButton>

              <p
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                  margin: '0.25rem 0 0',
                }}
              >
                By continuing, you agree to our{' '}
                <Link
                  to="/legal/$slug"
                  params={{ slug: 'terms-and-conditions' }}
                  className="sl-auth-link"
                >
                  Terms of Service
                </Link>
                .
              </p>
            </form>
          ) : (
            <form
              onSubmit={(e) => void handleVerifyEmailOtp(e)}
              className="sl-auth-form"
              noValidate
            >
              {devOtpHint && (
                <GlobalAlert tone="info" title="Dev OTP Preview">
                  <p style={{ margin: 0 }}>
                    Your 6-digit OTP code is <strong>{devOtpHint}</strong>
                  </p>
                </GlobalAlert>
              )}

              {isNewUser && (
                <GlobalInput
                  id="otpName"
                  type="text"
                  label="Your Name (optional)"
                  placeholder="e.g., Aarav Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              )}

              <GlobalInput
                id="otpCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                label="6-Digit Email OTP"
                required
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
              />

              <GlobalButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                {isNewUser ? 'Verify & Create Account' : 'Verify & Sign In'}
              </GlobalButton>

              <div className="sl-auth-meta-row" style={{ marginTop: '0.35rem' }}>
                <button
                  type="button"
                  className="sl-auth-link"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  onClick={() => {
                    setOtpStep('email');
                    setOtp('');
                    setServerError(null);
                  }}
                >
                  &larr; Change email
                </button>
                <button
                  type="button"
                  className="sl-auth-link"
                  disabled={cooldown > 0 || submitting}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: cooldown > 0 ? 'default' : 'pointer' }}
                  onClick={() => void handleSendEmailOtp()}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )
        ) : (
          <form
            onSubmit={(e) => void handlePasswordSubmit(e)}
            className="sl-auth-form"
            noValidate
          >
            <GlobalInput
              id="loginEmail"
              type="email"
              label="Email Address"
              required
              placeholder="you@example.com"
              autoComplete="email"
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <div className="sl-auth-meta-row">
              <GlobalCheckbox
                id="rememberMe"
                label="Remember me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <Link to="/forgot-password" className="sl-auth-link">
                Forgot your password?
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
        )}

        <div className="sl-auth-divider">or</div>

        <div className="sl-auth-footer">
          <button
            type="button"
            className="sl-auth-link"
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 600 }}
            onClick={() => {
              setAuthMode((m) => (m === 'otp' ? 'password' : 'otp'));
              setServerError(null);
            }}
          >
            {authMode === 'otp'
              ? 'Sign in with Password'
              : 'Sign in / Register with Gmail OTP'}
          </button>
          {' · '}
          <Link to="/track-order">Track Order</Link>
        </div>
      </div>
    </div>
  );
}
