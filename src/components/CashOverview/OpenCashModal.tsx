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
import { parseDecimalInput, roundCurrency } from '@/utils/format';

interface OpenCashModalProps {
  visible: boolean;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onConfirm: (openingAmount: number) => Promise<void>;
}

export function OpenCashModal({
  visible,
  submitting,
  submitError,
  onClose,
  onConfirm,
}: OpenCashModalProps) {
  const [amountText, setAmountText] = useState('500');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  const handleConfirm = async () => {
    const parsed = parseDecimalInput(amountText);
    if (parsed === null || parsed < 0) {
      setFieldError('Ingresa un monto inicial válido (0 o mayor).');
      return;
    }

    await onConfirm(roundCurrency(parsed));
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>Abrir caja</Text>
          <Text style={styles.subtitle}>
            Indica el dinero inicial disponible en caja para comenzar la jornada.
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <FormField
            label="Dinero inicial"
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
                {submitting ? 'Abriendo...' : 'Abrir caja'}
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
    ...typography.body,
    color: colors.inkSecondary,
    marginTop: -spacing.xs,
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
