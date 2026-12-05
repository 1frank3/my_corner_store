import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useCatalog } from '@/hooks/useCatalog';
import { listMovements } from '@/services/inventory/movementsService';
import type { InventoryMovement } from '@/types/inventory';

export function useProductKardex(productId: number) {
  const db = useSQLiteContext();
  const { loading: catalogLoading, getProductFromCache } = useCatalog();

  const product = getProductFromCache(productId);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loadingMovements, setLoadingMovements] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMovements = useCallback(async () => {
    try {
      const rows = await listMovements(db, { productId });
      setMovements(rows);
      setError(null);
    } catch {
      setError('No se pudo cargar el historial del producto.');
    } finally {
      setLoadingMovements(false);
    }
  }, [db, productId]);

  useFocusEffect(
    useCallback(() => {
      void loadMovements();
    }, [loadMovements])
  );

  return {
    product,
    movements,
    loading: catalogLoading || loadingMovements,
    notFound: !catalogLoading && !product,
    error,
    refreshMovements: loadMovements,
  };
}
