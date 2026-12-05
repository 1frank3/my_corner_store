import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PAYMENT_METHOD_LABELS, SALE_STATUS_LABELS } from '@/constants/sales';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Sale } from '@/types/sales';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface SaleRowProps {
  sale: Sale;
  onPress: (sale: Sale) => void;
}

export function SaleRow({ sale, onPress }: SaleRowProps) {
  const isCancelled = sale.status === 'cancelled';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Venta número ${sale.id}, ${formatCurrency(sale.totalAmount)}`}
      onPress={() => onPress(sale)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={styles.leftColumn}>
        <Text style={[styles.title, isCancelled && styles.cancelledText]}>
          Venta #{sale.id} · {PAYMENT_METHOD_LABELS[sale.paymentMethod]}
        </Text>
        <Text style={styles.meta}>
          {formatDateTime(sale.createdAt)} · {sale.itemCount}{' '}
          {sale.itemCount === 1 ? 'unidad' : 'unidades'} · {sale.employeeName}
        </Text>
      </View>

      <View style={styles.rightCluster}>
        <View style={styles.rightColumn}>
          <Text style={[styles.total, isCancelled && styles.cancelledText]}>
            {formatCurrency(sale.totalAmount)}
          </Text>

          {isCancelled ? (
            <View style={styles.cancelTag}>
              <Text style={styles.cancelTagText}>{SALE_STATUS_LABELS.cancelled}</Text>
            </View>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.inkMuted} />
      </View>
    </Pressable>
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
  rowPressed: {
    backgroundColor: colors.surfaceSubtle,
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rightColumn: {
    alignItems: 'flex-end',
    gap: 2,
  },
  total: {
    ...typography.sectionTitle,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  cancelledText: {
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  cancelTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerSubtle,
  },
  cancelTagText: {
    ...typography.micro,
    color: colors.danger,
  },
});
