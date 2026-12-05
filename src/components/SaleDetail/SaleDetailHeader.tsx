import { StyleSheet, Text, View } from 'react-native';

import { PAYMENT_METHOD_LABELS, SALE_STATUS_LABELS } from '@/constants/sales';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { SaleDetail } from '@/types/sales';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface SaleDetailHeaderProps {
  sale: SaleDetail;
}

export function SaleDetailHeader({ sale }: SaleDetailHeaderProps) {
  const isCancelled = sale.status === 'cancelled';

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.title}>Venta #{sale.id}</Text>
          <Text style={styles.date}>{formatDateTime(sale.createdAt)}</Text>
        </View>

        {isCancelled ? (
          <View style={styles.cancelTag}>
            <Text style={styles.cancelTagText}>{SALE_STATUS_LABELS.cancelled}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.summaryRows}>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Método de pago</Text>
          <Text style={styles.value}>{PAYMENT_METHOD_LABELS[sale.paymentMethod]}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Total</Text>
          <Text style={[styles.totalValue, isCancelled && styles.strikeText]}>
            {formatCurrency(sale.totalAmount)}
          </Text>
        </View>

        {sale.paymentMethod === 'cash' ? (
          <>
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Recibido</Text>
              <Text style={styles.value}>{formatCurrency(sale.amountReceived)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Vuelto</Text>
              <Text style={styles.value}>{formatCurrency(sale.changeAmount)}</Text>
            </View>
          </>
        ) : null}
      </View>

      {isCancelled ? (
        <View style={styles.cancelNotice}>
          <Text style={styles.cancelNoticeTitle}>
            Venta cancelada{sale.cancelledAt ? ` · ${formatDateTime(sale.cancelledAt)}` : ''}
          </Text>
          <Text style={styles.cancelNoticeReason}>
            Motivo: {sale.cancelReason ?? 'Sin especificar'}. Los productos fueron devueltos al inventario.
          </Text>
        </View>
      ) : null}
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
  title: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  date: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  cancelTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerSubtle,
  },
  cancelTagText: {
    ...typography.micro,
    color: colors.danger,
  },
  summaryRows: {
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    ...typography.body,
    color: colors.inkSecondary,
  },
  value: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  totalValue: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  strikeText: {
    color: colors.inkMuted,
    textDecorationLine: 'line-through',
  },
  cancelNotice: {
    backgroundColor: colors.dangerSubtle,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 2,
  },
  cancelNoticeTitle: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.danger,
    fontWeight: '600',
  },
  cancelNoticeReason: {
    ...typography.caption,
    color: colors.danger,
  },
});
