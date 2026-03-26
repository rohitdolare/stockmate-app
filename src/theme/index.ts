export const COLORS = {
  // Brand
  primary: '#818CF8',
  primaryDark: '#6366F1',
  primaryGlow: 'rgba(129, 140, 248, 0.3)',

  accent: '#38BDF8',
  accentGlow: 'rgba(56, 189, 248, 0.3)',

  success: '#34D399',
  successDark: '#059669',
  successGlow: 'rgba(52, 211, 153, 0.25)',

  danger: '#F87171',
  dangerDark: '#DC2626',
  dangerGlow: 'rgba(248, 113, 113, 0.25)',

  warning: '#FCD34D',
  warningDark: '#D97706',
  warningGlow: 'rgba(252, 211, 77, 0.25)',

  purple: '#C084FC',
  purpleDark: '#9333EA',
  purpleGlow: 'rgba(192, 132, 252, 0.25)',

  teal: '#2DD4BF',
  tealDark: '#0D9488',
  tealGlow: 'rgba(45, 212, 191, 0.25)',

  // Backgrounds
  background: '#080E1A',
  backgroundAlt: '#0D1528',

  // Glass surfaces
  surface: 'rgba(255, 255, 255, 0.05)',
  surfaceHigh: 'rgba(255, 255, 255, 0.09)',
  surfaceAlt: 'rgba(255, 255, 255, 0.07)',

  // Glass borders
  glassBorder: 'rgba(255, 255, 255, 0.09)',
  glassBorderBright: 'rgba(255, 255, 255, 0.18)',

  // Text
  text: '#F1F5F9',
  textSecondary: '#A0B0C8',
  textMuted: '#7B8FA6',

  // Misc
  border: 'rgba(255, 255, 255, 0.08)',
  divider: 'rgba(255, 255, 255, 0.05)',
  white: '#FFFFFF',
  black: '#000000',

  // Legacy light-mode compat aliases (glass-tinted)
  primaryLight: 'rgba(129, 140, 248, 0.15)',
  successLight: 'rgba(52, 211, 153, 0.15)',
  dangerLight: 'rgba(248, 113, 113, 0.15)',
  warningLight: 'rgba(252, 211, 77, 0.15)',
  purpleLight: 'rgba(192, 132, 252, 0.15)',
  tealLight: 'rgba(45, 212, 191, 0.15)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
};

export const GLOW = {
  primary: {
    shadowColor: '#818CF8',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  success: {
    shadowColor: '#34D399',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  danger: {
    shadowColor: '#F87171',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  teal: {
    shadowColor: '#2DD4BF',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  purple: {
    shadowColor: '#C084FC',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
};
