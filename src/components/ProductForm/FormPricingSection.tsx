import { StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import { formatCurrency, parseDecimalInput } from '@/utils/format';

import type { ProductFormErrors } from './validateProduct';

interface FormPricingSectionProps {
  costPrice: string;
  onChangeCostPrice: (value: string) => void;
  salePrice: string;
  onChangeSalePrice: (value: string) => void;
  errors: ProductFormErrors;
}

export function FormPricingSection({
  costPrice,
  onChangeCostPrice,
  salePrice,
  onChangeSalePrice,
  errors,
}: FormPricingSectionProps) {
  const parsedCost = parseDecimalInput(costPrice);
  const parsedSale = parseDecimalInput(salePrice);

  const hasValidPair = parsedCost !== null && parsedSale !== null && parsedSale > 0;
  const profit = hasValidPair ? parsedSale - parsedCost : null;
  const marginPercent =
    hasValidPair && profit !== null ? Math.round((profit / parsedSale) * 100) : null;
  const isLoss = profit !== null && profit <= 0;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Precios</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.halfColumn}>
            <FormField
              label="Precio de compra"
              prefix="C$"
              value={costPrice}
              onChangeText={onChangeCostPrice}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={errors.costPrice}
            />
          </View>

          <View style={styles.halfColumn}>
            <FormField
              label="Precio de venta"
              prefix="C$"
              value={salePrice}
              onChangeText={onChangeSalePrice}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={errors.salePrice}
            />
          </View>
        </View>

        {profit !== null && marginPercent !== null ? (
          <View style={[styles.summaryBox, isLoss && styles.summaryBoxWarning]}>
            <Text style={[styles.summaryText, isLoss && styles.summaryTextWarning]}>
              {isLoss
                ? `Atención: el precio de venta no supera el costo (${formatCurrency(profit)}).`
                : `Ganancia por unidad: ${formatCurrency(profit)} · Margen ${marginPercent}%`}
            </Text>
          </View>
        ) : (
          <Text style={styles.note}>
            Mantener ambos precios separados permite calcular tus ganancias reales.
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
  summaryBox: {
    backgroundColor: colors.primarySubtle,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  summaryBoxWarning: {
    backgroundColor: colors.warningSubtle,
  },
  summaryText: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.primary,
    fontWeight: '600',
  },
  summaryTextWarning: {
    color: colors.warning,
  },
  note: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
});
