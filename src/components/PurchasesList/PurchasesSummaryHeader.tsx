import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SearchInput } from '@/components/ui/SearchInput';
import { PURCHASES_LIST_FILTERS } from '@/constants/purchases';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { PurchasesListFilter } from '@/types/purchases';
import { formatCurrency } from '@/utils/format';

interface PurchasesSummaryHeaderProps {
  totalPendingDebt: number;
  pendingReceptionCount: number;
  activeFilter: PurchasesListFilter;
  onSelectFilter: (filter: PurchasesListFilter) => void;
  searchQuery: string;
  onChangeSearch: (value: string) => void;
}

export function PurchasesSummaryHeader({
  totalPendingDebt,
  pendingReceptionCount,
  activeFilter,
  onSelectFilter,
  searchQuery,
  onChangeSearch,
}: PurchasesSummaryHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Saldo pendiente a proveedores</Text>
          <Text
            style={[
              styles.metricValue,
              totalPendingDebt > 0 && styles.metricWarning,
            ]}
          >
            {formatCurrency(totalPendingDebt)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.metricRight}>
          <Text style={styles.metricLabel}>Por recibir</Text>
          <Text style={styles.metricCount}>{pendingReceptionCount}</Text>
        </View>
      </View>

      <SearchInput
        value={searchQuery}
        onChangeText={onChangeSearch}
        placeholder="Buscar por #compra o proveedor..."
      />

      <View style={styles.filtersRow}>
        {PURCHASES_LIST_FILTERS.map((option) => {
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
  metricWarning: {
    color: colors.warning,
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
