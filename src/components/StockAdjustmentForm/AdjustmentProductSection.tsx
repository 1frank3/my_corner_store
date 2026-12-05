import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Product } from '@/types/catalog';

interface AdjustmentProductSectionProps {
  selectedProduct: Product | null;
  resultingStock: number | null;
  error?: string;
  onOpenPicker: () => void;
}

export function AdjustmentProductSection({
  selectedProduct,
  resultingStock,
  error,
  onOpenPicker,
}: AdjustmentProductSectionProps) {
  const isNegativePreview = resultingStock !== null && resultingStock < 0;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Producto</Text>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.infoColumn}>
            <Text style={styles.productName}>
              {selectedProduct ? selectedProduct.name : 'Sin seleccionar'}
            </Text>
            {selectedProduct ? (
              <Text style={styles.meta}>
                {selectedProduct.categoryName} · Disponible: {selectedProduct.stock}
              </Text>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onOpenPicker}
            style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]}
          >
            <Text style={styles.changeButtonText}>Cambiar</Text>
          </Pressable>
        </View>

        {selectedProduct && resultingStock !== null ? (
          <View
            style={[styles.previewBox, isNegativePreview && styles.previewBoxDanger]}
          >
            <Text
              style={[
                styles.previewText,
                isNegativePreview && styles.previewTextDanger,
              ]}
            >
              {isNegativePreview
                ? `Stock insuficiente: quedaría en ${resultingStock} (no permitido).`
                : `Nuevo stock: ${selectedProduct.stock} → ${resultingStock} unidades`}
            </Text>
          </View>
        ) : null}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  infoColumn: {
    flex: 1,
    gap: 2,
  },
  productName: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  changeButton: {
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.secondarySubtle,
    justifyContent: 'center',
  },
  changeButtonText: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
  previewBox: {
    backgroundColor: colors.primarySubtle,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  previewBoxDanger: {
    backgroundColor: colors.dangerSubtle,
  },
  previewText: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.primary,
    fontWeight: '600',
  },
  previewTextDanger: {
    color: colors.danger,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
});
