import type { CSSProperties, ReactNode } from 'react';

interface SkeletonBlockProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  tone?: 'default' | 'muted' | 'strong';
  className?: string;
  style?: CSSProperties;
}

export function SkeletonBlock({
  width = '100%',
  height = 16,
  radius = 8,
  tone = 'default',
  className = '',
  style,
}: SkeletonBlockProps) {
  const toneClass =
    tone === 'strong'
      ? 'om-skeleton-strong'
      : tone === 'muted'
        ? 'om-skeleton-muted'
        : '';

  return (
    <div
      aria-hidden="true"
      className={`om-skeleton-base ${toneClass} ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}

export function TableSkeleton({
  columnCount = 5,
  rowCount = 6,
}: {
  columnCount?: number;
  rowCount?: number;
}) {
  return (
    <div
      style={{
        width: '100%',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
        background: 'var(--bg-surface)',
        overflow: 'hidden',
      }}
      aria-label="Loading table..."
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
          gap: '1rem',
          padding: '0.9rem 1rem',
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--bg-surface-hover)',
        }}
      >
        {Array.from({ length: columnCount }).map((_, idx) => (
          <SkeletonBlock key={idx} width="65%" height={14} tone="strong" />
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {Array.from({ length: rowCount }).map((_, rIdx) => (
          <div
            key={rIdx}
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              gap: '1rem',
              alignItems: 'center',
              padding: '0.95rem 1rem',
              borderBottom:
                rIdx < rowCount - 1 ? '1px solid var(--border-color)' : 'none',
            }}
          >
            {Array.from({ length: columnCount }).map((__, cIdx) =>
              cIdx === 0 ? (
                <div
                  key={cIdx}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}
                >
                  <SkeletonBlock width="82%" height={14} tone="strong" />
                  <SkeletonBlock width="54%" height={11} tone="muted" />
                </div>
              ) : cIdx === columnCount - 1 ? (
                <div
                  key={cIdx}
                  style={{ display: 'flex', justifyContent: 'flex-end' }}
                >
                  <SkeletonBlock width={72} height={28} radius={999} tone="muted" />
                </div>
              ) : (
                <SkeletonBlock key={cIdx} width="72%" height={14} tone="muted" />
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton({
  variant = 'default',
  count = 3,
}: {
  variant?: 'default' | 'graph' | 'list' | 'metric';
  count?: number;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          count > 1 ? 'repeat(auto-fit, minmax(260px, 1fr))' : '1fr',
        gap: '1rem',
      }}
      aria-label="Loading cards..."
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            padding: '1.15rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <SkeletonBlock width="45%" height={16} tone="strong" />
              <SkeletonBlock width="68%" height={12} tone="muted" />
            </div>
            <SkeletonBlock width={34} height={34} radius={10} tone="muted" />
          </div>

          {variant === 'graph' ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '0.5rem',
                height: 150,
                paddingTop: '1rem',
              }}
            >
              {[35, 58, 42, 78, 62, 92, 50].map((pct, bIdx) => (
                <SkeletonBlock
                  key={bIdx}
                  width="11%"
                  height={`${pct}%`}
                  radius={6}
                  tone={bIdx === 5 ? 'strong' : 'muted'}
                />
              ))}
            </div>
          ) : variant === 'list' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Array.from({ length: 4 }).map((__, lIdx) => (
                <div
                  key={lIdx}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                >
                  <SkeletonBlock width={36} height={36} radius={999} tone="muted" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <SkeletonBlock width="62%" height={13} tone="strong" />
                    <SkeletonBlock width="40%" height={11} tone="muted" />
                  </div>
                  <SkeletonBlock width={48} height={14} tone="muted" />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <SkeletonBlock width="100%" height={13} tone="muted" />
              <SkeletonBlock width="88%" height={13} tone="muted" />
              <SkeletonBlock width="72%" height={13} tone="muted" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({
  variant = 'table',
}: {
  variant?: 'default' | 'table' | 'card' | 'grid';
}) {
  return (
    <div
      className="om-page-fade-in"
      style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem', width: '100%' }}
      aria-label="Loading page content..."
    >
      {/* Header Skeleton */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <SkeletonBlock width={210} height={26} radius={8} tone="strong" />
          <SkeletonBlock width={160} height={14} radius={6} tone="muted" />
        </div>
        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <SkeletonBlock width={90} height={34} radius={8} tone="muted" />
          <SkeletonBlock width={115} height={34} radius={8} tone="strong" />
        </div>
      </div>

      {/* 4 KPI Stat Cards Grid Skeleton */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
        }}
      >
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            style={{
              padding: '1.15rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.7rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <SkeletonBlock width={96} height={13} tone="muted" />
              <SkeletonBlock width={32} height={32} radius={10} tone="muted" />
            </div>
            <SkeletonBlock width={112} height={28} radius={8} tone="strong" />
            <SkeletonBlock width={140} height={12} tone="muted" />
          </div>
        ))}
      </div>

      {/* Filter / Search Bar Skeleton */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <SkeletonBlock width={260} height={38} radius={10} tone="muted" />
        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <SkeletonBlock width={120} height={38} radius={10} tone="muted" />
          <SkeletonBlock width={105} height={38} radius={10} tone="muted" />
        </div>
      </div>

      {/* Main Content Area */}
      {variant === 'card' || variant === 'grid' ? (
        <CardSkeleton count={6} variant="default" />
      ) : (
        <TableSkeleton columnCount={5} rowCount={6} />
      )}
    </div>
  );
}

export function LoadingState({
  isLoading,
  variant = 'table',
  columnCount,
  rowCount,
  cardCount,
  cardVariant,
  children,
}: {
  isLoading: boolean;
  variant?: 'page' | 'table' | 'card';
  columnCount?: number;
  rowCount?: number;
  cardCount?: number;
  cardVariant?: 'default' | 'graph' | 'list' | 'metric';
  children: ReactNode;
}) {
  if (!isLoading) {
    return <div className="om-page-fade-in">{children}</div>;
  }

  if (variant === 'page') return <PageSkeleton />;
  if (variant === 'card') {
    return <CardSkeleton variant={cardVariant} count={cardCount} />;
  }
  return <TableSkeleton columnCount={columnCount} rowCount={rowCount} />;
}
