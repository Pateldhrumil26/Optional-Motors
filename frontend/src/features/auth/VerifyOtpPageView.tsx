import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalInput,
} from '@/components/ui';
import { OtpVerificationBox } from '@/features/auth/OtpVerificationBox';
import { resendOtpApi, verifyResetOtpApi } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { validateEmail } from '@/validations';

interface VerifyOtpPageViewProps {
  initialEmail?: string;
  purpose?: 'register' | 'forgot_password';
}

export function VerifyOtpPageView({
  initialEmail = '',
  purpose = 'register',
}: VerifyOtpPageViewProps) {
  const navigate = useNavigate();
  const verifyRegistrationOtp = useAuthStore((s) => s.verifyRegistrationOtp);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [email, setEmail] = useState(initialEmail);
  const [confirmedEmail, setConfirmedEmail] = useState(initialEmail);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const mask = (val: string) => {
    const [local, domain] = val.split('@');
    if (!local || !domain) return val;
    return `${local.slice(0, 2)}***@${domain}`;
  };

  const handleVerify = async (otp: string) => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      if (purpose === 'forgot_password') {
        const res = await verifyResetOtpApi({ email: confirmedEmail, otp });
        showToast('OTP verified! Choose your new password.');
        await navigate({
          to: '/reset-password',
          search: { token: res.resetToken },
        });
      } else {
        await verifyRegistrationOtp({ email: confirmedEmail, otp });
        setSuccess('Email verified and account activated!');
        showToast('Account verified! Welcome to Optional Motors.');
        await navigate({ to: '/' });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    setSuccess(null);
    try {
      const meta = await resendOtpApi({ email: confirmedEmail, purpose });
      setSuccess('A new 6-digit OTP has been sent to your Gmail.');
      return meta;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <h1>Gmail OTP Verification</h1>
            <p>Verify the 6-digit code sent to your registered Gmail address.</p>
          </div>

          {!confirmedEmail ? (
            <div className="auth-form">
              {error && <GlobalAlert tone="danger">{error}</GlobalAlert>}
              <GlobalInput
                id="otpEmail"
                type="email"
                label="Registered Email Address"
                required
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <GlobalButton
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => {
                  const err = validateEmail(email);
                  if (err) {
                    setError(err);
                    return;
                  }
                  setError(null);
                  setConfirmedEmail(email.trim());
                }}
              >
                Continue to OTP Verification
              </GlobalButton>
            </div>
          ) : (
            <OtpVerificationBox
              maskedEmail={mask(confirmedEmail)}
              submitting={submitting}
              resending={resending}
              error={error}
              successMessage={success}
              onVerify={handleVerify}
              onResend={handleResend}
              onChangeEmail={() => setConfirmedEmail('')}
            />
          )}

          <div className="auth-footer-link">
            <Link to="/login">Back to Sign In</Link>
          </div>
        </GlobalCard>
      </div>
    </div>
  );
}
