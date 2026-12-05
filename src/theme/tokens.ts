export const palette = {
  // Light
  bgLight: '#F7F7FB',
  surfaceLight: '#FFFFFF',
  surfaceMutedLight: '#F1F0F8',
  borderLight: '#EBEAF2',
  borderStrongLight: '#D8D6E6',
  textPrimaryLight: '#181528',
  textSecondaryLight: '#68647E',
  textMutedLight: '#9692AD',

  // Dark
  bgDark: '#110F1D',
  surfaceDark: '#1A172B',
  surfaceMutedDark: '#231F38',
  borderDark: '#2A2542',
  borderStrongDark: '#3E3760',
  textPrimaryDark: '#F4F3FA',
  textSecondaryDark: '#9E99B8',
  textMutedDark: '#736E8D',

  // Brand & Fintech Accent
  brandPrimary: '#2F226B',
  brandPrimaryBorderDark: '#4B399E',
  brandSecondaryDark: '#3D2E82',
  accentLight: '#6C47FF',
  accentDark: '#9D84FF',
  accentSoftLight: '#F4F1FF',
  accentSoftLightAlt: '#EDE9FE',
  accentSoftDark: '#261E47',

  // Semantic
  success: '#10B981',
  successTextLight: '#047857',
  successBgLight: '#ECFDF5',
  successBgDark: '#122923',

  warning: '#F59E0B',
  warningTextLight: '#B45309',
  warningBgLight: '#FFFBEB',
  warningBorderLight: '#FDE68A',
  warningBgDark: '#261D12',
  warningBorderDark: '#5C431C',

  dangerLight: '#DC2626',
  dangerBgLight: '#FEF2F2',
  dangerDark: '#F87171',
  dangerBgDark: '#2B141A',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const sizes = {
  touchMin: 44,
  inputHeight: 48,
  buttonHeight: 48,
  primaryCtaHeight: 52,
  listRowMinHeight: 56,
  borderWidth: 1,
} as const;

export const typography = {
  hero: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 38,
  },
  display: {
    fontSize: 26,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    lineHeight: 14,
  },
  tabularNumbers: {
    fontVariant: ['tabular-nums'] as const,
  },
} as const;
