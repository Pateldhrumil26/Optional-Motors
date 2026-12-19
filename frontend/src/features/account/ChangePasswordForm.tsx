import { useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalInput,
} from '@/components/ui';
import { changePasswordApi } from '@/services/auth.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { validateChangePasswordForm } from '@/validations';

export function ChangePasswordForm() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const validationErrors = validateChangePasswordForm({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });
    const firstError =
      validationErrors.currentPassword ||
      validationErrors.newPassword ||
      validationErrors.confirmNewPassword;
    if (firstError) {
      setError(firstError);
      return;
    }

    setSubmitting(true);
    try {
      await changePasswordApi({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSuccess(true);
      showToast('Password updated successfully');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to change password',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>Change Password</h1>
          <p>Keep your Optional Motors account secure with a strong password.</p>
        </div>
      </div>

      <GlobalCard variant="basic" padding="lg">
        {error && (
          <div style={{ marginBottom: '1rem' }}>
            <GlobalAlert tone="danger">{error}</GlobalAlert>
          </div>
        )}
        {success && (
          <div style={{ marginBottom: '1rem' }}>
            <GlobalAlert tone="success">
              Your password has been updated.
            </GlobalAlert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" style={{ maxWidth: '480px' }}>
          <GlobalInput
            id="currPwd"
            type="password"
            label="Current Password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <GlobalInput
            id="newPwd"
            type="password"
            label="New Password"
            required
            placeholder="Minimum 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <GlobalInput
            id="confirmNewPwd"
            type="password"
            label="Confirm New Password"
            required
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
          />
          <div>
            <GlobalButton type="submit" variant="primary" loading={submitting}>
              Update Password
            </GlobalButton>
          </div>
        </form>
      </GlobalCard>
    </>
  );
}
