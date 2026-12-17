import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const ERROR_KEYWORDS =
  /\b(error|failed|unable|invalid|cannot|could not|required|missing|denied|unauthorized|rejected)\b/i;

export function Toast() {
  const toastMessage = useStorefrontStore((s) => s.toastMessage);
  const showToast = useStorefrontStore((s) => s.showToast);

  if (!toastMessage || typeof document === 'undefined') return null;

  const isError = ERROR_KEYWORDS.test(toastMessage);

  return createPortal(
    <div
      className={`toast om-toast-animate${isError ? ' toast-error' : ''}`}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          color: isError ? 'var(--danger)' : 'var(--success)',
          flexShrink: 0,
        }}
      >
        {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      </span>
      <span style={{ flex: 1, lineHeight: 1.4 }}>{toastMessage}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => showToast('')}
        style={{
          border: 'none',
          background: 'transparent',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: '2px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <X size={15} />
      </button>
    </div>,
    document.body,
  );
}
