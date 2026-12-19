import { MailCheck, RotateCcw } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { GlobalAlert, GlobalButton } from '@/components/ui';
import { validateOtpCode } from '@/validations';

interface OtpVerificationBoxProps {
  maskedEmail: string;
  initialExpiresInSeconds?: number;
  initialResendCooldownSeconds?: number;
  submitting?: boolean;
  resending?: boolean;
  error?: string | null;
  successMessage?: string | null;
  submitLabel?: string;
  onVerify: (otp: string) => Promise<void> | void;
  onResend: () => Promise<{
    expiresInSeconds: number;
    resendCooldownSeconds: number;
  } | void>;
  onChangeEmail?: () => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function OtpVerificationBox({
  maskedEmail,
  initialExpiresInSeconds = 300,
  initialResendCooldownSeconds = 60,
  submitting = false,
  resending = false,
  error = null,
  successMessage = null,
  submitLabel = 'Verify OTP',
  onVerify,
  onResend,
  onChangeEmail,
}: OtpVerificationBoxProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [expiryLeft, setExpiryLeft] = useState(initialExpiresInSeconds);
  const [cooldownLeft, setCooldownLeft] = useState(initialResendCooldownSeconds);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setExpiryLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setCooldownLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const otpValue = digits.join('');

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const sliced = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      sliced.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      const focusIdx = Math.min(5, sliced.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateOtpCode(otpValue);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError(null);
    await onVerify(otpValue);
  };

  const handleResend = async () => {
    if (cooldownLeft > 0 || resending) return;
    setLocalError(null);
    const meta = await onResend();
    setDigits(['', '', '', '', '', '']);
    setExpiryLeft(meta?.expiresInSeconds ?? initialExpiresInSeconds);
    setCooldownLeft(
      meta?.resendCooldownSeconds ?? initialResendCooldownSeconds,
    );
    inputRefs.current[0]?.focus();
  };

  const activeError = error || localError;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
        }}
      >
        <MailCheck size={20} color="var(--accent)" />
        <div style={{ fontSize: '0.88rem' }}>
          <div style={{ color: 'var(--text-secondary)' }}>
            6-digit verification code sent to
          </div>
          <strong>{maskedEmail}</strong>
        </div>
      </div>

      {activeError && <GlobalAlert tone="danger">{activeError}</GlobalAlert>}
      {successMessage && (
        <GlobalAlert tone="success">{successMessage}</GlobalAlert>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div>
          <label
            className="field-label"
            style={{ display: 'block', marginBottom: '0.5rem', textAlign: 'center' }}
          >
            Enter 6-Digit OTP
          </label>
          <div className="om-otp-grid">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                aria-label={`OTP digit ${idx + 1}`}
                className="om-otp-cell"
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
              />
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <span>
            {expiryLeft > 0 ? (
              <>
                Code expires in{' '}
                <strong style={{ color: 'var(--accent)' }}>
                  {formatSeconds(expiryLeft)}
                </strong>
              </>
            ) : (
              <span style={{ color: '#ef4444', fontWeight: 600 }}>
                OTP expired — please resend a new code
              </span>
            )}
          </span>

          <GlobalButton
            type="button"
            variant="ghost"
            size="sm"
            disabled={cooldownLeft > 0 || resending}
            onClick={handleResend}
          >
            <RotateCcw size={14} />
            {cooldownLeft > 0
              ? `Resend in ${cooldownLeft}s`
              : resending
                ? 'Sending...'
                : 'Resend OTP'}
          </GlobalButton>
        </div>

        <GlobalButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={submitting}
          disabled={expiryLeft === 0}
        >
          {submitLabel}
        </GlobalButton>

        {onChangeEmail && (
          <GlobalButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={onChangeEmail}
          >
            Change email address
          </GlobalButton>
        )}
      </form>
    </div>
  );
}
