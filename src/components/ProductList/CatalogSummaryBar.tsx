import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { STOCK_FILTER_OPTIONS } from '@/constants/catalog';
import { useTheme } from '@/hooks/useTheme';
import type { CatalogStockFilter } from '@/types/catalog';

interface CatalogSummaryBarProps {
  totalCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  activeFilter: CatalogStockFilter;
  onSelectFilter: (filter: CatalogStockFilter) => void;
}

const FILTER_ICONS: Record<CatalogStockFilter, keyof typeof Ionicons.glyphMap> = {
  all: 'cube-outline',
  low: 'warning-outline',
  out: 'ban-outline',
};

export function CatalogSummaryBar({
  totalCount,
  lowStockCount,
  outOfStockCount,
  activeFilter,
  onSelectFilter,
}: CatalogSummaryBarProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  const counts: Record<CatalogStockFilter, number> = {
    all: totalCount,
    low: lowStockCount,
    out: outOfStockCount,
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderWidth: sizes.borderWidth,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: 4,
          gap: 4,
        },
      ]}
    >
      {STOCK_FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.key;
        const count = counts[option.key];
        const isLowAlert = option.key === 'low' && lowStockCount > 0;
        const isOutAlert = option.key === 'out' && outOfStockCount > 0;

        const numberColor = isActive
          ? colors.heroInk
          : isOutAlert
            ? colors.danger
            : isLowAlert
              ? colors.warningText
              : colors.ink;

        const iconColor = isActive
          ? colors.heroInkMuted
          : isOutAlert
            ? colors.danger
            : isLowAlert
              ? colors.warning
              : colors.inkSecondary;

        const labelColor = isActive ? colors.heroInk : colors.inkSecondary;

        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelectFilter(option.key)}
            style={({ pressed }) => [
              styles.cell,
              {
                borderRadius: radius.md,
                paddingVertical: spacing.xs,
                paddingHorizontal: spacing.xs,
                backgroundColor: isActive ? colors.heroSurface : 'transparent',
              },
              pressed && styles.cellPressed,
            ]}
          >
            <Text
              style={[
                typography.title,
                typography.tabularNumbers,
                { color: numberColor },
              ]}
            >
              {count}
            </Text>
            <View style={[styles.labelRow, { gap: 4 }]}>
              <Ionicons name={FILTER_ICONS[option.key]} size={13} color={iconColor} />
              <Text
                style={[
                  typography.caption,
                  { color: labelColor, fontWeight: isActive ? '600' : '500' },
                ]}
                numberOfLines={1}
              >
                {option.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cellPressed: {
    opacity: 0.82,
  },
});
