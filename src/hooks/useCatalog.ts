import { useContext } from 'react';

import { CatalogContext, type CatalogContextValue } from '@/store/CatalogContext';

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog debe usarse dentro de un CatalogProvider.');
  }
  return context;
}
