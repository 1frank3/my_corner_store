import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { PAYMENT_METHOD_LABELS } from '@/constants/sales';
import { useAuth } from '@/hooks/useAuth';
import { listSales } from '@/services/sales/salesService';
import type { Sale, SalesHistoryFilter } from '@/types/sales';
import { isTodayIso, normalizeName, roundCurrency } from '@/utils/format';

export function useSalesHistory() {
  const db = useSQLiteContext();
  const { activeEmployee, permissions } = useAuth();

  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<SalesHistoryFilter>('today');
  const [searchQuery, setSearchQuery] = useState('');

  const loadSales = useCallback(async () => {
    try {
      const rows = await listSales(db, {
        employeeId: permissions.canViewAllSales ? undefined : activeEmployee.id,
      });
      setSales(rows);
      setError(null);
    } catch {
      setError('No se pudo cargar el historial de ventas.');
    } finally {
      setLoading(false);
    }
  }, [activeEmployee.id, db, permissions.canViewAllSales]);

  useFocusEffect(
    useCallback(() => {
      void loadSales();
    }, [loadSales])
  );

  const todaySummary = useMemo(() => {
    let completedCount = 0;
    let totalToday = 0;

    for (const sale of sales) {
      if (sale.status === 'completed' && isTodayIso(sale.createdAt)) {
        completedCount += 1;
        totalToday = roundCurrency(totalToday + sale.totalAmount);
      }
    }

    return { completedCount, totalToday };
  }, [sales]);

  const filteredSales = useMemo(() => {
    const query = normalizeName(searchQuery);

    return sales.filter((sale) => {
      if (filter === 'today' && !isTodayIso(sale.createdAt)) {
        return false;
      }
      if (filter === 'cancelled' && sale.status !== 'cancelled') {
        return false;
      }
      if (query.length > 0) {
        const matchesId = String(sale.id).includes(query);
        const matchesEmployee = normalizeName(sale.employeeName).includes(query);
        const matchesMethod = normalizeName(
          PAYMENT_METHOD_LABELS[sale.paymentMethod]
        ).includes(query);
        if (!matchesId && !matchesEmployee && !matchesMethod) {
          return false;
        }
      }
      return true;
    });
  }, [filter, sales, searchQuery]);

  return {
    sales,
    filteredSales,
    todaySummary,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    refreshSales: loadSales,
  };
}
