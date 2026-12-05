import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { INVENTORY_DIRECTION_FILTERS } from '@/constants/inventory';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { InventoryDirectionFilter } from '@/types/inventory';

interface InventoryFilterBarProps {
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  directionFilter: InventoryDirectionFilter;
  onSelectDirection: (filter: InventoryDirectionFilter) => void;
}

export function InventoryFilterBar({
  searchQuery,
  onChangeSearch,
  directionFilter,
  onSelectDirection,
}: InventoryFilterBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={colors.inkMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={onChangeSearch}
          placeholder="Buscar por producto o motivo..."
          placeholderTextColor={colors.inkMuted}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {searchQuery.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
            hitSlop={10}
            onPress={() => onChangeSearch('')}
          >
            <Ionicons name="close-circle" size={18} color={colors.inkMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.segmentRow}>
        {INVENTORY_DIRECTION_FILTERS.map((option) => {
          const isActive = directionFilter === option.key;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => onSelectDirection(option.key)}
              style={[styles.segment, isActive && styles.segmentActive]}
            >
              <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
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
  searchBox: {
    height: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.ink,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.secondary,
  },
  segmentText: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  segmentTextActive: {
    color: colors.onSecondary,
    fontWeight: '600',
  },
});
