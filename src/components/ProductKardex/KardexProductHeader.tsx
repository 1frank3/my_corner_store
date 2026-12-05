import { StyleSheet, Text, View } from 'react-native';

import { STOCK_STATUS_LABELS } from '@/constants/catalog';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import { getProductStockStatus, type Product } from '@/types/catalog';

interface KardexProductHeaderProps {
  product: Product;
}

export function KardexProductHeader({ product }: KardexProductHeaderProps) {
  const stockStatus = getProductStockStatus(product);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.category}>{product.categoryName}</Text>
        </View>

        {stockStatus !== 'normal' ? (
          <View
            style={[
              styles.alertTag,
              stockStatus === 'out' ? styles.alertOut : styles.alertLow,
            ]}
          >
            <Text
              style={[
                styles.alertText,
                stockStatus === 'out' ? styles.alertTextOut : styles.alertTextLow,
              ]}
            >
              {STOCK_STATUS_LABELS[stockStatus]}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Existencias actuales</Text>
          <Text style={styles.metricValue}>{product.stock}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Mínimo permitido</Text>
          <Text style={styles.metricValue}>{product.minStock}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleColumn: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.title,
    color: colors.ink,
  },
  category: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  alertTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  alertLow: {
    backgroundColor: colors.warningSubtle,
  },
  alertOut: {
    backgroundColor: colors.dangerSubtle,
  },
  alertText: {
    ...typography.micro,
  },
  alertTextLow: {
    color: colors.warning,
  },
  alertTextOut: {
    color: colors.danger,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  metric: {
    flex: 1,
    gap: 2,
  },
  divider: {
    width: sizes.borderWidth,
    height: 32,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  metricValue: {
    ...typography.display,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
});
