import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import { formatCurrency } from '@/utils/format';

interface PurchasePaymentSectionProps {
  markAsReceived: boolean;
  onToggleReceived: (value: boolean) => void;
  updateProductCost: boolean;
  onToggleUpdateCost: (value: boolean) => void;
  paidAmountText: string;
  onChangePaidAmount: (value: string) => void;
  onSetFullPaid: () => void;
  pendingBalancePreview: number;
  notes: string;
  onChangeNotes: (value: string) => void;
  paidAmountError?: string;
}

export function PurchasePaymentSection({
  markAsReceived,
  onToggleReceived,
  updateProductCost,
  onToggleUpdateCost,
  paidAmountText,
  onChangePaidAmount,
  onSetFullPaid,
  pendingBalancePreview,
  notes,
  onChangeNotes,
  paidAmountError,
}: PurchasePaymentSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Recepción y pago</Text>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchTitle}>Ya recibí esta mercadería</Text>
            <Text style={styles.switchHint}>
              {markAsReceived
                ? 'Las existencias aumentarán al guardar la compra.'
                : 'Se guardará como pedido pendiente sin modificar el inventario todavía.'}
            </Text>
          </View>
          <Switch
            value={markAsReceived}
            onValueChange={onToggleReceived}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            thumbColor={colors.surface}
          />
        </View>

        {markAsReceived ? (
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchTitle}>Actualizar precio de compra</Text>
              <Text style={styles.switchHint}>
                Actualiza el costo registrado en el catálogo según esta compra.
              </Text>
            </View>
            <Switch
              value={updateProductCost}
              onValueChange={onToggleUpdateCost}
              trackColor={{ false: colors.borderStrong, true: colors.secondary }}
              thumbColor={colors.surface}
            />
          </View>
        ) : null}

        <View style={styles.divider} />

        <View style={styles.paidHeader}>
          <Text style={styles.paidLabel}>Monto pagado ahora</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onSetFullPaid}
          >
            <Text style={styles.fullPaidLink}>Pagar total</Text>
          </Pressable>
        </View>

        <FormField
          label=""
          prefix="C$"
          value={paidAmountText}
          onChangeText={onChangePaidAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
          error={paidAmountError}
          hint={
            pendingBalancePreview > 0
              ? `Quedará pendiente: ${formatCurrency(pendingBalancePreview)}`
              : 'Compra saldada al 100%.'
          }
        />

        <FormField
          label="Observaciones (opcional)"
          value={notes}
          onChangeText={onChangeNotes}
          placeholder="Ej. Factura #402, crédito a 15 días"
          multiline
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  switchInfo: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  switchHint: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  divider: {
    height: sizes.borderWidth,
    backgroundColor: colors.border,
  },
  paidHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -spacing.md,
  },
  paidLabel: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  fullPaidLink: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
});
