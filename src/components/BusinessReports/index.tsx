import { router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { useTheme } from '@/hooks/useTheme';
import { formatShortDate } from '@/utils/format';

import { ReportFinancialCard } from './ReportFinancialCard';
import { type ReportListItem, ReportListSection } from './ReportListSection';
import { ReportPeriodSelector } from './ReportPeriodSelector';
import { ReportPurchasesCard } from './ReportPurchasesCard';
import { ReportStockAlertsCard } from './ReportStockAlertsCard';
import { ReportTopProductsCard } from './ReportTopProductsCard';
import { useBusinessReports } from './useBusinessReports';

export function BusinessReports() {
  const reports = useBusinessReports();
  const { theme } = useTheme();
  const { colors, spacing, typography } = theme;

  if (reports.loading && !reports.report) {
    return <StateView mode="loading" title="Calculando reportes..." />;
  }

  if (reports.error && !reports.report) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={reports.error}
        actionLabel="Reintentar"
        onAction={reports.refresh}
      />
    );
  }

  const data = reports.report;
  if (!data) {
    return null;
  }

  const slowMovingItems: ReportListItem[] = data.slowMovingProducts.map((item) => ({
    id: item.productId,
    title: item.productName,
    subtitle: item.lastSoldAt
      ? `Última venta: ${formatShortDate(item.lastSoldAt)}`
      : 'Sin ventas registradas',
    valueText: `${item.stock} u.`,
    onPress: () =>
      router.push({
        pathname: '/inventory/product/[id]',
        params: { id: String(item.productId) },
      }),
  }));

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={[
        styles.content,
        { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={reports.refreshing}
          onRefresh={reports.refresh}
          tintColor={colors.accent}
        />
      }
    >
      <Text style={[typography.caption, { color: colors.inkSecondary }]}>
        Balance, margen e inventario
      </Text>

      <ReportPeriodSelector
        period={reports.period}
        onSelectPeriod={reports.selectPeriod}
      />

      <ReportFinancialCard
        metrics={data.salesProfit}
        activeCashExpected={data.activeCashExpected}
      />

      <ReportPurchasesCard summary={data.purchasesSummary} />

      <ReportTopProductsCard products={data.topProducts} />

      <ReportStockAlertsCard products={data.lowStockProducts} />

      <ReportListSection
        title="Baja rotación (30 días sin venta)"
        emptyMessage="Todos los productos con inventario han tenido movimiento reciente."
        items={slowMovingItems}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {},
});
