import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { Product } from '@/types/catalog';
import { formatCurrency } from '@/utils/format';

interface PosProductRowProps {
  product: Product;
  quantityInCart: number;
  onAdd: (product: Product) => void;
  onDecrement: (productId: number) => void;
  onEditQuantity: (product: Product) => void;
}

export function PosProductRow({
  product,
  quantityInCart,
  onAdd,
  onDecrement,
  onEditQuantity,
}: PosProductRowProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;
  const isOutOfStock = product.stock <= 0;
  const isMaxReached = quantityInCart >= product.stock;

  return (
    <View
      style={[
        styles.row,
        {
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          backgroundColor: isOutOfStock ? colors.canvas : colors.surface,
          borderBottomWidth: sizes.borderWidth,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.leftColumn}>
        <Text
          style={[
            typography.bodyMedium,
            { color: isOutOfStock ? colors.inkMuted : colors.ink },
          ]}
          numberOfLines={1}
        >
          {product.name}
        </Text>
        <Text
          style={[
            typography.sectionTitle,
            typography.tabularNumbers,
            { color: isOutOfStock ? colors.inkMuted : colors.accentText },
          ]}
        >
          {formatCurrency(product.salePrice)}
        </Text>
        <Text
          style={[
            typography.caption,
            typography.tabularNumbers,
            { color: colors.inkSecondary },
          ]}
          numberOfLines={1}
        >
          {product.categoryName} · Disp: {product.stock}
        </Text>
      </View>

      {isOutOfStock ? (
        <View
          style={{
            paddingHorizontal: spacing.xs,
            paddingVertical: 4,
            borderRadius: radius.sm,
            backgroundColor: colors.dangerSubtle,
          }}
        >
          <Text style={[typography.micro, { color: colors.danger }]}>Agotado</Text>
        </View>
      ) : quantityInCart === 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Agregar ${product.name}`}
          onPress={() => onAdd(product)}
          style={({ pressed }) => [
            styles.addButton,
            {
              minHeight: sizes.touchMin,
              paddingHorizontal: spacing.sm,
              borderRadius: radius.md,
              backgroundColor: colors.accentSubtle,
              borderWidth: sizes.borderWidth,
              borderColor: colors.accentBorder,
              gap: spacing.xxs,
            },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="add" size={18} color={colors.accentText} />
          <Text
            style={[
              typography.caption,
              styles.addText,
              { color: colors.accentText },
            ]}
          >
            Agregar
          </Text>
        </Pressable>
      ) : (
        <View style={[styles.stepper, { gap: spacing.xs }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Quitar una unidad de ${product.name}`}
            hitSlop={4}
            onPress={() => onDecrement(product.id)}
            style={({ pressed }) => [
              styles.stepperBtn,
              {
                borderRadius: radius.sm,
                backgroundColor: colors.surfaceSubtle,
                borderWidth: sizes.borderWidth,
                borderColor: colors.border,
              },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="remove" size={18} color={colors.ink} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Editar cantidad de ${product.name}`}
            hitSlop={4}
            onPress={() => onEditQuantity(product)}
            style={[
              styles.qtyPill,
              {
                paddingHorizontal: spacing.xs,
                borderRadius: radius.sm,
                borderWidth: sizes.borderWidth,
                borderColor: colors.accentBorder,
                backgroundColor: colors.accentSubtle,
              },
            ]}
          >
            <Text
              style={[
                typography.bodyMedium,
                typography.tabularNumbers,
                { color: colors.ink },
              ]}
            >
              {quantityInCart}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Sumar una unidad de ${product.name}`}
            disabled={isMaxReached}
            hitSlop={4}
            onPress={() => onAdd(product)}
            style={({ pressed }) => [
              styles.stepperBtn,
              {
                borderRadius: radius.sm,
                backgroundColor: isMaxReached ? colors.surfaceSubtle : colors.primary,
                borderWidth: sizes.borderWidth,
                borderColor: isMaxReached ? colors.border : colors.primary,
              },
              isMaxReached && styles.stepperDisabled,
              pressed && !isMaxReached && styles.pressed,
            ]}
          >
            <Ionicons
              name="add"
              size={18}
              color={isMaxReached ? colors.inkMuted : colors.onPrimary}
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addText: {
    fontWeight: '600',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepperBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisabled: {
    opacity: 0.6,
  },
  qtyPill: {
    minWidth: 34,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
