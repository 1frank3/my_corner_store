import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, sizes, spacing, typography } from '@/constants/theme';
import type { CashSession } from '@/types/cash';
import { formatCurrency, formatDateTime } from '@/utils/format';

interface CashHistoryRowProps {
  session: CashSession;
  onPress: (session: CashSession) => void;
}

export function CashHistoryRow({ session, onPress }: CashHistoryRowProps) {
  const diff = session.differenceAmount ?? 0;
  const counted = session.countedAmount ?? 0;

  let diffText = 'Cuadrada';

  if (diff > 0) {
    diffText = `+${formatCurrency(diff)}`;
  } else if (diff < 0) {
    diffText = `-${formatCurrency(Math.abs(diff))}`;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(session)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={styles.leftColumn}>
        <Text style={styles.title}>
          Cierre #{session.id} · {formatDateTime(session.closedAt ?? session.openedAt)}
        </Text>
        <Text style={styles.meta}>
          Esperado: {formatCurrency(session.expectedAmount)} · Contado:{' '}
          {formatCurrency(counted)}
        </Text>
      </View>

      <Text
        style={[
          styles.diff,
          diff > 0 ? styles.diffOver : diff < 0 ? styles.diffShort : styles.diffEqual,
        ]}
      >
        {diffText}
      </Text>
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
  diff: {
    ...typography.caption,
    ...typography.tabularNumbers,
    fontWeight: '600',
  },
  diffEqual: {
    color: colors.success,
  },
  diffOver: {
    color: colors.secondary,
  },
  diffShort: {
    color: colors.danger,
  },
});
