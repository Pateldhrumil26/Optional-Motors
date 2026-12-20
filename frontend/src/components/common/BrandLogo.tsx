export type BrandLogoSize = 'sm' | 'md' | 'lg';
export type BrandLogoVariant = 'horizontal' | 'stacked';

interface BrandLogoProps {
  size?: BrandLogoSize;
  variant?: BrandLogoVariant;
  className?: string;
}

/**
 * Pixel-exact Saturn Light brand mark & wordmark decoded directly from the official logo.
 * Renders transparent light/dark variants controlled purely by CSS `[data-theme]` for zero-flicker switching.
 */
export function BrandLogo({
  size = 'md',
  variant = 'horizontal',
  className = '',
}: BrandLogoProps) {
  if (variant === 'stacked') {
    return (
      <span
        className={`sl-brand-logo sl-brand-logo--stacked${className ? ` ${className}` : ''}`}
        data-size={size}
        aria-label="Saturn Light — Brightness For Today & Tomorrow"
      >
        <img
          src="/images/saturn-logo-full.png"
          alt="Saturn Light — Brightness For Today & Tomorrow"
          className="sl-brand-full sl-logo-light-only"
          draggable={false}
        />
        <img
          src="/images/saturn-logo-full-dark.png"
          alt="Saturn Light — Brightness For Today & Tomorrow"
          className="sl-brand-full sl-logo-dark-only"
          draggable={false}
        />
      </span>
    );
  }

  return (
    <span
      className={`sl-brand-logo sl-brand-logo--horizontal${className ? ` ${className}` : ''}`}
      data-size={size}
      aria-label="Saturn Light — Brightness For Today & Tomorrow"
    >
      <img
        src="/images/saturn-logo-mark.png"
        alt=""
        className="sl-brand-mark sl-logo-light-only"
        aria-hidden="true"
        draggable={false}
      />
      <img
        src="/images/saturn-logo-mark-dark.png"
        alt=""
        className="sl-brand-mark sl-logo-dark-only"
        aria-hidden="true"
        draggable={false}
      />
      <img
        src="/images/saturn-logo-wordmark.png"
        alt="Saturn Light — Brightness For Today & Tomorrow"
        className="sl-brand-wordmark sl-logo-light-only"
        draggable={false}
      />
      <img
        src="/images/saturn-logo-wordmark-dark.png"
        alt="Saturn Light — Brightness For Today & Tomorrow"
        className="sl-brand-wordmark sl-logo-dark-only"
        draggable={false}
      />
    </span>
  );
}
