import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { listPurchases } from '@/services/purchases/purchasesService';
import type { Purchase, PurchasesListFilter } from '@/types/purchases';
import { normalizeName, roundCurrency } from '@/utils/format';

export function usePurchasesList() {
  const db = useSQLiteContext();

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<PurchasesListFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadPurchases = useCallback(async () => {
    try {
      const rows = await listPurchases(db);
      setPurchases(rows);
      setError(null);
    } catch {
      setError('No se pudo cargar el listado de compras.');
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void loadPurchases();
    }, [loadPurchases])
  );

  const summary = useMemo(() => {
    let pendingReceptionCount = 0;
    let totalPendingDebt = 0;

    for (const purchase of purchases) {
      if (purchase.receptionStatus === 'pending') {
        pendingReceptionCount += 1;
      }
      if (purchase.pendingAmount > 0) {
        totalPendingDebt = roundCurrency(totalPendingDebt + purchase.pendingAmount);
      }
    }

    return { pendingReceptionCount, totalPendingDebt };
  }, [purchases]);

  const filteredPurchases = useMemo(() => {
    const query = normalizeName(searchQuery);

    return purchases.filter((purchase) => {
      if (
        filter === 'pending_reception' &&
        purchase.receptionStatus !== 'pending'
      ) {
        return false;
      }
      if (filter === 'unpaid' && purchase.pendingAmount <= 0) {
        return false;
      }
      if (query.length > 0) {
        const matchesId = String(purchase.id).includes(query);
        const matchesSupplier = normalizeName(
          purchase.supplierNameSnapshot
        ).includes(query);
        if (!matchesId && !matchesSupplier) {
          return false;
        }
      }
      return true;
    });
  }, [filter, purchases, searchQuery]);

  return {
    purchases,
    filteredPurchases,
    summary,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    refreshPurchases: loadPurchases,
  };
}
