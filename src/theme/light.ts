import { palette } from './tokens';

export interface ThemeColors {
  mode: 'light' | 'dark';
  canvas: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  borderStrong: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;

  // Brand & Hero Card
  heroSurface: string;
  heroSurfaceSecondary: string;
  heroBorder: string;
  heroInk: string;
  heroInkMuted: string;
  heroCtaBg: string;
  heroCtaText: string;

  // Fintech Accent
  accent: string;
  accentText: string;
  accentSubtle: string;
  accentBorder: string;
  onAccent: string;

  // Semantic Aliases
  primary: string;
  primaryPressed: string;
  primarySubtle: string;
  onPrimary: string;
  secondary: string;
  secondaryPressed: string;
  secondarySubtle: string;
  onSecondary: string;

  // Semantic Status
  success: string;
  successText: string;
  successSubtle: string;
  warning: string;
  warningText: string;
  warningSubtle: string;
  warningBorder: string;
  danger: string;
  dangerSubtle: string;
}

export const lightColors: ThemeColors = {
  mode: 'light',
  canvas: palette.bgLight,
  surface: palette.surfaceLight,
  surfaceSubtle: palette.surfaceMutedLight,
  border: palette.borderLight,
  borderStrong: palette.borderStrongLight,
  ink: palette.textPrimaryLight,
  inkSecondary: palette.textSecondaryLight,
  inkMuted: palette.textMutedLight,

  heroSurface: palette.brandPrimary,
  heroSurfaceSecondary: palette.brandSecondaryDark,
  heroBorder: palette.brandPrimary,
  heroInk: '#FFFFFF',
  heroInkMuted: '#C7C1E3',
  heroCtaBg: '#FFFFFF',
  heroCtaText: palette.brandPrimary,

  accent: palette.accentLight,
  accentText: palette.accentLight,
  accentSubtle: palette.accentSoftLight,
  accentBorder: palette.accentSoftLightAlt,
  onAccent: '#FFFFFF',

  primary: palette.brandPrimary,
  primaryPressed: '#231952',
  primarySubtle: palette.accentSoftLight,
  onPrimary: '#FFFFFF',
  secondary: palette.accentLight,
  secondaryPressed: '#5835E5',
  secondarySubtle: palette.accentSoftLight,
  onSecondary: '#FFFFFF',

  success: palette.success,
  successText: palette.successTextLight,
  successSubtle: palette.successBgLight,
  warning: palette.warning,
  warningText: palette.warningTextLight,
  warningSubtle: palette.warningBgLight,
  warningBorder: palette.warningBorderLight,
  danger: palette.dangerLight,
  dangerSubtle: palette.dangerBgLight,
};
