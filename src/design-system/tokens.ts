export const colors = {
  dark: {
    background: '#0A0C12',
    raised: '#11141C',
    glass: 'rgba(255,255,255,0.06)',
    glassStrong: 'rgba(255,255,255,0.10)',
    border: 'rgba(255,255,255,0.10)',
    text: '#F4F1EA',
    secondary: '#B8B4AA',
    tertiary: '#98958B',
    gold: '#E6C77A',
    goldSurface: '#E6C77A',
    goldPressed: '#CFAE5F',
    violet: '#8B7BFF',
    success: '#3DDC97',
    warning: '#FFB547',
    error: '#FF6B7A',
    dangerText: '#0A0C12',
    info: '#5BB8FF',
    onAccent: '#0A0C12',
  },
  light: {
    background: '#F7F4EE',
    raised: '#FFFFFF',
    glass: 'rgba(20,22,28,0.04)',
    glassStrong: 'rgba(20,22,28,0.07)',
    border: 'rgba(20,22,28,0.10)',
    text: '#14161C',
    secondary: '#4A4D57',
    tertiary: '#5A5E68',
    gold: '#7B570E',
    goldSurface: '#B8902F',
    goldPressed: '#9C7822',
    violet: '#5F4CC8',
    success: '#0F6B41',
    warning: '#8A5300',
    error: '#B42335',
    dangerText: '#FFFFFF',
    info: '#1A68A9',
    onAccent: '#0A0C12',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  card: 16,
  screen: 20,
  section: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 42 },
  h1: { fontSize: 28, lineHeight: 36 },
  h2: { fontSize: 22, lineHeight: 30 },
  h3: { fontSize: 18, lineHeight: 26 },
  bodyLarge: { fontSize: 17, lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 24 },
  bodySmall: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const;

export const fontWeights = {
  display: '700',
  h1: '700',
  h2: '700',
  h3: '600',
  bodyLarge: '400',
  body: '400',
  bodySmall: '400',
  caption: '500',
} as const;

/** Shared accessible button dimensions. Keep every interaction height at or above 48dp. */
export const buttonSizes = {
  large: { minHeight: 56, paddingHorizontal: spacing.xl },
  medium: { minHeight: 52, paddingHorizontal: spacing.xl },
  compact: { minHeight: 48, paddingHorizontal: spacing.md },
} as const;

/** Semantic theme-aware card surfaces used by shared learner UI components. */
export const cardSurfaces = {
  default: { background: 'glass', border: 'border', elevation: 'flat' },
  soft: { background: 'glassStrong', border: 'border', elevation: 'flat' },
  raised: { background: 'raised', border: 'border', elevation: 'raised' },
} as const;
