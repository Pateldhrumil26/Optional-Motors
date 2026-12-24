import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BrandLogo,
  GlobalAlert,
  GlobalButton,
  GlobalCheckbox,
  GlobalInput,
} from '@/components/ui';
import { OtpVerificationBox } from '@/features/auth/OtpVerificationBox';
import { resendOtpApi, type RegisterOtpChallenge } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import {
  hasValidationErrors,
  validateRegisterForm,
  type RegisterFormErrors,
} from '@/validations';

interface RegisterFormProps {
  redirectTo?: string;
}

export function RegisterForm({ redirectTo }: RegisterFormProps = {}) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const registerCustomer = useAuthStore((s) => s.registerCustomer);
  const verifyRegistrationOtp = useAuthStore((s) => s.verifyRegistrationOtp);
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
      void navigate({ to: '/account/profile' });
    }
  }, [initialized, user, redirectTo, navigate]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [otpChallenge, setOtpChallenge] = useState<RegisterOtpChallenge | null>(
    null,
  );
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccess, setOtpSuccess] = useState<string | null>(null);

  const validate = () => {
    const next = validateRegisterForm({
      name,
      email,
      phone,
      password,
      confirmPassword,
      acceptTerms,
    });
    setErrors(next);
    return !hasValidationErrors(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError(null);

    try {
      const challenge = await registerCustomer({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
        acceptTerms,
      });
      setOtpChallenge(challenge);
      showToast('6-digit OTP sent to your email!');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Registration failed. Please check your details.';
      setServerError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!otpChallenge) return;
    setVerifying(true);
    setOtpError(null);
    setOtpSuccess(null);

    try {
      await verifyRegistrationOtp({
        email: otpChallenge.email,
        otp,
      });
      setOtpSuccess('Email verified! Activating your account...');
      showToast('Account verified! Welcome to Saturn Light.');
      if (redirectTo && redirectTo.startsWith('/')) {
        await navigate({ to: redirectTo as '/' });
      } else {
        await navigate({ to: '/' });
      }
    } catch (err) {
      setOtpError(
        err instanceof Error ? err.message : 'Invalid or expired OTP',
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpChallenge) return;
    setResending(true);
    setOtpError(null);
    setOtpSuccess(null);
    try {
      const meta = await resendOtpApi({
        email: otpChallenge.email,
        purpose: 'register',
      });
      setOtpSuccess('A fresh 6-digit OTP has been sent to your email.');
      return meta;
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="sl-auth-page">
      <div className="sl-auth-card sl-auth-card--wide">
        <div className="sl-auth-brand">
          <Link to="/" aria-label="Saturn Light Home">
            <BrandLogo size="sm" variant="stacked" />
          </Link>
        </div>

        <div className="sl-auth-heading">
          <h1>{otpChallenge ? 'Verify Your Email' : 'Create Account'}</h1>
          <p>
            {otpChallenge
              ? 'Enter the 6-digit verification code sent to your email.'
              : 'Please fill in the information below to create your Saturn Light account'}
          </p>
        </div>

        {otpChallenge ? (
          <>
            {otpChallenge.devOtp && (
              <div style={{ marginBottom: '1rem' }}>
                <GlobalAlert tone="info" title="Development OTP Fallback">
                  SMTP email delivery failed, so use this development OTP:{' '}
                  <strong>{otpChallenge.devOtp}</strong>
                </GlobalAlert>
              </div>
            )}
            <OtpVerificationBox
              maskedEmail={otpChallenge.maskedEmail}
              initialExpiresInSeconds={otpChallenge.expiresInSeconds}
              initialResendCooldownSeconds={otpChallenge.resendCooldownSeconds}
              submitting={verifying}
              resending={resending}
              error={otpError}
              successMessage={otpSuccess}
              onVerify={handleVerifyOtp}
              onResend={handleResendOtp}
            />
          </>
        ) : (
          <>
            {serverError && (
              <div style={{ marginBottom: '1rem' }}>
                <GlobalAlert tone="danger" title="Registration Failed">
                  {serverError}
                </GlobalAlert>
              </div>
            )}

            <form onSubmit={handleSubmit} className="sl-auth-form" noValidate>
              <GlobalInput
                id="regName"
                label="Full Name"
                required
                placeholder="Enter your full name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />

              <div className="form-row">
                <GlobalInput
                  id="regEmail"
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
                  id="regPhone"
                  type="tel"
                  label="Mobile Number"
                  required
                  maxLength={10}
                  placeholder="10-digit mobile"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  error={errors.phone}
                />
              </div>

              <div className="form-row">
                <GlobalInput
                  id="regPassword"
                  type="password"
                  label="Password"
                  required
                  placeholder="Create password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                />
                <GlobalInput
                  id="regConfirmPassword"
                  type="password"
                  label="Confirm Password"
                  required
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={errors.confirmPassword}
                />
              </div>

              <div>
                <GlobalCheckbox
                  id="regAcceptTerms"
                  label="I accept the Saturn Light Terms & Conditions and Privacy Policy."
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                />
                {errors.acceptTerms && (
                  <p className="om-field-message error" style={{ marginTop: 4 }}>
                    {errors.acceptTerms}
                  </p>
                )}
              </div>

              <GlobalButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Create Account
              </GlobalButton>
            </form>

            <div className="sl-auth-divider">Already have an account?</div>

            <div className="sl-auth-footer">
              <Link
                to="/login"
                search={redirectTo ? { redirect: redirectTo } : {}}
              >
                Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
