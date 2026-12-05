import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { STOCK_STATUS_LABELS } from '@/constants/catalog';
import { useTheme } from '@/hooks/useTheme';
import { getProductStockStatus, type Product } from '@/types/catalog';
import { formatCurrency } from '@/utils/format';

interface ProductRowProps {
  product: Product;
  showCost?: boolean;
  onPress?: (product: Product) => void;
}

export function ProductRow({ product, showCost = true, onPress }: ProductRowProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;
  const stockStatus = getProductStockStatus(product);

  const metaText = showCost
    ? `Stock: ${product.stock} · Costo: ${formatCurrency(product.costPrice)}`
    : `${product.categoryName} · Disponible: ${product.stock}`;

  const iconBg =
    stockStatus === 'out'
      ? colors.dangerSubtle
      : stockStatus === 'low'
        ? colors.warningSubtle
        : colors.accentSubtle;

  const iconBorder =
    stockStatus === 'out'
      ? colors.danger
      : stockStatus === 'low'
        ? colors.warningBorder
        : colors.accentBorder;

  const iconColor =
    stockStatus === 'out'
      ? colors.danger
      : stockStatus === 'low'
        ? colors.warningText
        : colors.accent;

  const iconName: keyof typeof Ionicons.glyphMap =
    stockStatus === 'out'
      ? 'alert-circle-outline'
      : stockStatus === 'low'
        ? 'warning-outline'
        : 'cube-outline';

  const cardContent = (
    <View
      style={[
        styles.card,
        {
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          backgroundColor: colors.surface,
          borderWidth: sizes.borderWidth,
          borderColor: colors.border,
          borderRadius: radius.lg,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: iconBg,
            borderWidth: sizes.borderWidth,
            borderColor: iconBorder,
            borderRadius: radius.md,
          },
        ]}
      >
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>

      <View style={styles.leftColumn}>
        <Text style={[typography.bodyMedium, { color: colors.ink }]} numberOfLines={1}>
          {product.name}
        </Text>
        <Text
          style={[
            typography.caption,
            typography.tabularNumbers,
            { color: colors.inkSecondary },
          ]}
          numberOfLines={1}
        >
          {metaText}
        </Text>
      </View>

      <View style={[styles.rightCluster, { gap: spacing.xs }]}>
        <View style={[styles.rightColumn, { gap: spacing.xxs }]}>
          <View
            style={{
              backgroundColor: colors.accentSubtle,
              paddingHorizontal: spacing.sm,
              paddingVertical: 4,
              borderRadius: radius.sm,
            }}
          >
            <Text
              style={[
                typography.bodyMedium,
                typography.tabularNumbers,
                styles.priceText,
                { color: colors.accentText },
              ]}
            >
              {formatCurrency(product.salePrice)}
            </Text>
          </View>

          {stockStatus !== 'normal' ? (
            <View
              style={[
                styles.alertTag,
                {
                  paddingHorizontal: spacing.xs,
                  paddingVertical: 2,
                  borderRadius: radius.sm,
                  backgroundColor:
                    stockStatus === 'out' ? colors.dangerSubtle : colors.warningSubtle,
                },
              ]}
            >
              <Ionicons
                name={stockStatus === 'out' ? 'ban-outline' : 'warning-outline'}
                size={11}
                color={stockStatus === 'out' ? colors.danger : colors.warningText}
              />
              <Text
                style={[
                  typography.micro,
                  {
                    color: stockStatus === 'out' ? colors.danger : colors.warningText,
                  },
                ]}
              >
                {STOCK_STATUS_LABELS[stockStatus]}
              </Text>
            </View>
          ) : null}
        </View>

        {onPress ? (
          <Ionicons name="chevron-forward" size={16} color={colors.inkMuted} />
        ) : null}
      </View>
    </View>
  );

  if (!onPress) {
    return cardContent;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, precio ${formatCurrency(product.salePrice)}, existencias ${product.stock}`}
      onPress={() => onPress(product)}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {cardContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightColumn: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontWeight: '700',
  },
  alertTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  pressed: {
    opacity: 0.82,
  },
});
