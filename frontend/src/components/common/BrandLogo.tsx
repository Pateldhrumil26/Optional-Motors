export type BrandLogoSize = 'sm' | 'md' | 'lg';

interface BrandLogoProps {
  size?: BrandLogoSize;
  className?: string;
}

/**
 * Global Optional Motors brand mark + theme-synchronized wordmark.
 * Uses CSS theme tokens (`var(--text-primary)`) so Dark/Light theme switches apply instantaneously with zero image reload lag.
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  return (
    <span
      className={`om-brand-logo${className ? ` ${className}` : ''}`}
      data-size={size}
    >
      <img
        src="/images/logo-mark.png"
        alt="Optional"
        className="om-brand-logo-mark"
      />
      <span className="om-brand-logo-text">MOTORS</span>
    </span>
  );
}
