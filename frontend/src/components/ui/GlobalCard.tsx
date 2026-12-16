import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant =
  | 'basic'
  | 'dashboard'
  | 'stats'
  | 'product'
  | 'profile'
  | 'info'
  | 'pricing'
  | 'notification';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface GlobalCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  radius?: 'md' | 'lg';
  hoverable?: boolean;
  children: ReactNode;
}

export function GlobalCard({
  variant = 'basic',
  padding = 'md',
  radius = 'md',
  hoverable = false,
  className = '',
  children,
  ...rest
}: GlobalCardProps) {
  const classes = [
    'om-card',
    `om-card-${variant}`,
    `om-card-pad-${padding}`,
    radius === 'lg' ? 'om-card-lg' : '',
    hoverable ? 'om-card-hoverable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
