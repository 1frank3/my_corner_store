import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { Category } from '@/types/catalog';

interface CatalogSearchFilterProps {
  searchQuery: string;
  onChangeSearch: (query: string) => void;
  categories: Category[];
  selectedCategoryId: number | null;
  onSelectCategory: (categoryId: number | null) => void;
}

export function CatalogSearchFilter({
  searchQuery,
  onChangeSearch,
  categories,
  selectedCategoryId,
  onSelectCategory,
}: CatalogSearchFilterProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View style={{ gap: spacing.sm }}>
      <View
        style={[
          styles.searchBox,
          {
            height: sizes.inputHeight,
            gap: spacing.xs,
            backgroundColor: colors.surface,
            borderWidth: sizes.borderWidth,
            borderColor: colors.borderStrong,
            borderRadius: radius.md,
            paddingHorizontal: spacing.sm,
          },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.inkMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={onChangeSearch}
          placeholder="Buscar producto..."
          placeholderTextColor={colors.inkMuted}
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={[styles.searchInput, typography.body, { color: colors.ink }]}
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

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.xs, paddingRight: spacing.md }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: selectedCategoryId === null }}
          onPress={() => onSelectCategory(null)}
          style={[
            styles.chip,
            {
              paddingHorizontal: spacing.sm,
              borderRadius: radius.full,
              borderWidth: sizes.borderWidth,
              borderColor:
                selectedCategoryId === null ? colors.primary : colors.border,
              backgroundColor:
                selectedCategoryId === null ? colors.primary : colors.surface,
            },
          ]}
        >
          <Ionicons
            name="grid-outline"
            size={13}
            color={selectedCategoryId === null ? colors.onPrimary : colors.inkSecondary}
          />
          <Text
            style={[
              typography.caption,
              {
                color: selectedCategoryId === null ? colors.onPrimary : colors.inkSecondary,
                fontWeight: selectedCategoryId === null ? '600' : '500',
              },
            ]}
          >
            Todas
          </Text>
        </Pressable>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          return (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectCategory(isSelected ? null : category.id)}
              style={[
                styles.chip,
                {
                  paddingHorizontal: spacing.sm,
                  borderRadius: radius.full,
                  borderWidth: sizes.borderWidth,
                  borderColor: isSelected ? colors.primary : colors.border,
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                },
              ]}
            >
              <Ionicons
                name="pricetag-outline"
                size={13}
                color={isSelected ? colors.onPrimary : colors.inkSecondary}
              />
              <Text
                style={[
                  typography.caption,
                  {
                    color: isSelected ? colors.onPrimary : colors.inkSecondary,
                    fontWeight: isSelected ? '600' : '500',
                  },
                ]}
              >
                {category.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
  },
  chip: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
