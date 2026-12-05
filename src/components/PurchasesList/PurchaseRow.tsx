import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RECEPTION_STATUS_LABELS } from '@/constants/purchases';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Purchase } from '@/types/purchases';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface PurchaseRowProps {
  purchase: Purchase;
  onPress: (purchase: Purchase) => void;
}

export function PurchaseRow({ purchase, onPress }: PurchaseRowProps) {
  const isPendingReception = purchase.receptionStatus === 'pending';
  const hasPendingDebt = purchase.pendingAmount > 0;

  let exceptionLabel: string | null = null;
  if (hasPendingDebt) {
    exceptionLabel = `Debe ${formatCurrency(purchase.pendingAmount)}`;
  } else if (isPendingReception) {
    exceptionLabel = RECEPTION_STATUS_LABELS.pending;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Compra número ${purchase.id}, ${purchase.supplierNameSnapshot}, total ${formatCurrency(purchase.totalAmount)}`}
      onPress={() => onPress(purchase)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={styles.leftColumn}>
        <Text style={styles.title} numberOfLines={1}>
          Compra #{purchase.id} · {purchase.supplierNameSnapshot}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {formatDateTime(purchase.createdAt)} · {purchase.itemCount} u. ·{' '}
          {RECEPTION_STATUS_LABELS[purchase.receptionStatus]}
        </Text>
      </View>

      <View style={styles.rightCluster}>
        <View style={styles.rightColumn}>
          <Text style={styles.total}>{formatCurrency(purchase.totalAmount)}</Text>

          {exceptionLabel ? (
            <View style={styles.warningTag}>
              <Text style={styles.warningTagText}>{exceptionLabel}</Text>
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
  warningTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.warningSubtle,
  },
  warningTagText: {
    ...typography.micro,
    ...typography.tabularNumbers,
    color: colors.warning,
  },
});
