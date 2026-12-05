import { StyleSheet, Text, View } from 'react-native';

import {
  PAYMENT_STATUS_LABELS,
  RECEPTION_STATUS_LABELS,
} from '@/constants/purchases';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { PurchaseDetail } from '@/types/purchases';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface PurchaseDetailHeaderProps {
  purchase: PurchaseDetail;
}

export function PurchaseDetailHeader({ purchase }: PurchaseDetailHeaderProps) {
  const isPendingReception = purchase.receptionStatus === 'pending';
  const hasPendingBalance = purchase.pendingAmount > 0;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.title}>Compra #{purchase.id}</Text>
          <Text style={styles.supplier}>{purchase.supplierNameSnapshot}</Text>
          <Text style={styles.date}>{formatDateTime(purchase.createdAt)}</Text>
        </View>

        {isPendingReception ? (
          <View style={styles.warningTag}>
            <Text style={styles.warningTagText}>
              {RECEPTION_STATUS_LABELS.pending}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.summaryRows}>
        <View style={styles.summaryRow}>
          <Text style={styles.label}>Recepción</Text>
          <Text style={styles.value}>
            {RECEPTION_STATUS_LABELS[purchase.receptionStatus]}
            {purchase.receivedAt ? ` · ${formatDateTime(purchase.receivedAt)}` : ''}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Estado de pago</Text>
          <Text style={[styles.value, hasPendingBalance && styles.warningValue]}>
            {PAYMENT_STATUS_LABELS[purchase.paymentStatus]}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(purchase.totalAmount)}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.label}>Pagado</Text>
          <Text style={styles.value}>{formatCurrency(purchase.paidAmount)}</Text>
        </View>

        {hasPendingBalance ? (
          <View style={styles.summaryRow}>
            <Text style={styles.label}>Saldo pendiente</Text>
            <Text style={[styles.value, styles.warningValue]}>
              {formatCurrency(purchase.pendingAmount)}
            </Text>
          </View>
        ) : null}
      </View>

      {purchase.notes ? (
        <Text style={styles.notes}>Nota: {purchase.notes}</Text>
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
  supplier: {
    ...typography.bodyMedium,
    color: colors.secondary,
  },
  date: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  warningTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.sm,
    backgroundColor: colors.warningSubtle,
  },
  warningTagText: {
    ...typography.micro,
    color: colors.warning,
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
    gap: spacing.sm,
  },
  label: {
    ...typography.body,
    color: colors.inkSecondary,
  },
  value: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
    textAlign: 'right',
    flexShrink: 1,
  },
  warningValue: {
    color: colors.warning,
  },
  totalValue: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  notes: {
    ...typography.caption,
    color: colors.inkSecondary,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.xs,
  },
});
