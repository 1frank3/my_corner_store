import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { TopProductStat } from '@/types/reports';
import { formatCurrency } from '@/utils/format';

interface ReportTopProductsCardProps {
  products: TopProductStat[];
}

export function ReportTopProductsCard({ products }: ReportTopProductsCardProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, typography } = theme;

  const maxUnits = products.reduce(
    (max, item) => (item.unitsSold > max ? item.unitsSold : max),
    0
  );

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[typography.sectionTitle, styles.sectionTitle, { color: colors.ink }]}>
          Productos más vendidos
        </Text>
        <Text style={[typography.caption, { color: colors.inkMuted }]}>
          Por unidades
        </Text>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.lg,
          },
        ]}
      >
        {products.length === 0 ? (
          <Text style={[typography.body, styles.emptyText, { color: colors.inkSecondary }]}>
            No hay ventas registradas en este período.
          </Text>
        ) : (
          products.map((item, index) => {
            const isLast = index === products.length - 1;
            const ratio =
              maxUnits > 0 ? Math.max(0.12, item.unitsSold / maxUnits) : 0;

            return (
              <Pressable
                key={item.productId}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/inventory/product/[id]',
                    params: { id: String(item.productId) },
                  })
                }
                style={({ pressed }) => [
                  styles.itemRow,
                  !isLast && {
                    borderBottomWidth: sizes.borderWidth,
                    borderBottomColor: colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.topRow}>
                  <View
                    style={[
                      styles.rankBadge,
                      {
                        backgroundColor: colors.accentSubtle,
                        borderColor: colors.accentBorder,
                        borderWidth: sizes.borderWidth,
                        borderRadius: radius.sm,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rankText,
                        typography.tabularNumbers,
                        { color: colors.ink },
                      ]}
                    >
                      #{index + 1}
                    </Text>
                  </View>

                  <View style={styles.infoCol}>
                    <Text
                      style={[typography.bodyMedium, { color: colors.ink }]}
                      numberOfLines={1}
                    >
                      {item.productName}
                    </Text>
                    <Text
                      style={[
                        typography.caption,
                        typography.tabularNumbers,
                        { color: colors.inkSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {item.unitsSold} vendida(s) ·{' '}
                      <Text style={{ color: colors.successText, fontWeight: '600' }}>
                        Ganancia {formatCurrency(item.grossProfit)}
                      </Text>
                    </Text>
                  </View>

                  <Text
                    style={[
                      typography.bodyMedium,
                      typography.tabularNumbers,
                      { color: colors.ink },
                    ]}
                  >
                    {formatCurrency(item.revenue)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.barTrack,
                    { backgroundColor: colors.surfaceSubtle, borderRadius: radius.full },
                  ]}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.round(ratio * 100)}%`,
                        backgroundColor: colors.accent,
                        borderRadius: radius.full,
                      },
                    ]}
                  />
                </View>
              </Pressable>
            );
          })
        )}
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
  card: {
    overflow: 'hidden',
  },
  emptyText: {
    padding: 16,
  },
  itemRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rankBadge: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  barTrack: {
    height: 5,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
  },
  pressed: {
    opacity: 0.78,
  },
});
