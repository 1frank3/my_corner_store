import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MOVEMENT_TYPE_LABELS } from '@/constants/inventory';
import { colors, sizes, spacing, typography } from '@/constants/theme';
import type { InventoryMovement } from '@/types/inventory';
import { formatDateTime } from '@/utils/format';

interface MovementRowProps {
  movement: InventoryMovement;
  showProductName?: boolean;
  onPress?: (movement: InventoryMovement) => void;
}

export function MovementRow({
  movement,
  showProductName = true,
  onPress,
}: MovementRowProps) {
  const isIncoming = movement.quantityDelta > 0;
  const formattedDelta = isIncoming
    ? `+${movement.quantityDelta}`
    : String(movement.quantityDelta);
  const typeLabel = MOVEMENT_TYPE_LABELS[movement.movementType];

  const content = (
    <View style={styles.row}>
      <View style={styles.leftColumn}>
        {showProductName ? (
          <Text style={styles.productName} numberOfLines={1}>
            {movement.productName}
          </Text>
        ) : null}

        <Text style={styles.meta} numberOfLines={1}>
          {typeLabel} · {movement.employeeName} · {formatDateTime(movement.createdAt)}
        </Text>

        <Text style={styles.reason} numberOfLines={2}>
          {movement.reason}
        </Text>
      </View>

      <View style={styles.rightColumn}>
        <Text style={[styles.delta, isIncoming ? styles.deltaIn : styles.deltaOut]}>
          {formattedDelta}
        </Text>
        <Text style={styles.transition}>
          {movement.previousStock} → {movement.newStock}
        </Text>
      </View>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${movement.productName}, ${typeLabel}, ${formattedDelta}`}
      onPress={() => onPress(movement)}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {content}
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
  pressed: {
    backgroundColor: colors.surfaceSubtle,
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
  productName: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  reason: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  rightColumn: {
    alignItems: 'flex-end',
    gap: 2,
  },
  delta: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
  },
  deltaIn: {
    color: colors.success,
  },
  deltaOut: {
    color: colors.danger,
  },
  transition: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
});
