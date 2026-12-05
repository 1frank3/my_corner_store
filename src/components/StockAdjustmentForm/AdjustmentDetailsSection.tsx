import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { ADJUSTMENT_TYPE_OPTIONS } from '@/constants/inventory';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { ManualAdjustmentType } from '@/types/inventory';

import type { AdjustmentFormErrors } from './validateAdjustment';

interface AdjustmentDetailsSectionProps {
  movementType: ManualAdjustmentType;
  onSelectMovementType: (type: ManualAdjustmentType) => void;
  quantity: string;
  onChangeQuantity: (value: string) => void;
  reason: string;
  onChangeReason: (value: string) => void;
  errors: AdjustmentFormErrors;
}

export function AdjustmentDetailsSection({
  movementType,
  onSelectMovementType,
  quantity,
  onChangeQuantity,
  reason,
  onChangeReason,
  errors,
}: AdjustmentDetailsSectionProps) {
  const selectedOption =
    ADJUSTMENT_TYPE_OPTIONS.find((item) => item.key === movementType) ??
    ADJUSTMENT_TYPE_OPTIONS[0];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Detalle del movimiento</Text>

      <View style={styles.card}>
        <View style={styles.typeGroup}>
          <Text style={styles.label}>Tipo de movimiento</Text>
          <View style={styles.chipsWrap}>
            {ADJUSTMENT_TYPE_OPTIONS.map((option) => {
              const isSelected = option.key === movementType;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelectMovementType(option.key)}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <FormField
          label={
            selectedOption.direction === 'in'
              ? 'Cantidad a sumar'
              : 'Cantidad a descontar'
          }
          value={quantity}
          onChangeText={onChangeQuantity}
          keyboardType="number-pad"
          placeholder="0"
          error={errors.quantity}
        />

        <FormField
          label="Motivo obligatorio"
          value={reason}
          onChangeText={onChangeReason}
          placeholder={selectedOption.reasonPlaceholder}
          multiline
          error={errors.reason}
          hint="Queda registrado en el historial de movimientos."
        />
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
  typeGroup: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  chipText: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  chipTextSelected: {
    color: colors.onSecondary,
    fontWeight: '600',
  },
});
