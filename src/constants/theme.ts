import {
  lightColors,
  radius,
  sizes,
  spacing,
  typography,
} from '@/theme';

export const colors = lightColors;
export { radius, sizes, spacing, typography };

export const theme = {
  colors: lightColors,
  spacing,
  radius,
  sizes,
  typography,
} as const;
