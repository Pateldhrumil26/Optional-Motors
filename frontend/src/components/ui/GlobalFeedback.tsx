import { useState, type ReactNode } from 'react';

export type BadgeTone = 'accent' | 'success' | 'warning' | 'danger' | 'info';

export function GlobalBadge({
  tone = 'accent',
  children,
  className = '',
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`om-badge om-badge-${tone} ${className}`.trim()}>
      {children}
    </span>
  );
}

export function GlobalAlert({
  tone = 'info',
  title,
  children,
}: {
  tone?: BadgeTone;
  title?: string;
  children: ReactNode;
}) {
  const borderColor =
    tone === 'danger'
      ? 'var(--danger)'
      : tone === 'success'
        ? 'var(--success)'
        : tone === 'warning'
          ? 'var(--warning)'
          : 'var(--accent)';

  return (
    <div className="om-alert" style={{ borderLeft: `3px solid ${borderColor}` }} role="alert">
      <div>
        {title && <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{title}</strong>}
        <div style={{ color: 'var(--text-secondary)' }}>{children}</div>
      </div>
    </div>
  );
}

export function GlobalProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      style={{
        width: '100%',
        height: 8,
        borderRadius: 'var(--radius-pill)',
        backgroundColor: 'var(--bg-surface-hover)',
        overflow: 'hidden',
      }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        style={{
          width: `${clamped}%`,
          height: '100%',
          backgroundColor: 'var(--accent)',
          transition: 'width var(--transition)',
        }}
      />
    </div>
  );
}

export function Skeleton({
  width = '100%',
  height = 18,
}: {
  width?: string | number;
  height?: string | number;
}) {
  return <div className="om-skeleton" style={{ width, height }} />;
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span
      className="om-spinner"
      style={{ width: size, height: size, color: 'var(--accent)' }}
      aria-label="Loading"
    />
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="empty-state">{message}</p>;
}

export function ErrorState({ message }: { message: string }) {
  return <GlobalAlert tone="danger" title="Something went wrong">{message}</GlobalAlert>;
}

export function Divider() {
  return <hr className="om-divider" />;
}

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export function GlobalAccordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="faq-list">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div className={`faq-item${isOpen ? ' open' : ''}`} key={item.id}>
            <button
              type="button"
              className="faq-question"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span>{item.question}</span>
              <span className="faq-icon" aria-hidden="true">
                +
              </span>
            </button>
            {isOpen && (
              <div className="faq-answer">
                <p>{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function GlobalAvatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string;
  size?: number;
}) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return src ? (
    <img
      src={src}
      alt={name}
      style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }}
    />
  ) : (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: 'var(--accent-soft)',
        border: '1px solid var(--accent-border)',
        color: 'var(--accent)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: size * 0.36,
      }}
    >
      {initials}
    </span>
  );
}

export function GlobalStepper({
  steps,
  currentStep,
}: {
  steps: string[];
  currentStep: number;
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
      {steps.map((label, idx) => {
        const active = idx <= currentStep;
        return (
          <div key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: 700,
                backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border-color)'}`,
                color: active ? '#ffffff' : 'var(--text-muted)',
              }}
            >
              {idx + 1}
            </span>
            <span
              style={{
                fontSize: '0.88rem',
                fontWeight: active ? 600 : 400,
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
