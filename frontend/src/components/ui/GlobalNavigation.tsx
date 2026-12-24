import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { GlobalButton } from '@/components/ui/GlobalButton';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function GlobalBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      style={{
        fontSize: '0.72rem',
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
      }}
    >
      <ol style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', listStyle: 'none' }}>
        {items.map((item, idx) => (
          <li key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <a href={item.href} style={{ color: 'var(--text-muted)' }}>
                {item.label}
              </a>
            ) : (
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface TabItem {
  id: string;
  label: string;
}

export function GlobalTabs({
  tabs,
  activeId,
  onChange,
}: {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="category-filters" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeId === tab.id}
          className={`filter-btn${activeId === tab.id ? ' active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function GlobalPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
      <GlobalButton
        variant="outline"
        size="sm"
        iconOnly
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </GlobalButton>
      <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', padding: '0 0.4rem' }}>
        Page {page} of {totalPages}
      </span>
      <GlobalButton
        variant="outline"
        size="sm"
        iconOnly
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </GlobalButton>
    </div>
  );
}

export interface DropdownItem {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

export function GlobalDropdownMenu({
  trigger,
  items,
}: {
  trigger: ReactNode;
  items: DropdownItem[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          className="om-card om-modal-animate"
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 6px)',
            minWidth: 180,
            padding: '0.4rem',
            zIndex: 'var(--z-popover)' as unknown as number,
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              className="om-btn om-btn-ghost om-btn-sm om-btn-block"
              style={{
                justifyContent: 'flex-start',
                color: item.danger ? 'var(--danger)' : undefined,
              }}
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function GlobalPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="portal-page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {actions}
        </div>
      )}
    </div>
  );
}
