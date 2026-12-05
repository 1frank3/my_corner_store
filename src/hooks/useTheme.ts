import { useContext } from 'react';

import { ThemeContext, type ThemeContextValue } from '@/store/ThemeContext';

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme debe usarse dentro de un ThemeProvider.');
  }
  return context;
}
