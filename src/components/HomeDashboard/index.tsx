import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { useTheme } from '@/hooks/useTheme';
import { formatCurrency } from '@/utils/format';

import { CashStatusHeroCard } from './CashStatusHeroCard';
import { HomeHeader } from './HomeHeader';
import { QuickActionsGrid } from './QuickActionsGrid';
import { TodayMetricsCard } from './TodayMetricsCard';
import { useHomeDashboard } from './useHomeDashboard';

export function HomeDashboard() {
  const home = useHomeDashboard();
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  if (home.loading) {
    return <StateView mode="loading" title="Cargando resumen..." />;
  }

  const lowestProduct = home.stockAlerts.lowestProduct;
  const alertDetail = lowestProduct
    ? lowestProduct.stock <= 0
      ? `${lowestProduct.name} · Agotado`
      : `${lowestProduct.name} · Solo ${lowestProduct.stock} disponibles`
    : 'Revisa el catálogo de productos';

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <HomeHeader
        employeeName={home.activeEmployee.name}
        onPressSwitchUser={home.openSwitchModal}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={home.refreshing}
            onRefresh={home.refresh}
            tintColor={colors.accent}
          />
        }
      >
        <CashStatusHeroCard
          canAccessCash={home.permissions.canAccessCash}
          canSell={home.permissions.canSell}
          activeCash={home.activeCash}
          lowStockTotal={home.stockAlerts.totalAlerts}
          pendingReceptionCount={home.pendingReceptionCount}
        />

        {home.permissions.canSell ? (
          <TodayMetricsCard
            canViewReports={home.permissions.canViewReports}
            todayRevenue={home.todayRevenue}
            todaySalesCount={home.todaySalesCount}
            todayProfit={home.todayProfit}
            todayMargin={home.todayMargin}
          />
        ) : null}

        {home.stockAlerts.totalAlerts > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(tabs)/products')}
            style={({ pressed }) => [
              styles.alertCard,
              {
                backgroundColor: colors.warningSubtle,
                borderColor: colors.warningBorder,
                borderWidth: sizes.borderWidth,
                borderRadius: radius.lg,
              },
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.alertIconBox,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.warningBorder,
                  borderWidth: sizes.borderWidth,
                  borderRadius: radius.md,
                },
              ]}
            >
              <Ionicons name="warning-outline" size={20} color={colors.warningText} />
            </View>

            <View style={styles.alertBody}>
              <Text
                style={[
                  styles.alertTitle,
                  typography.tabularNumbers,
                  { color: colors.ink },
                ]}
              >
                {home.stockAlerts.out > 0 && home.stockAlerts.low > 0
                  ? `${home.stockAlerts.out} agotado(s) y ${home.stockAlerts.low} con stock bajo`
                  : home.stockAlerts.out > 0
                    ? `${home.stockAlerts.out} producto(s) agotado(s)`
                    : `${home.stockAlerts.low} producto(s) con stock bajo`}
              </Text>
              <Text
                style={[styles.alertSub, typography.tabularNumbers, { color: colors.inkSecondary }]}
                numberOfLines={1}
              >
                {alertDetail}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.inkSecondary} />
          </Pressable>
        ) : null}

        {home.permissions.canCreatePurchases && home.pendingDebtTotal > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/purchases')}
            style={({ pressed }) => [
              styles.debtStrip,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: sizes.borderWidth,
                borderRadius: radius.md,
              },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="wallet-outline" size={18} color={colors.secondary} />
            <Text
              style={[
                styles.debtText,
                typography.tabularNumbers,
                { color: colors.ink },
              ]}
            >
              Pendiente a proveedores: {formatCurrency(home.pendingDebtTotal)}
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.inkMuted} />
          </Pressable>
        ) : null}

        <QuickActionsGrid actions={home.quickActions} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {},
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  alertIconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBody: {
    flex: 1,
    gap: 2,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  alertSub: {
    fontSize: 12,
  },
  debtStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  debtText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.84,
  },
});
