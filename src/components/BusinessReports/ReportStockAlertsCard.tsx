import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { LowStockProduct } from '@/types/reports';

interface ReportStockAlertsCardProps {
  products: LowStockProduct[];
}

export function ReportStockAlertsCard({ products }: ReportStockAlertsCardProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, typography } = theme;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[typography.sectionTitle, styles.sectionTitle, { color: colors.ink }]}>
          Por agotarse o agotados
        </Text>
        {products.length > 0 ? (
          <View style={styles.attentionRow}>
            <View style={[styles.dot, { backgroundColor: colors.warning }]} />
            <Text style={[typography.caption, { color: colors.warningText, fontWeight: '600' }]}>
              Stock crítico
            </Text>
          </View>
        ) : null}
      </View>

      {products.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: sizes.borderWidth,
              borderRadius: radius.lg,
            },
          ]}
        >
          <Text style={[typography.body, { color: colors.inkSecondary }]}>
            Todos los productos tienen existencias sobre su mínimo.
          </Text>
        </View>
      ) : (
        <View style={styles.cardsStack}>
          {products.map((item) => {
            const isOut = item.stock <= 0;
            const barColor = isOut ? colors.danger : colors.warning;
            const pillBg = isOut ? colors.dangerSubtle : colors.warningSubtle;
            const pillText = isOut ? colors.danger : colors.warningText;
            const pillBorder = isOut ? colors.danger : colors.warningBorder;
            const ratio =
              item.minStock > 0
                ? Math.max(0.06, Math.min(1, item.stock / (item.minStock * 2)))
                : isOut
                  ? 0
                  : 0.5;

            return (
              <View
                key={item.productId}
                style={[
                  styles.alertCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: sizes.borderWidth,
                    borderLeftWidth: 4,
                    borderLeftColor: barColor,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <View style={styles.leftColumn}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: '/product/[id]',
                        params: { id: String(item.productId) },
                      })
                    }
                  >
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
                      {item.categoryName} · Mínimo: {item.minStock}
                    </Text>
                  </Pressable>

                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: colors.surfaceSubtle, borderRadius: radius.full },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${isOut ? 0 : Math.round(ratio * 100)}%`,
                          backgroundColor: barColor,
                          borderRadius: radius.full,
                        },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.rightColumn}>
                  <View
                    style={[
                      styles.stockPill,
                      {
                        backgroundColor: pillBg,
                        borderColor: pillBorder,
                        borderWidth: isOut ? 0 : 1,
                        borderRadius: radius.full,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        typography.tabularNumbers,
                        { color: pillText, fontWeight: '700' },
                      ]}
                    >
                      {isOut ? 'Agotado' : `${item.stock} disp.`}
                    </Text>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    hitSlop={6}
                    onPress={() => router.push('/purchases/new')}
                    style={({ pressed }) => [pressed && styles.pressed]}
                  >
                    <Text style={[styles.restockLink, { color: colors.accentText }]}>
                      Reabastecer
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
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
  attentionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  emptyCard: {
    padding: 16,
  },
  cardsStack: {
    gap: 10,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  leftColumn: {
    flex: 1,
    gap: 8,
  },
  progressTrack: {
    height: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  rightColumn: {
    alignItems: 'flex-end',
    gap: 6,
  },
  stockPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  restockLink: {
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.72,
  },
});
