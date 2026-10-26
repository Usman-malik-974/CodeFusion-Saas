/**
 * Centralized Color Palette for CodeFusion SaaS
 * 
 * Edit colors here to update them globally across the entire app.
 * Values are also synced to CSS variables in index.css so Tailwind classes
 * and JavaScript components stay 100% in sync.
 */

export const palette = {
  light: {
    bg: {
      primary: '#F8FAFC',       // Main app background (slate-50)
      secondary: '#FFFFFF',     // Cards, modal bodies, popups
      tertiary: '#F1F5F9',      // Toolbars, dock headers, sidebars
      input: '#F8FAFC',         // Form inputs, textareas
      hover: '#E2E8F0',         // List items hover, dropdown hover
      active: '#CBD5E1',        // Active pill / tab background
    },
    border: {
      primary: '#E2E8F0',       // Base borders, dividers (slate-200)
      secondary: '#CBD5E1',     // Active/hover borders (slate-300)
      focus: '#6366F1',         // Input focus ring (indigo-500)
    },
    text: {
      primary: '#0F172A',       // Headings, primary content (slate-900)
      secondary: '#475569',     // Paragraphs, descriptions (slate-600)
      muted: '#94A3B8',         // Metadata, placeholders, disabled (slate-400)
      inverse: '#FFFFFF',       // Text on dark / brand backgrounds
    },
    brand: {
      primary: '#4F46E5',       // Primary buttons, active highlights (indigo-600)
      hover: '#4338CA',         // Primary button hover (indigo-700)
      light: '#EEF2FF',         // Brand badge backgrounds (indigo-50)
      border: '#C7D2FE',        // Brand borders (indigo-200)
      text: '#FFFFFF',          // Text on brand elements
      ring: 'rgba(79, 70, 229, 0.25)',
    },
    status: {
      success: '#10B981',       // Passed test cases, active tags (emerald-500)
      successBg: '#ECFDF5',     // Emerald-50
      warning: '#F59E0B',       // TLE, alerts, ongoing warning (amber-500)
      warningBg: '#FFFBEB',     // Amber-50
      danger: '#EF4444',        // Errors, failed cases, delete (rose-500)
      dangerBg: '#FEF2F2',      // Rose-50
      info: '#3B82F6',          // Informational chips, hints (blue-500)
      infoBg: '#EFF6FF',        // Blue-50
    },
    monaco: 'light',
  },

  dark: {
    bg: {
      primary: '#0B0F17',       // Main app background (deep obsidian/slate)
      secondary: '#111827',     // Cards, modal bodies, popups (gray-900)
      tertiary: '#1A2234',      // Toolbars, dock headers, sidebars
      input: '#151D2C',         // Form inputs, textareas
      hover: '#1F293D',         // List items hover, dropdown hover
      active: '#27354E',        // Active pill / tab background
    },
    border: {
      primary: '#1E293B',       // Base borders, dividers (slate-800)
      secondary: '#334155',     // Active/hover borders (slate-700)
      focus: '#818CF8',         // Input focus ring (indigo-400)
    },
    text: {
      primary: '#F8FAFC',       // Headings, primary content (slate-50)
      secondary: '#CBD5E1',     // Paragraphs, descriptions (slate-300)
      muted: '#64748B',         // Metadata, placeholders, disabled (slate-500)
      inverse: '#0F172A',       // Text on bright/inverse elements
    },
    brand: {
      primary: '#6366F1',       // Primary buttons, active highlights (indigo-500)
      hover: '#4F46E5',         // Primary button hover (indigo-600)
      light: '#1E1B4B',         // Brand badge backgrounds (indigo-950)
      border: '#3730A3',        // Brand borders (indigo-800)
      text: '#FFFFFF',          // Text on brand elements
      ring: 'rgba(99, 102, 241, 0.35)',
    },
    status: {
      success: '#34D399',       // Passed test cases (emerald-400)
      successBg: '#064E3B',     // Emerald-900/50
      warning: '#FBBF24',       // TLE, alerts (amber-400)
      warningBg: '#78350F',     // Amber-900/50
      danger: '#F87171',        // Errors, failed cases (rose-400)
      dangerBg: '#7F1D1D',      // Rose-900/50
      info: '#60A5FA',          // Informational chips (blue-400)
      infoBg: '#1E3A8A',        // Blue-900/50
    },
    monaco: 'vs-dark',
  },
};

/**
 * Mapping of palette keys to CSS Custom Properties
 */
export const cssVariables = {
  '--bg-primary': (c) => c.bg.primary,
  '--bg-secondary': (c) => c.bg.secondary,
  '--bg-tertiary': (c) => c.bg.tertiary,
  '--bg-input': (c) => c.bg.input,
  '--bg-hover': (c) => c.bg.hover,
  '--bg-active': (c) => c.bg.active,

  '--border-primary': (c) => c.border.primary,
  '--border-secondary': (c) => c.border.secondary,
  '--border-focus': (c) => c.border.focus,

  '--text-primary': (c) => c.text.primary,
  '--text-secondary': (c) => c.text.secondary,
  '--text-muted': (c) => c.text.muted,
  '--text-inverse': (c) => c.text.inverse,

  '--brand-primary': (c) => c.brand.primary,
  '--brand-hover': (c) => c.brand.hover,
  '--brand-light': (c) => c.brand.light,
  '--brand-border': (c) => c.brand.border,
  '--brand-text': (c) => c.brand.text,
  '--brand-ring': (c) => c.brand.ring,

  '--status-success': (c) => c.status.success,
  '--status-success-bg': (c) => c.status.successBg,
  '--status-warning': (c) => c.status.warning,
  '--status-warning-bg': (c) => c.status.warningBg,
  '--status-danger': (c) => c.status.danger,
  '--status-danger-bg': (c) => c.status.dangerBg,
  '--status-info': (c) => c.status.info,
  '--status-info-bg': (c) => c.status.infoBg,
};

/**
 * Helper to apply the active palette CSS variables to the document root
 */
export const applyThemeVariables = (themeName) => {
  if (typeof document === 'undefined') return;
  const currentPalette = palette[themeName] || palette.light;
  const root = document.documentElement;

  Object.entries(cssVariables).forEach(([varName, getter]) => {
    root.style.setProperty(varName, getter(currentPalette));
  });
};
