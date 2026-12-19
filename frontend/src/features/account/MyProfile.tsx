import { Link } from '@tanstack/react-router';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalInput,
} from '@/components/ui';
import { updateMyProfileApi } from '@/services/account.service';
import { resendVerificationApi } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { validateProfileForm } from '@/validations';

export function MyProfile() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyTokenInfo, setVerifyTokenInfo] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const profileErrors = validateProfileForm({ name, phone });
    if (profileErrors.name || profileErrors.phone) {
      setError(profileErrors.name || profileErrors.phone || null);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await updateMyProfileApi({
        name: name.trim(),
        phone: phone.trim(),
      });
      setUser(updated);
      showToast('Profile updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerify = async () => {
    try {
      const res = await resendVerificationApi();
      if (res.verificationToken) {
        setVerifyTokenInfo(res.verificationToken);
      }
      showToast('Verification link generated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send verification');
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal details and account verification.</p>
        </div>
        {user && !user.isVerified && (
          <GlobalButton variant="outline" size="sm" onClick={handleResendVerify}>
            <ShieldCheck size={15} /> Verify Email
          </GlobalButton>
        )}
      </div>

      {verifyTokenInfo && (
        <GlobalAlert tone="info" title="Email Verification Token Ready">
          Token: <code>{verifyTokenInfo}</code> —{' '}
          <Link
            to="/verify-email"
            search={{ token: verifyTokenInfo }}
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            Click here to verify your email
          </Link>
        </GlobalAlert>
      )}

      <GlobalCard variant="basic" padding="lg">
        <h3 style={{ marginBottom: '1rem' }}>Personal Information</h3>
        {error && (
          <div style={{ marginBottom: '1rem' }}>
            <GlobalAlert tone="danger">{error}</GlobalAlert>
          </div>
        )}
        <form onSubmit={handleSave} className="auth-form" noValidate>
          <div className="form-row">
            <GlobalInput
              id="profileName"
              label="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <GlobalInput
              id="profilePhone"
              label="Mobile Number"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <div className="form-row">
            <GlobalInput
              id="profileEmail"
              label="Email Address"
              value={user?.email || ''}
              disabled
              hint="Registered email address cannot be changed."
            />
            <GlobalInput
              id="profileJoined"
              label="Member Since"
              value={
                user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '—'
              }
              disabled
            />
          </div>

          <div>
            <GlobalButton type="submit" variant="primary" loading={saving}>
              Save Profile Changes
            </GlobalButton>
          </div>
        </form>
      </GlobalCard>
    </>
  );
}
