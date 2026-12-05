import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';

import type { ProductFormErrors } from './validateProduct';

interface FormStockSectionProps {
  isEditMode: boolean;
  productId?: number;
  currentStock: number;
  stock: string;
  onChangeStock: (value: string) => void;
  minStock: string;
  onChangeMinStock: (value: string) => void;
  errors: ProductFormErrors;
}

export function FormStockSection({
  isEditMode,
  productId,
  currentStock,
  stock,
  onChangeStock,
  minStock,
  onChangeMinStock,
  errors,
}: FormStockSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Inventario y alerta</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.halfColumn}>
            {isEditMode ? (
              <View style={styles.readonlyWrapper}>
                <Text style={styles.readonlyLabel}>Existencias actuales</Text>
                <View style={styles.readonlyBox}>
                  <Text style={styles.readonlyValue}>{currentStock}</Text>
                </View>
              </View>
            ) : (
              <FormField
                label="Existencias iniciales"
                value={stock}
                onChangeText={onChangeStock}
                keyboardType="number-pad"
                placeholder="0"
                error={errors.stock}
              />
            )}
          </View>

          <View style={styles.halfColumn}>
            <FormField
              label="Mínimo permitido"
              value={minStock}
              onChangeText={onChangeMinStock}
              keyboardType="number-pad"
              placeholder="5"
              error={errors.minStock}
            />
          </View>
        </View>

        {isEditMode && productId !== undefined ? (
          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/inventory/adjust',
                  params: { productId: String(productId) },
                })
              }
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryButtonText}>Ajustar / reportar merma</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/inventory/product/[id]',
                  params: { id: String(productId) },
                })
              }
              style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
            >
              <Text style={styles.linkButtonText}>Ver Kardex</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.note}>
            La aplicación mostrará una alerta cuando queden esta cantidad de unidades o menos.
          </Text>
        )}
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
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfColumn: {
    flex: 1,
  },
  readonlyWrapper: {
    gap: 6,
  },
  readonlyLabel: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  readonlyBox: {
    minHeight: sizes.inputHeight,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
  },
  readonlyValue: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.xxs,
  },
  secondaryButton: {
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.secondarySubtle,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  linkButton: {
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
  },
  linkButtonText: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
  note: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
});
