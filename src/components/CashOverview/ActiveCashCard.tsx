import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { CashSessionDetail } from '@/types/cash';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface ActiveCashCardProps {
  session: CashSessionDetail;
  onWithdraw: () => void;
  onCloseShift: () => void;
}

export function ActiveCashCard({
  session,
  onWithdraw,
  onCloseShift,
}: ActiveCashCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.title}>Caja abierta #{session.id}</Text>
          <Text style={styles.subtitle}>
            Inicio: {formatDateTime(session.openedAt)}
          </Text>
        </View>
        <View style={styles.openTag}>
          <Text style={styles.openTagText}>Activa</Text>
        </View>
      </View>

      <View style={styles.breakdown}>
        <View style={styles.line}>
          <Text style={styles.label}>Dinero inicial</Text>
          <Text style={styles.value}>{formatCurrency(session.openingAmount)}</Text>
        </View>

        <View style={styles.line}>
          <Text style={styles.label}>+ Ventas en efectivo</Text>
          <Text style={[styles.value, styles.positive]}>
            {formatCurrency(session.cashSalesTotal)}
          </Text>
        </View>

        <View style={styles.line}>
          <Text style={styles.label}>- Retiros realizados</Text>
          <Text style={[styles.value, session.withdrawalsTotal > 0 && styles.negative]}>
            {formatCurrency(session.withdrawalsTotal)}
          </Text>
        </View>

        <View style={styles.expectedRow}>
          <Text style={styles.expectedLabel}>Efectivo esperado en caja</Text>
          <Text style={styles.expectedValue}>
            {formatCurrency(session.expectedAmount)}
          </Text>
        </View>

        <View style={styles.line}>
          <Text style={styles.transferLabel}>
            Ventas por transferencia (informativo)
          </Text>
          <Text style={styles.transferValue}>
            {formatCurrency(session.transferSalesTotal)}
          </Text>
        </View>
      </View>

      {session.withdrawals.length > 0 ? (
        <View style={styles.withdrawalsBox}>
          <Text style={styles.withdrawalsTitle}>Retiros de este turno</Text>
          {session.withdrawals.map((w) => (
            <View key={w.id} style={styles.withdrawalLine}>
              <Text style={styles.withdrawalReason} numberOfLines={1}>
                {w.reason}
              </Text>
              <Text style={styles.withdrawalAmount}>
                -{formatCurrency(w.amount)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onWithdraw}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>Registrar retiro</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onCloseShift}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryText}>Cerrar caja</Text>
        </Pressable>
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
  headerRow: {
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
  subtitle: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  openTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.sm,
    backgroundColor: colors.successSubtle,
  },
  openTagText: {
    ...typography.micro,
    color: colors.success,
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
  positive: {
    color: colors.success,
  },
  negative: {
    color: colors.danger,
  },
  expectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    marginVertical: spacing.xxs,
  },
  expectedLabel: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  expectedValue: {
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
  withdrawalsBox: {
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: spacing.xxs,
  },
  withdrawalsTitle: {
    ...typography.caption,
    color: colors.inkSecondary,
    fontWeight: '600',
    marginBottom: 2,
  },
  withdrawalLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  withdrawalReason: {
    flex: 1,
    ...typography.caption,
    color: colors.inkSecondary,
  },
  withdrawalAmount: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.danger,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryButton: {
    flex: 1,
    minHeight: sizes.buttonHeight,
    borderRadius: radius.md,
    borderWidth: sizes.borderWidth,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    ...typography.bodyMedium,
    color: colors.secondary,
  },
  primaryButton: {
    flex: 1,
    minHeight: sizes.buttonHeight,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    ...typography.bodyMedium,
    color: colors.onPrimary,
  },
  pressed: {
    opacity: 0.82,
  },
});
