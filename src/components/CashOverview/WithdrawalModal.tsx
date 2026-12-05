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

interface WithdrawalModalProps {
  visible: boolean;
  expectedAmount: number;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onConfirm: (amount: number, reason: string) => Promise<void>;
}

export function WithdrawalModal({
  visible,
  expectedAmount,
  submitting,
  submitError,
  onClose,
  onConfirm,
}: WithdrawalModalProps) {
  const [amountText, setAmountText] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});

  const handleConfirm = async () => {
    const nextErrors: { amount?: string; reason?: string } = {};
    const parsed = parseDecimalInput(amountText);

    if (parsed === null || parsed <= 0) {
      nextErrors.amount = 'Ingresa un monto mayor a 0.';
    } else if (roundCurrency(parsed) > expectedAmount) {
      nextErrors.amount = `No puedes retirar más del disponible (${formatCurrency(expectedAmount)}).`;
    }

    if (reason.trim().length < 3) {
      nextErrors.reason = 'Indica el motivo del retiro (mínimo 3 caracteres).';
    }

    if (nextErrors.amount || nextErrors.reason || parsed === null) {
      setErrors(nextErrors);
      return;
    }

    await onConfirm(roundCurrency(parsed), reason.trim());
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>Registrar retiro</Text>
          <Text style={styles.subtitle}>
            Efectivo disponible en caja: {formatCurrency(expectedAmount)}
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <View style={styles.fields}>
            <FormField
              label="Monto a retirar"
              prefix="C$"
              value={amountText}
              onChangeText={(text) => {
                setAmountText(text);
                if (errors.amount) {
                  setErrors((prev) => ({ ...prev, amount: undefined }));
                }
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={errors.amount}
            />

            <FormField
              label="Motivo obligatorio"
              value={reason}
              onChangeText={(text) => {
                setReason(text);
                if (errors.reason) {
                  setErrors((prev) => ({ ...prev, reason: undefined }));
                }
              }}
              placeholder="Ej. Pago a proveedor de pan / retiro del dueño"
              multiline
              error={errors.reason}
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
                styles.confirmButton,
                submitting && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.confirmText}>
                {submitting ? 'Guardando...' : 'Guardar retiro'}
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
  confirmButton: {
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    ...typography.bodyMedium,
    color: colors.onPrimary,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.82,
  },
});
