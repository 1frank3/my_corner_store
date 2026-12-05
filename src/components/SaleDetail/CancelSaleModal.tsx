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

interface CancelSaleModalProps {
  visible: boolean;
  saleId: number;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

export function CancelSaleModal({
  visible,
  saleId,
  submitting,
  submitError,
  onClose,
  onConfirm,
}: CancelSaleModalProps) {
  const [reason, setReason] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  const handlePressConfirm = async () => {
    if (reason.trim().length < 3) {
      setFieldError('Indica el motivo de la cancelación (mínimo 3 caracteres).');
      return;
    }
    await onConfirm(reason.trim());
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>Cancelar venta #{saleId}</Text>
          <Text style={styles.description}>
            La venta quedará registrada como cancelada y todas las unidades volverán automáticamente al inventario.
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <FormField
            label="Motivo de cancelación"
            value={reason}
            onChangeText={(text) => {
              setReason(text);
              if (fieldError) {
                setFieldError(undefined);
              }
            }}
            placeholder="Ej. Cobro registrado por error"
            multiline
            error={fieldError}
          />

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={onClose}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>Volver</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={() => void handlePressConfirm()}
              style={({ pressed }) => [
                styles.confirmButton,
                submitting && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.confirmText}>
                {submitting ? 'Cancelando...' : 'Confirmar cancelación'}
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
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  description: {
    ...typography.body,
    color: colors.inkSecondary,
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
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.danger,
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
