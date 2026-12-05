import type { ThemeColors } from './light';
import { palette } from './tokens';

export const darkColors: ThemeColors = {
  mode: 'dark',
  canvas: palette.bgDark,
  surface: palette.surfaceDark,
  surfaceSubtle: palette.surfaceMutedDark,
  border: palette.borderDark,
  borderStrong: palette.borderStrongDark,
  ink: palette.textPrimaryDark,
  inkSecondary: palette.textSecondaryDark,
  inkMuted: palette.textMutedDark,

  heroSurface: palette.brandPrimary,
  heroSurfaceSecondary: palette.surfaceMutedDark,
  heroBorder: palette.brandPrimaryBorderDark,
  heroInk: palette.textPrimaryDark,
  heroInkMuted: '#C4BEE2',
  heroCtaBg: palette.textPrimaryDark,
  heroCtaText: palette.brandPrimary,

  accent: palette.accentDark,
  accentText: palette.accentDark,
  accentSubtle: palette.accentSoftDark,
  accentBorder: palette.brandPrimaryBorderDark,
  onAccent: palette.bgDark,

  primary: palette.accentDark,
  primaryPressed: '#8366F5',
  primarySubtle: palette.accentSoftDark,
  onPrimary: palette.bgDark,
  secondary: palette.surfaceMutedDark,
  secondaryPressed: '#2E2949',
  secondarySubtle: palette.accentSoftDark,
  onSecondary: palette.textPrimaryDark,

  success: palette.success,
  successText: palette.success,
  successSubtle: palette.successBgDark,
  warning: palette.warning,
  warningText: palette.warning,
  warningSubtle: palette.warningBgDark,
  warningBorder: palette.warningBorderDark,
  danger: palette.dangerDark,
  dangerSubtle: palette.dangerBgDark,
};
