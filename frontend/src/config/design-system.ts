/**
 * Centralized Design System Configuration for Saturn Light
 * Colors decoded directly from the official Saturn Light logo:
 *   Royal Blue #174399 | Deep Teal #025E82 | Energy Orange #F88221 | Slate #6C6B70
 */

export const designSystem = {
  brand: {
    name: 'Saturn Light',
    tagline: 'Brightness For Today & Tomorrow',
  },
  typography: {
    fontSans: '"Jost", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontDisplay: '"Jost", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    sizes: {
      xs: '0.72rem',
      sm: '0.8125rem',
      base: '0.885rem',
      md: '1rem',
      lg: '1.15rem',
      xl: '1.375rem',
      '2xl': '1.75rem',
      '3xl': '2.25rem',
      hero: 'clamp(2rem, 4.2vw, 3.4rem)',
    },
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeights: {
      tight: 1.15,
      snug: 1.3,
      normal: 1.65,
    },
  },
  colors: {
    accent: '#174399',
    accentHover: '#103276',
    accentGlow: 'rgba(23, 67, 153, 0.18)',
    secondary: '#025e82',
    orange: '#f88221',
    slate: '#6c6b70',
    success: '#0d7a5f',
    warning: '#d96b0f',
    danger: '#d93025',
    info: '#025e82',
  },
  radii: {
    sm: '0px',
    md: '0px',
    lg: '0px',
    pill: '999px',
  },
  spacing: {
    containerMax: '1340px',
    sectionY: '4.25rem',
    sectionYMobile: '2.75rem',
    cardPadding: '1.35rem',
    cardPaddingLg: '1.75rem',
    inputHeightSm: '36px',
    inputHeightMd: '44px',
    inputHeightLg: '50px',
  },
  transitions: {
    base: '0.35s cubic-bezier(0.22, 1, 0.36, 1)',
    drawer: '0.38s cubic-bezier(0.22, 1, 0.36, 1)',
  },
  components: {
    button: {
      defaultVariant: 'primary' as const,
      defaultSize: 'md' as const,
      radius: '0px',
    },
    input: {
      defaultSize: 'md' as const,
      radius: '0px',
    },
    card: {
      defaultVariant: 'basic' as const,
      radius: '0px',
    },
    modal: {
      defaultSize: 'md' as const,
      radius: '0px',
    },
  },
} as const;

export type DesignSystemConfig = typeof designSystem;
