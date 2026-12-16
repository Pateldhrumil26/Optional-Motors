import { Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalInput,
} from '@/components/ui';
import { resetPasswordApi } from '@/services/auth.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface ResetPasswordFormProps {
  initialToken?: string;
}

export function ResetPasswordForm({ initialToken = '' }: ResetPasswordFormProps) {
  const navigate = useNavigate();
  const showToast = useStorefrontStore((s) => s.showToast);

  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    token?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = () => {
    const next: typeof errors = {};
    if (token.trim().length < 10) {
      next.token = 'Valid reset token is required';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match';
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
      await resetPasswordApi({
        token: token.trim(),
        password,
        confirmPassword,
      });
      showToast('Password reset successfully. Please sign in.');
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
    <div className="auth-page">
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <h1>Reset Password</h1>
            <p>Enter your reset token and choose a new password.</p>
          </div>

          {serverError && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger">{serverError}</GlobalAlert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <GlobalInput
              id="resetToken"
              label="Reset Token"
              required
              placeholder="Paste your reset token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              error={errors.token}
            />
            <GlobalInput
              id="resetPassword"
              type="password"
              label="New Password"
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <GlobalInput
              id="resetConfirmPassword"
              type="password"
              label="Confirm New Password"
              required
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />
            <GlobalButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
            >
              Reset Password
            </GlobalButton>
          </form>

          <div className="auth-footer-link">
            <Link to="/login">Back to Sign In</Link>
          </div>
        </GlobalCard>
      </div>
    </div>
  );
}
