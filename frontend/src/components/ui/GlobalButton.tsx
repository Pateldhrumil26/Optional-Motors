import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  iconOnly?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export type GlobalButtonProps = BaseButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement>;

export type GlobalButtonLinkProps = BaseButtonProps &
  AnchorHTMLAttributes<HTMLAnchorElement>;

function buildButtonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
  className = '',
}: BaseButtonProps) {
  return [
    'om-btn',
    `om-btn-${variant}`,
    `om-btn-${size}`,
    iconOnly ? 'om-btn-icon' : '',
    fullWidth ? 'om-btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function GlobalButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}: GlobalButtonProps) {
  const classes = buildButtonClasses({
    variant,
    size,
    fullWidth,
    iconOnly,
    className,
  });

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && (
        <span
          className="om-spinner"
          style={{ width: 15, height: 15 }}
          aria-hidden="true"
        />
      )}
      {!loading && leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}

export function GlobalButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  ...rest
}: GlobalButtonLinkProps) {
  const classes = buildButtonClasses({
    variant,
    size,
    fullWidth,
    iconOnly,
    className,
  });

  return (
    <a className={classes} {...rest}>
      {leftIcon}
      {children}
      {rightIcon}
    </a>
  );
}
