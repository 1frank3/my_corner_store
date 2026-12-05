import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { listMovements } from '@/services/inventory/movementsService';
import type { InventoryDirectionFilter, InventoryMovement } from '@/types/inventory';
import { normalizeName } from '@/utils/format';

export function useInventoryOverview() {
  const db = useSQLiteContext();

  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] =
    useState<InventoryDirectionFilter>('all');

  const loadMovements = useCallback(async () => {
    try {
      const rows = await listMovements(db);
      setMovements(rows);
      setError(null);
    } catch {
      setError('No se pudo cargar el historial de movimientos.');
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void loadMovements();
    }, [loadMovements])
  );

  const filteredMovements = useMemo(() => {
    const query = normalizeName(searchQuery);

    return movements.filter((item) => {
      if (directionFilter === 'in' && item.quantityDelta <= 0) {
        return false;
      }
      if (directionFilter === 'out' && item.quantityDelta >= 0) {
        return false;
      }

      if (query.length > 0) {
        const matchesProduct = normalizeName(item.productName).includes(query);
        const matchesReason = normalizeName(item.reason).includes(query);
        if (!matchesProduct && !matchesReason) {
          return false;
        }
      }

      return true;
    });
  }, [directionFilter, movements, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || directionFilter !== 'all';

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setDirectionFilter('all');
  }, []);

  return {
    movements,
    filteredMovements,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    directionFilter,
    setDirectionFilter,
    hasActiveFilters,
    clearFilters,
    refreshMovements: loadMovements,
  };
}
