import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { PAYMENT_METHOD_OPTIONS } from '@/constants/sales';
import { useTheme } from '@/hooks/useTheme';
import type { PaymentMethod } from '@/types/sales';
import { formatCurrency } from '@/utils/format';

interface CheckoutPaymentSectionProps {
  paymentMethod: PaymentMethod;
  onSelectPaymentMethod: (method: PaymentMethod) => void;
  amountReceivedText: string;
  onChangeAmountReceived: (value: string) => void;
  onSetExactAmount: () => void;
  changePreview: number | null;
  error?: string;
}

export function CheckoutPaymentSection({
  paymentMethod,
  onSelectPaymentMethod,
  amountReceivedText,
  onChangeAmountReceived,
  onSetExactAmount,
  changePreview,
  error,
}: CheckoutPaymentSectionProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;
  const isCash = paymentMethod === 'cash';
  const isInsufficient = changePreview !== null && changePreview < 0;

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[typography.sectionTitle, { color: colors.ink }]}>Pago</Text>

      <View
        style={{
          backgroundColor: colors.surface,
          borderWidth: sizes.borderWidth,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
        }}
      >
        <View style={[styles.methodsRow, { gap: spacing.sm }]}>
          {PAYMENT_METHOD_OPTIONS.map((option) => {
            const isSelected = option.key === paymentMethod;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelectPaymentMethod(option.key)}
                style={[
                  styles.methodButton,
                  {
                    minHeight: sizes.buttonHeight,
                    borderRadius: radius.md,
                    borderWidth: sizes.borderWidth,
                    borderColor: isSelected ? colors.primary : colors.border,
                    backgroundColor: isSelected ? colors.primary : colors.surfaceSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.bodyMedium,
                    { color: isSelected ? colors.onPrimary : colors.inkSecondary },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {isCash ? (
          <View style={{ gap: spacing.xs }}>
            <View style={[styles.cashHeader, { marginBottom: -spacing.sm }]}>
              <Text style={[typography.caption, { color: colors.inkSecondary }]}>
                Efectivo recibido
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={onSetExactAmount}
              >
                <Text
                  style={[
                    typography.caption,
                    styles.exactLink,
                    { color: colors.accentText },
                  ]}
                >
                  Pago exacto
                </Text>
              </Pressable>
            </View>

            <FormField
              label=""
              prefix="C$"
              value={amountReceivedText}
              onChangeText={onChangeAmountReceived}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={error}
            />

            {changePreview !== null ? (
              <View
                style={[
                  styles.changeBox,
                  {
                    backgroundColor: isInsufficient
                      ? colors.dangerSubtle
                      : colors.successSubtle,
                    borderRadius: radius.md,
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm,
                    marginTop: spacing.xxs,
                  },
                ]}
              >
                <View style={[styles.changeLabelRow, { gap: spacing.xs }]}>
                  <View
                    style={[
                      styles.changeDot,
                      {
                        backgroundColor: isInsufficient
                          ? colors.danger
                          : colors.success,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      typography.bodyMedium,
                      { color: isInsufficient ? colors.danger : colors.successText },
                    ]}
                  >
                    {isInsufficient ? 'Monto insuficiente' : 'Vuelto a entregar'}
                  </Text>
                </View>
                <Text
                  style={[
                    typography.title,
                    typography.tabularNumbers,
                    { color: isInsufficient ? colors.danger : colors.successText },
                  ]}
                >
                  {formatCurrency(Math.abs(changePreview))}
                </Text>
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={[typography.caption, { color: colors.inkSecondary }]}>
            El monto por transferencia se registrará por el total exacto de la venta.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  methodsRow: {
    flexDirection: 'row',
  },
  methodButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exactLink: {
    fontWeight: '600',
  },
  changeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  changeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
