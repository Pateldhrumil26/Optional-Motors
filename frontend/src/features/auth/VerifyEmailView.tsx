import { Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalButton,
  GlobalCard,
  GlobalInput,
} from '@/components/ui';
import { verifyEmailApi } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';

interface VerifyEmailViewProps {
  initialToken?: string;
}

export function VerifyEmailView({ initialToken = '' }: VerifyEmailViewProps) {
  const setUser = useAuthStore((s) => s.setUser);
  const [token, setToken] = useState(initialToken);
  const [submitting, setSubmitting] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (tokenValue: string) => {
    if (!tokenValue.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const updatedUser = await verifyEmailApi(tokenValue.trim());
      setUser(updatedUser);
      setVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (initialToken) {
      void handleVerify(initialToken);
    }
  }, [initialToken]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleVerify(token);
  };

  return (
    <div className="auth-page">
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <h1>Email Verification</h1>
            <p>Verify your Optional Motors account email address.</p>
          </div>

          {error && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger">{error}</GlobalAlert>
            </div>
          )}

          {verified ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <GlobalAlert tone="success" title="Email Verified">
                Your email address has been verified successfully.
              </GlobalAlert>
              <Link to="/account/profile">
                <GlobalButton variant="primary" fullWidth>
                  Go to My Account
                </GlobalButton>
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="auth-form">
              <GlobalInput
                id="verifyToken"
                label="Verification Token"
                required
                placeholder="Paste verification token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
              <GlobalButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Verify Email
              </GlobalButton>
            </form>
          )}
        </GlobalCard>
      </div>
    </div>
  );
}
