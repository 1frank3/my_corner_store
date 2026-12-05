import { useContext } from 'react';

import { PosCartContext, type PosCartContextValue } from '@/store/PosCartContext';

export function usePosCart(): PosCartContextValue {
  const context = useContext(PosCartContext);
  if (!context) {
    throw new Error('usePosCart debe usarse dentro de un PosCartProvider.');
  }
  return context;
}
