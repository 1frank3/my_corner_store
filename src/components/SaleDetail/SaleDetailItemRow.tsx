import { StyleSheet, Text, View } from 'react-native';

import { colors, sizes, spacing, typography } from '@/constants/theme';
import type { SaleItem } from '@/types/sales';
import { formatCurrency } from '@/utils/format';

interface SaleDetailItemRowProps {
  item: SaleItem;
}

export function SaleDetailItemRow({ item }: SaleDetailItemRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.leftColumn}>
        <Text style={styles.name}>{item.productNameSnapshot}</Text>
        <Text style={styles.meta}>
          {item.quantity} × {formatCurrency(item.unitPrice)}
        </Text>
      </View>

      <Text style={styles.subtotal}>{formatCurrency(item.subtotal)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.listRowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  subtotal: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
});
