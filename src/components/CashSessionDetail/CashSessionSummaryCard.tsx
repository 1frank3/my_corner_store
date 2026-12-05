import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { CashSessionDetail } from '@/types/cash';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface CashSessionSummaryCardProps {
  session: CashSessionDetail;
}

export function CashSessionSummaryCard({ session }: CashSessionSummaryCardProps) {
  const diff = session.differenceAmount ?? 0;
  const counted = session.countedAmount ?? 0;

  let diffLabel = 'Caja cuadrada (sin diferencia)';
  let diffTone: 'success' | 'secondary' | 'danger' = 'success';
  if (diff > 0) {
    diffLabel = `Sobrante: +${formatCurrency(diff)}`;
    diffTone = 'secondary';
  } else if (diff < 0) {
    diffLabel = `Faltante: -${formatCurrency(Math.abs(diff))}`;
    diffTone = 'danger';
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Cierre #{session.id}</Text>
        <Text style={styles.meta}>
          Apertura: {formatDateTime(session.openedAt)}
        </Text>
        {session.closedAt ? (
          <Text style={styles.meta}>
            Cierre: {formatDateTime(session.closedAt)}
          </Text>
        ) : null}
      </View>

      <View style={styles.breakdown}>
        <View style={styles.line}>
          <Text style={styles.label}>Dinero inicial</Text>
          <Text style={styles.value}>{formatCurrency(session.openingAmount)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.label}>+ Ventas en efectivo</Text>
          <Text style={styles.value}>{formatCurrency(session.cashSalesTotal)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.label}>- Retiros realizados</Text>
          <Text style={styles.value}>{formatCurrency(session.withdrawalsTotal)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.label}>Efectivo esperado</Text>
          <Text style={styles.value}>{formatCurrency(session.expectedAmount)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.label}>Dinero contado</Text>
          <Text style={styles.totalValue}>{formatCurrency(counted)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.transferLabel}>Ventas por transferencia</Text>
          <Text style={styles.transferValue}>
            {formatCurrency(session.transferSalesTotal)}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.diffBox,
          diffTone === 'success' && styles.diffSuccess,
          diffTone === 'secondary' && styles.diffSecondary,
          diffTone === 'danger' && styles.diffDanger,
        ]}
      >
        <Text
          style={[
            styles.diffText,
            diffTone === 'success' && styles.diffTextSuccess,
            diffTone === 'secondary' && styles.diffTextSecondary,
            diffTone === 'danger' && styles.diffTextDanger,
          ]}
        >
          {diffLabel}
        </Text>
      </View>

      {session.notes ? (
        <Text style={styles.notes}>Observaciones: {session.notes}</Text>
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
    gap: 2,
  },
  title: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  breakdown: {
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  line: {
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
  },
  totalValue: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  transferLabel: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  transferValue: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  diffBox: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  diffSuccess: {
    backgroundColor: colors.successSubtle,
  },
  diffSecondary: {
    backgroundColor: colors.secondarySubtle,
  },
  diffDanger: {
    backgroundColor: colors.dangerSubtle,
  },
  diffText: {
    ...typography.caption,
    ...typography.tabularNumbers,
    fontWeight: '600',
  },
  diffTextSuccess: {
    color: colors.success,
  },
  diffTextSecondary: {
    color: colors.secondary,
  },
  diffTextDanger: {
    color: colors.danger,
  },
  notes: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
});
