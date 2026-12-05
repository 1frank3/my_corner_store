import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { getCashOverview } from '@/services/cash/cashService';
import { listPurchases } from '@/services/purchases/purchasesService';
import { getBusinessReport } from '@/services/reports/reportsService';
import { listSales } from '@/services/sales/salesService';
import { getProductStockStatus, type Product } from '@/types/catalog';
import type { CashSessionDetail } from '@/types/cash';
import { isTodayIso, roundCurrency } from '@/utils/format';

export interface HomeQuickAction {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  variant: 'accent' | 'dark' | 'subtle';
  onPress: () => void;
}

export function useHomeDashboard() {
  const db = useSQLiteContext();
  const { activeEmployee, permissions, openSwitchModal } = useAuth();
  const { products } = useCatalog();

  const [activeCash, setActiveCash] = useState<CashSessionDetail | null>(null);
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [todaySalesCount, setTodaySalesCount] = useState(0);
  const [todayProfit, setTodayProfit] = useState(0);
  const [todayMargin, setTodayMargin] = useState(0);
  const [pendingReceptionCount, setPendingReceptionCount] = useState(0);
  const [pendingDebtTotal, setPendingDebtTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        }

        const [cashData, purchases, report, clerkSales] = await Promise.all([
          permissions.canAccessCash ? getCashOverview(db) : Promise.resolve(null),
          permissions.canReceivePurchases ? listPurchases(db) : Promise.resolve([]),
          permissions.canViewReports ? getBusinessReport(db, 'today') : Promise.resolve(null),
          !permissions.canViewAllSales && permissions.canSell
            ? listSales(db, { employeeId: activeEmployee.id })
            : Promise.resolve([]),
        ]);

        setActiveCash(cashData?.activeSession ?? null);

        if (report) {
          setTodayRevenue(report.salesProfit.revenue);
          setTodaySalesCount(report.salesProfit.salesCount);
          setTodayProfit(report.salesProfit.grossProfit);
          setTodayMargin(report.salesProfit.marginPercent);
        } else if (!permissions.canViewAllSales && permissions.canSell) {
          let sum = 0;
          let count = 0;
          for (const sale of clerkSales) {
            if (sale.status === 'completed' && isTodayIso(sale.createdAt)) {
              sum = roundCurrency(sum + sale.totalAmount);
              count += 1;
            }
          }
          setTodayRevenue(sum);
          setTodaySalesCount(count);
        }

        let pendingReceive = 0;
        let debt = 0;
        for (const p of purchases) {
          if (p.receptionStatus === 'pending') {
            pendingReceive += 1;
          }
          if (p.pendingAmount > 0) {
            debt = roundCurrency(debt + p.pendingAmount);
          }
        }
        setPendingReceptionCount(pendingReceive);
        setPendingDebtTotal(debt);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      activeEmployee.id,
      db,
      permissions.canAccessCash,
      permissions.canReceivePurchases,
      permissions.canSell,
      permissions.canViewAllSales,
      permissions.canViewReports,
    ]
  );

  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard])
  );

  const stockAlerts = useMemo(() => {
    let low = 0;
    let out = 0;
    let lowestProduct: Product | null = null;

    for (const product of products) {
      const status = getProductStockStatus(product);
      if (status !== 'normal') {
        if (status === 'out') {
          out += 1;
        } else {
          low += 1;
        }
        if (!lowestProduct || product.stock < lowestProduct.stock) {
          lowestProduct = product;
        }
      }
    }
    return { low, out, totalAlerts: low + out, lowestProduct };
  }, [products]);

  const quickActions = useMemo<HomeQuickAction[]>(() => {
    const actions: HomeQuickAction[] = [];

    if (permissions.canViewReports) {
      actions.push({
        id: 'reports',
        title: 'Reportes y ganancias',
        subtitle: 'Hoy, semana y mes',
        icon: 'bar-chart-outline',
        variant: 'accent',
        onPress: () => router.push('/reports'),
      });
    }

    if (permissions.canReceivePurchases) {
      actions.push({
        id: 'purchases',
        title: 'Compras y pedidos',
        subtitle:
          pendingReceptionCount > 0
            ? `${pendingReceptionCount} por recibir`
            : 'Entradas y abonos',
        icon: 'bag-handle-outline',
        variant: 'dark',
        onPress: () => router.push('/purchases'),
      });
    }

    if (permissions.canManageSuppliers) {
      actions.push({
        id: 'suppliers',
        title: 'Proveedores',
        subtitle: 'Contactos y saldos',
        icon: 'people-outline',
        variant: 'dark',
        onPress: () => router.push('/suppliers'),
      });
    }

    if (permissions.canManageEmployees) {
      actions.push({
        id: 'employees',
        title: 'Equipo y PINs',
        subtitle: 'Roles y actividad',
        icon: 'shield-checkmark-outline',
        variant: 'subtle',
        onPress: () => router.push('/employees'),
      });
    }

    if (permissions.canManageCatalog) {
      actions.push({
        id: 'categories',
        title: 'Categorías',
        subtitle: 'Organizar catálogo',
        icon: 'pricetags-outline',
        variant: 'subtle',
        onPress: () => router.push('/categories'),
      });
    }

    if (permissions.canAdjustInventory) {
      actions.push({
        id: 'adjust',
        title: 'Ajuste o merma',
        subtitle: 'Dañados y vencidos',
        icon: 'alert-circle-outline',
        variant: 'accent',
        onPress: () => router.push('/inventory/adjust'),
      });
    }

    if (!permissions.canManageEmployees && permissions.canSell) {
      actions.push({
        id: 'my-sales',
        title: 'Mis ventas',
        subtitle: `${todaySalesCount} registradas hoy`,
        icon: 'receipt-outline',
        variant: 'subtle',
        onPress: () => router.push('/(tabs)/sales'),
      });
    }

    return actions;
  }, [
    pendingReceptionCount,
    permissions.canAdjustInventory,
    permissions.canManageCatalog,
    permissions.canManageEmployees,
    permissions.canManageSuppliers,
    permissions.canReceivePurchases,
    permissions.canSell,
    permissions.canViewReports,
    todaySalesCount,
  ]);

  return {
    activeEmployee,
    permissions,
    activeCash,
    todayRevenue,
    todaySalesCount,
    todayProfit,
    todayMargin,
    pendingReceptionCount,
    pendingDebtTotal,
    stockAlerts,
    quickActions,
    loading,
    refreshing,
    openSwitchModal,
    refresh: () => void loadDashboard(true),
  };
}
