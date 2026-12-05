import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Category } from '@/types/catalog';

import type { ProductFormErrors } from './validateProduct';

interface FormGeneralSectionProps {
  name: string;
  onChangeName: (value: string) => void;
  categoryId: number | null;
  onSelectCategory: (categoryId: number) => void;
  categories: Category[];
  errors: ProductFormErrors;
}

export function FormGeneralSection({
  name,
  onChangeName,
  categoryId,
  onSelectCategory,
  categories,
  errors,
}: FormGeneralSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Datos generales</Text>

      <View style={styles.card}>
        <FormField
          label="Nombre del producto"
          value={name}
          onChangeText={onChangeName}
          placeholder="Ej. Arroz blanco 1 lb"
          autoCapitalize="sentences"
          error={errors.name}
        />

        <View style={styles.categoryHeader}>
          <Text style={styles.categoryLabel}>Categoría</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => router.push('/categories')}
          >
            <Text style={styles.manageLink}>Administrar</Text>
          </Pressable>
        </View>

        <View style={styles.categoryGrid}>
          {categories.map((category) => {
            const isSelected = categoryId === category.id;
            return (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelectCategory(category.id)}
                style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isSelected && styles.categoryChipTextSelected,
                  ]}
                >
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {errors.categoryId ? (
          <Text style={styles.errorText}>{errors.categoryId}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -spacing.xs,
  },
  categoryLabel: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  manageLink: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  categoryChip: {
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  categoryChipSelected: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  categoryChipText: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  categoryChipTextSelected: {
    color: colors.onSecondary,
    fontWeight: '600',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
});
