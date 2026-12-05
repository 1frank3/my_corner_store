import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { SalesProfitMetrics } from '@/types/reports';
import { formatCurrency } from '@/utils/format';

interface ReportFinancialCardProps {
  metrics: SalesProfitMetrics;
  activeCashExpected: number | null;
}

export function ReportFinancialCard({
  metrics,
  activeCashExpected,
}: ReportFinancialCardProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  const isPositiveProfit = metrics.grossProfit >= 0;
  const clampedProfitPct = Math.max(0, Math.min(100, metrics.marginPercent));
  const costPct = metrics.revenue > 0 ? Math.max(0, 100 - clampedProfitPct) : 0;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[typography.sectionTitle, styles.sectionTitle, { color: colors.ink }]}>
          Ventas y ganancia bruta
        </Text>
        <View
          style={[
            styles.turnoPill,
            {
              backgroundColor: colors.accentSubtle,
              borderColor: colors.accentBorder,
              borderWidth: sizes.borderWidth,
              borderRadius: radius.sm,
            },
          ]}
        >
          <Text style={[styles.turnoText, { color: colors.accentText }]}>
            {activeCashExpected !== null ? 'Turno actual' : 'Resumen'}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.xl,
            padding: spacing.md,
          },
        ]}
      >
        <View style={styles.heroRow}>
          <View style={styles.heroMetric}>
            <Text style={[typography.caption, { color: colors.inkSecondary }]}>
              Total vendido
            </Text>
            <Text
              style={[
                typography.display,
                typography.tabularNumbers,
                { color: colors.ink },
              ]}
            >
              {formatCurrency(metrics.revenue)}
            </Text>
          </View>

          <View
            style={[
              styles.salesBadge,
              {
                backgroundColor: colors.accentSubtle,
                borderColor: colors.accentBorder,
                borderWidth: sizes.borderWidth,
                borderRadius: radius.md,
              },
            ]}
          >
            <Text style={[styles.salesBadgeLabel, { color: colors.accentText }]}>
              VENTAS
            </Text>
            <Text
              style={[
                typography.sectionTitle,
                typography.tabularNumbers,
                styles.salesBadgeCount,
                { color: colors.ink },
              ]}
            >
              {metrics.salesCount}
            </Text>
          </View>
        </View>

        <View style={styles.ratioSection}>
          <View style={styles.ratioLabels}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.heroSurface }]} />
              <Text
                style={[
                  typography.caption,
                  typography.tabularNumbers,
                  { color: colors.ink },
                ]}
              >
                Costo ({costPct}%)
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
              <Text
                style={[
                  typography.caption,
                  typography.tabularNumbers,
                  { color: colors.accentText, fontWeight: '600' },
                ]}
              >
                Ganancia ({clampedProfitPct}%)
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.ratioTrack,
              { backgroundColor: colors.surfaceSubtle, borderRadius: radius.full },
            ]}
          >
            {metrics.revenue > 0 ? (
              <>
                <View
                  style={[
                    styles.ratioFill,
                    {
                      flex: Math.max(costPct, 1),
                      backgroundColor: colors.heroSurface,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.ratioFill,
                    {
                      flex: Math.max(clampedProfitPct, 1),
                      backgroundColor: colors.accent,
                    },
                  ]}
                />
              </>
            ) : null}
          </View>
        </View>

        <View style={[styles.breakdown, { borderTopColor: colors.border }]}>
          <View style={styles.line}>
            <Text style={[typography.caption, { color: colors.inkSecondary }]}>
              Costo de productos vendidos
            </Text>
            <Text
              style={[
                typography.bodyMedium,
                typography.tabularNumbers,
                { color: colors.ink },
              ]}
            >
              {formatCurrency(metrics.costOfGoods)}
            </Text>
          </View>

          <View style={styles.line}>
            <Text style={[typography.caption, { color: colors.inkSecondary }]}>
              En efectivo / transferencia
            </Text>
            <Text
              style={[
                typography.caption,
                typography.tabularNumbers,
                { color: colors.inkSecondary },
              ]}
            >
              {formatCurrency(metrics.cashRevenue)} ·{' '}
              {formatCurrency(metrics.transferRevenue)}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.profitBox,
            {
              backgroundColor: isPositiveProfit
                ? colors.accentSubtle
                : colors.dangerSubtle,
              borderColor: isPositiveProfit ? colors.accentBorder : colors.danger,
              borderWidth: sizes.borderWidth,
              borderRadius: radius.lg,
            },
          ]}
        >
          <View style={styles.profitLeft}>
            <View style={styles.profitTitleRow}>
              <View
                style={[
                  styles.legendDot,
                  {
                    backgroundColor: isPositiveProfit ? colors.success : colors.danger,
                  },
                ]}
              />
              <Text
                style={[
                  typography.bodyMedium,
                  {
                    color: isPositiveProfit ? colors.ink : colors.danger,
                  },
                ]}
              >
                Ganancia aproximada
              </Text>
            </View>
            <Text
              style={[
                typography.caption,
                typography.tabularNumbers,
                {
                  color: isPositiveProfit ? colors.inkSecondary : colors.danger,
                },
              ]}
            >
              Margen {metrics.marginPercent}% (venta menos costo)
            </Text>
          </View>

          <View style={styles.profitRight}>
            <Text
              style={[
                typography.title,
                typography.tabularNumbers,
                { color: isPositiveProfit ? colors.ink : colors.danger },
              ]}
            >
              {formatCurrency(metrics.grossProfit)}
            </Text>
            <View
              style={[
                styles.netPill,
                {
                  backgroundColor: isPositiveProfit
                    ? colors.successSubtle
                    : colors.dangerSubtle,
                  borderRadius: radius.sm,
                },
              ]}
            >
              <Text
                style={[
                  styles.netPillText,
                  typography.tabularNumbers,
                  { color: isPositiveProfit ? colors.successText : colors.danger },
                ]}
              >
                {metrics.marginPercent >= 0 ? `+${metrics.marginPercent}%` : `${metrics.marginPercent}%`} neto
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/cash')}
          style={({ pressed }) => [
            styles.cashRow,
            { borderTopColor: colors.border },
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.cashLeft}>
            <Ionicons name="wallet-outline" size={16} color={colors.inkSecondary} />
            <Text style={[typography.caption, { color: colors.inkSecondary }]}>
              Efectivo esperado en caja ahora
            </Text>
          </View>
          <Text
            style={[
              typography.bodyMedium,
              typography.tabularNumbers,
              { color: colors.ink },
            ]}
          >
            {activeCashExpected !== null
              ? formatCurrency(activeCashExpected)
              : 'Caja cerrada'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontWeight: '700',
  },
  turnoPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  turnoText: {
    fontSize: 11,
    fontWeight: '600',
  },
  card: {
    gap: 14,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroMetric: {
    flex: 1,
    gap: 2,
  },
  salesBadge: {
    minWidth: 68,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 2,
  },
  salesBadgeLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  salesBadgeCount: {
    fontWeight: '700',
  },
  ratioSection: {
    gap: 6,
  },
  ratioLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  ratioTrack: {
    height: 8,
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  ratioFill: {
    height: '100%',
  },
  breakdown: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 8,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  profitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  profitLeft: {
    flex: 1,
    gap: 2,
  },
  profitTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profitRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  netPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  netPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cashRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 8,
  },
  cashLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pressed: {
    opacity: 0.78,
  },
});
