import { StyleSheet, Text, View } from 'react-native';

import { colors, sizes, spacing, typography } from '@/constants/theme';
import { formatCurrency } from '@/utils/format';

interface PurchaseDetailRowProps {
  title: string;
  subtitle: string;
  amount: number;
}

export function PurchaseDetailRow({
  title,
  subtitle,
  amount,
}: PurchaseDetailRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.leftColumn}>
        <Text style={styles.name}>{title}</Text>
        <Text style={styles.meta}>{subtitle}</Text>
      </View>
      <Text style={styles.amount}>{formatCurrency(amount)}</Text>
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
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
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
  amount: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
});
