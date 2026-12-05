import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatCurrency } from '@/utils/format';

interface PosCartBarProps {
  totalItems: number;
  totalAmount: number;
  onClear: () => void;
  onCheckout: () => void;
}

export function PosCartBar({
  totalItems,
  totalAmount,
  onClear,
  onCheckout,
}: PosCartBarProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  if (totalItems === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          gap: spacing.sm,
          backgroundColor: colors.heroSurface,
          borderTopWidth: sizes.borderWidth,
          borderTopColor: colors.heroBorder,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        },
      ]}
    >
      <View style={styles.summaryColumn}>
        <Text
          style={[
            typography.caption,
            typography.tabularNumbers,
            { color: colors.heroInkMuted },
          ]}
        >
          {totalItems} {totalItems === 1 ? 'unidad' : 'unidades'}
        </Text>
        <Text
          style={[
            typography.title,
            typography.tabularNumbers,
            { color: colors.heroInk },
          ]}
        >
          {formatCurrency(totalAmount)}
        </Text>
      </View>

      <View style={[styles.actions, { gap: spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          onPress={onClear}
          hitSlop={6}
          style={({ pressed }) => [
            styles.clearButton,
            { minHeight: sizes.touchMin, paddingHorizontal: spacing.xs },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              typography.caption,
              styles.clearText,
              { color: colors.heroInkMuted },
            ]}
          >
            Limpiar
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onCheckout}
          style={({ pressed }) => [
            styles.checkoutButton,
            {
              height: sizes.buttonHeight,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.md,
              backgroundColor: colors.heroCtaBg,
              gap: spacing.xs,
            },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="cart-outline" size={18} color={colors.heroCtaText} />
          <Text style={[typography.bodyMedium, { color: colors.heroCtaText }]}>
            Cobrar
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryColumn: {
    gap: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearButton: {
    justifyContent: 'center',
  },
  clearText: {
    fontWeight: '600',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
