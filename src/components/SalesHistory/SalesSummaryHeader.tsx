import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SearchInput } from '@/components/ui/SearchInput';
import { SALES_HISTORY_FILTERS } from '@/constants/sales';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { SalesHistoryFilter } from '@/types/sales';
import { formatCurrency } from '@/utils/format';

interface SalesSummaryHeaderProps {
  todayCount: number;
  todayTotal: number;
  activeFilter: SalesHistoryFilter;
  onSelectFilter: (filter: SalesHistoryFilter) => void;
  searchQuery: string;
  onChangeSearch: (value: string) => void;
}

export function SalesSummaryHeader({
  todayCount,
  todayTotal,
  activeFilter,
  onSelectFilter,
  searchQuery,
  onChangeSearch,
}: SalesSummaryHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Vendido hoy</Text>
          <Text style={styles.metricValue}>{formatCurrency(todayTotal)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.metricRight}>
          <Text style={styles.metricLabel}>Ventas</Text>
          <Text style={styles.metricCount}>{todayCount}</Text>
        </View>
      </View>

      <SearchInput
        value={searchQuery}
        onChangeText={onChangeSearch}
        placeholder="Buscar por #venta, método o vendedor..."
      />

      <View style={styles.filtersRow}>
        {SALES_HISTORY_FILTERS.map((option) => {
          const isActive = option.key === activeFilter;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => onSelectFilter(option.key)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
            >
              <Text
                style={[styles.filterText, isActive && styles.filterTextActive]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  metric: {
    flex: 1,
    gap: 2,
  },
  metricRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  divider: {
    width: sizes.borderWidth,
    height: 32,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  metricValue: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  metricCount: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.secondary,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterChip: {
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: colors.secondary,
  },
  filterText: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  filterTextActive: {
    color: colors.onSecondary,
    fontWeight: '600',
  },
});
