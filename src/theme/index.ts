import { darkColors } from './dark';
import { lightColors, type ThemeColors } from './light';
import { palette, radius, sizes, spacing, typography } from './tokens';

export interface AppTheme {
  mode: 'light' | 'dark';
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  sizes: typeof sizes;
  typography: typeof typography;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  isDark: false,
  colors: lightColors,
  spacing,
  radius,
  sizes,
  typography,
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  isDark: true,
  colors: darkColors,
  spacing,
  radius,
  sizes,
  typography,
};

export { darkColors, lightColors, palette, radius, sizes, spacing, typography };
export type { ThemeColors };
