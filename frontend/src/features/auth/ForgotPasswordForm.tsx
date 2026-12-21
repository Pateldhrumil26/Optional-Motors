import { Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import {
  BrandLogo,
  GlobalAlert,
  GlobalButton,
  GlobalInput,
} from '@/components/ui';
import { OtpVerificationBox } from '@/features/auth/OtpVerificationBox';
import {
  forgotPasswordApi,
  resendOtpApi,
  resetPasswordApi,
  verifyResetOtpApi,
  type ForgotPasswordOtpResponse,
} from '@/services/auth.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { validateEmail, validateResetPasswordForm } from '@/validations';

type Step = 'email' | 'otp' | 'password';

export function ForgotPasswordForm() {
  const navigate = useNavigate();
  const showToast = useStorefrontStore((s) => s.showToast);

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [otpMeta, setOtpMeta] = useState<ForgotPasswordOtpResponse | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccess, setOtpSuccess] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError(undefined);
    setSubmitting(true);
    setServerError(null);

    try {
      const res = await forgotPasswordApi(email.trim());
      setOtpMeta(res);
      setStep('otp');
      showToast('6-digit password reset OTP sent!');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not send reset OTP';
      setServerError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyResetOtp = async (otp: string) => {
    setSubmitting(true);
    setOtpError(null);
    setOtpSuccess(null);

    try {
      const res = await verifyResetOtpApi({ email: email.trim(), otp });
      setResetToken(res.resetToken);
      setStep('password');
      showToast('OTP verified! Choose your new password.');
    } catch (err) {
      setOtpError(
        err instanceof Error ? err.message : 'Invalid or expired OTP',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setResending(true);
    setOtpError(null);
    setOtpSuccess(null);
    try {
      const meta = await resendOtpApi({
        email: email.trim(),
        purpose: 'forgot_password',
      });
      setOtpSuccess('A new 6-digit OTP has been sent to your email.');
      return meta;
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const pwdErrors = validateResetPasswordForm({
      password,
      confirmPassword,
    });
    if (pwdErrors.password || pwdErrors.confirmPassword) {
      setServerError(pwdErrors.password || pwdErrors.confirmPassword || null);
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordApi({
        token: resetToken,
        password,
        confirmPassword,
      });
      showToast('Password reset successfully! Please sign in.');
      await navigate({ to: '/login' });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not reset password';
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
          <h1>
            {step === 'email' && 'Reset Password'}
            {step === 'otp' && 'Verify Reset OTP'}
            {step === 'password' && 'Create New Password'}
          </h1>
          <p>
            {step === 'email' &&
              'Enter your registered email to receive a 6-digit OTP.'}
            {step === 'otp' &&
              'Enter the 6-digit verification code sent to your email.'}
            {step === 'password' &&
              'Choose a strong new password for your Saturn Light account.'}
          </p>
        </div>

          {serverError && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger">{serverError}</GlobalAlert>
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="auth-form" noValidate>
              <GlobalInput
                id="forgotEmail"
                type="email"
                label="Registered Email Address"
                required
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={emailError}
              />
              <GlobalButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Send 6-Digit OTP
              </GlobalButton>
            </form>
          )}

          {step === 'otp' && otpMeta && (
            <OtpVerificationBox
              maskedEmail={otpMeta.maskedEmail}
              initialExpiresInSeconds={otpMeta.expiresInSeconds}
              initialResendCooldownSeconds={otpMeta.resendCooldownSeconds}
              submitting={submitting}
              resending={resending}
              error={otpError}
              successMessage={otpSuccess}
              submitLabel="Verify OTP"
              onVerify={handleVerifyResetOtp}
              onResend={handleResendOtp}
              onChangeEmail={() => {
                setStep('email');
                setOtpError(null);
                setOtpSuccess(null);
              }}
            />
          )}

          {step === 'password' && (
            <form onSubmit={handleResetPassword} className="auth-form" noValidate>
              <GlobalAlert tone="success">
                OTP verified! Set your new password below.
              </GlobalAlert>
              <GlobalInput
                id="newResetPwd"
                type="password"
                label="New Password"
                required
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <GlobalInput
                id="confirmResetPwd"
                type="password"
                label="Confirm New Password"
                required
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <GlobalButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Update Password
              </GlobalButton>
            </form>
          )}

          <div className="sl-auth-divider">Account Access</div>

          <div className="sl-auth-footer">
            Remembered your password? <Link to="/login">Back to Sign In</Link>
          </div>
      </div>
    </div>
  );
}
