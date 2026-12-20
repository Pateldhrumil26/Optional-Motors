import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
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
      showToast('6-digit OTP sent to your Gmail!');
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
      setOtpError(
        err instanceof Error ? err.message : 'Could not resend OTP',
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-wrap auth-card-wrap--wide">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <h1>
              {otpChallenge ? 'Verify Your Email' : 'Create Customer Account'}
            </h1>
            <p>
              {otpChallenge
                ? 'Enter the 6-digit OTP sent to your Gmail to activate your account.'
                : 'Register to track your orders, manage addresses, and check out faster.'}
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
              submitLabel="Verify & Activate Account"
              onVerify={handleVerifyOtp}
              onResend={handleResendOtp}
              onChangeEmail={() => {
                setOtpChallenge(null);
                setOtpError(null);
                setOtpSuccess(null);
              }}
              />
            </>
          ) : (
            <>
              {serverError && (
                <div style={{ marginBottom: '1rem' }}>
                  <GlobalAlert tone="danger" title="Registration failed">
                    {serverError}
                  </GlobalAlert>
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form" noValidate>
                <GlobalInput
                  id="regName"
                  label="Full Name"
                  required
                  placeholder="e.g., Aarav Patel"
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
                    placeholder="you@gmail.com"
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
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    error={errors.phone}
                  />
                </div>

                <div className="form-row">
                  <GlobalInput
                    id="regPassword"
                    type="password"
                    label="Password"
                    required
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                  />
                  <GlobalInput
                    id="regConfirmPassword"
                    type="password"
                    label="Confirm Password"
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    error={errors.confirmPassword}
                  />
                </div>

                <div>
                  <GlobalCheckbox
                    id="acceptTerms"
                    label="I accept the Saturn Light Terms & Conditions and Privacy Policy."
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                  />
                  {errors.acceptTerms && (
                    <p className="field-error" style={{ marginTop: '0.25rem' }}>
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
                  Send Verification OTP
                </GlobalButton>
              </form>

              <div className="auth-footer-link">
                Already have an account?{' '}
                <Link
                  to="/login"
                  search={redirectTo ? { redirect: redirectTo } : {}}
                >
                  Sign In
                </Link>
              </div>
            </>
          )}
        </GlobalCard>
      </div>
    </div>
  );
}
