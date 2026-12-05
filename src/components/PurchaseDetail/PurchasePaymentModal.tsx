import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import { formatCurrency, parseDecimalInput, roundCurrency } from '@/utils/format';

interface PurchasePaymentModalProps {
  visible: boolean;
  pendingAmount: number;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit: (amount: number, notes: string) => Promise<void>;
}

export function PurchasePaymentModal({
  visible,
  pendingAmount,
  submitting,
  submitError,
  onClose,
  onSubmit,
}: PurchasePaymentModalProps) {
  const [amountText, setAmountText] = useState(pendingAmount.toFixed(2));
  const [notes, setNotes] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  const handleConfirm = async () => {
    const parsed = parseDecimalInput(amountText);
    if (parsed === null || parsed <= 0) {
      setFieldError('Ingresa un abono mayor a 0.');
      return;
    }

    const rounded = roundCurrency(parsed);
    if (rounded > pendingAmount) {
      setFieldError(`El abono no puede superar ${formatCurrency(pendingAmount)}.`);
      return;
    }

    await onSubmit(rounded, notes.trim());
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>Registrar abono</Text>
          <Text style={styles.subtitle}>
            Saldo pendiente actual: {formatCurrency(pendingAmount)}
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <View style={styles.fields}>
            <FormField
              label="Monto a pagar"
              prefix="C$"
              value={amountText}
              onChangeText={(text) => {
                setAmountText(text);
                if (fieldError) {
                  setFieldError(undefined);
                }
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={fieldError}
            />

            <FormField
              label="Nota (opcional)"
              value={notes}
              onChangeText={setNotes}
              placeholder="Ej. Pago en efectivo / transferencia"
            />
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={onClose}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handleConfirm()}
              style={({ pressed }) => [
                styles.saveButton,
                submitting && styles.disabled,
                pressed && styles.savePressed,
              ]}
            >
              <Text style={styles.saveText}>
                {submitting ? 'Guardando...' : 'Registrar pago'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 25, 23, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.ink,
  },
  subtitle: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
    marginTop: -spacing.xs,
  },
  fields: {
    gap: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  cancelButton: {
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: sizes.borderWidth,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    ...typography.bodyMedium,
    color: colors.secondary,
  },
  saveButton: {
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePressed: {
    backgroundColor: colors.primaryPressed,
  },
  disabled: {
    opacity: 0.6,
  },
  saveText: {
    ...typography.bodyMedium,
    color: colors.onPrimary,
  },
  pressed: {
    opacity: 0.8,
  },
});
