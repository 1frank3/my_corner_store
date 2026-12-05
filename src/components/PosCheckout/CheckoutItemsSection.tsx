import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { CartItem } from '@/types/sales';
import { formatCurrency, roundCurrency } from '@/utils/format';

interface CheckoutItemsSectionProps {
  items: CartItem[];
  totalAmount: number;
  onUpdateQuantity: (productId: number, quantity: number) => void;
}

export function CheckoutItemsSection({
  items,
  totalAmount,
  onUpdateQuantity,
}: CheckoutItemsSectionProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[typography.sectionTitle, { color: colors.ink }]}>
        Detalle de compra
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderWidth: sizes.borderWidth,
            borderColor: colors.border,
            borderRadius: radius.lg,
          },
        ]}
      >
        {items.map((item, index) => {
          const subtotal = roundCurrency(item.unitPrice * item.quantity);
          const isLast = index === items.length - 1;
          const isMaxReached = item.quantity >= item.maxStock;

          return (
            <View
              key={item.productId}
              style={[
                styles.itemRow,
                {
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  gap: spacing.xs,
                },
                !isLast && {
                  borderBottomWidth: sizes.borderWidth,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.itemInfo}>
                <Text
                  style={[typography.bodyMedium, { color: colors.ink }]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <Text
                  style={[
                    typography.caption,
                    typography.tabularNumbers,
                    { color: colors.inkSecondary },
                  ]}
                >
                  {formatCurrency(item.unitPrice)} c/u · Disp: {item.maxStock}
                </Text>
              </View>

              <View style={styles.controls}>
                <View style={[styles.stepper, { gap: spacing.xs }]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Reducir ${item.name}`}
                    hitSlop={4}
                    onPress={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                    style={[
                      styles.stepButton,
                      {
                        borderRadius: radius.sm,
                        backgroundColor: colors.surfaceSubtle,
                        borderWidth: sizes.borderWidth,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons name="remove" size={16} color={colors.ink} />
                  </Pressable>

                  <Text
                    style={[
                      styles.qty,
                      typography.bodyMedium,
                      typography.tabularNumbers,
                      { color: colors.ink },
                    ]}
                  >
                    {item.quantity}
                  </Text>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Aumentar ${item.name}`}
                    disabled={isMaxReached}
                    hitSlop={4}
                    onPress={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                    style={[
                      styles.stepButton,
                      {
                        borderRadius: radius.sm,
                        backgroundColor: colors.surfaceSubtle,
                        borderWidth: sizes.borderWidth,
                        borderColor: colors.border,
                      },
                      isMaxReached && styles.stepDisabled,
                    ]}
                  >
                    <Ionicons
                      name="add"
                      size={16}
                      color={isMaxReached ? colors.inkMuted : colors.ink}
                    />
                  </Pressable>
                </View>

                <Text
                  style={[
                    typography.bodyMedium,
                    typography.tabularNumbers,
                    { color: colors.ink },
                  ]}
                >
                  {formatCurrency(subtotal)}
                </Text>
              </View>
            </View>
          );
        })}

        <View
          style={[
            styles.totalRow,
            {
              backgroundColor: colors.heroSurface,
              borderTopWidth: sizes.borderWidth,
              borderTopColor: colors.heroBorder,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.md,
            },
          ]}
        >
          <Text style={[typography.bodyMedium, { color: colors.heroInkMuted }]}>
            Total a pagar
          </Text>
          <Text
            style={[
              typography.display,
              typography.tabularNumbers,
              { color: colors.heroInk },
            ]}
          >
            {formatCurrency(totalAmount)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  itemRow: {},
  itemInfo: {
    gap: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: {
    opacity: 0.45,
  },
  qty: {
    minWidth: 22,
    textAlign: 'center',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
