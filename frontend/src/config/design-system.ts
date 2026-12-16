/**
 * Centralized Design System Configuration for Optional Motors
 * Changing values here or in styles/variables.css & styles/theme.css
 * propagates across all Global UI components and pages.
 */

export const designSystem = {
  brand: {
    name: 'Optional Motors',
    tagline: 'Performance & Accessories',
  },
  typography: {
    fontSans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontDisplay: '"Rajdhani", "Inter", sans-serif',
    sizes: {
      xs: '0.75rem',
      sm: '0.85rem',
      base: '0.95rem',
      md: '1.05rem',
      lg: '1.25rem',
      xl: '1.5rem',
      '2xl': '2rem',
      '3xl': '2.5rem',
      hero: 'clamp(2.3rem, 5vw, 3.8rem)',
    },
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeights: {
      tight: 1.1,
      snug: 1.25,
      normal: 1.6,
    },
  },
  colors: {
    accent: '#ff5a1f',
    accentHover: '#ff733f',
    accentGlow: 'rgba(255, 90, 31, 0.25)',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
  },
  radii: {
    sm: '8px',
    md: '12px',
    lg: '18px',
    pill: '999px',
  },
  spacing: {
    containerMax: '1240px',
    sectionY: '4.5rem',
    sectionYMobile: '3.25rem',
    cardPadding: '1.35rem',
    cardPaddingLg: '1.75rem',
    inputHeightSm: '36px',
    inputHeightMd: '44px',
    inputHeightLg: '50px',
  },
  transitions: {
    base: '0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    drawer: '0.3s ease',
  },
  components: {
    button: {
      defaultVariant: 'primary' as const,
      defaultSize: 'md' as const,
      radius: 'var(--radius-sm)',
    },
    input: {
      defaultSize: 'md' as const,
      radius: 'var(--radius-sm)',
    },
    card: {
      defaultVariant: 'basic' as const,
      radius: 'var(--radius-md)',
    },
    modal: {
      defaultSize: 'md' as const,
      radius: 'var(--radius-lg)',
    },
  },
} as const;

export type DesignSystemConfig = typeof designSystem;
