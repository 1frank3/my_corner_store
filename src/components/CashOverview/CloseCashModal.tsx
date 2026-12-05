import { useMemo, useState } from 'react';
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

interface CloseCashModalProps {
  visible: boolean;
  expectedAmount: number;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onConfirm: (countedAmount: number, notes: string) => Promise<void>;
}

export function CloseCashModal({
  visible,
  expectedAmount,
  submitting,
  submitError,
  onClose,
  onConfirm,
}: CloseCashModalProps) {
  const [countedText, setCountedText] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  const differencePreview = useMemo(() => {
    const parsed = parseDecimalInput(countedText);
    if (parsed === null) {
      return null;
    }
    return roundCurrency(parsed - expectedAmount);
  }, [countedText, expectedAmount]);

  const handleConfirm = async () => {
    const parsed = parseDecimalInput(countedText);
    if (parsed === null || parsed < 0) {
      setFieldError('Ingresa el dinero contado realmente (0 o mayor).');
      return;
    }

    await onConfirm(roundCurrency(parsed), notes.trim());
  };

  let diffLabel = '';
  let diffTone: 'success' | 'secondary' | 'danger' = 'success';
  if (differencePreview !== null) {
    if (differencePreview === 0) {
      diffLabel = 'Caja cuadrada (sin diferencia)';
      diffTone = 'success';
    } else if (differencePreview > 0) {
      diffLabel = `Sobrante: +${formatCurrency(differencePreview)}`;
      diffTone = 'secondary';
    } else {
      diffLabel = `Faltante: -${formatCurrency(Math.abs(differencePreview))}`;
      diffTone = 'danger';
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>Cierre de caja</Text>

          <View style={styles.expectedBox}>
            <Text style={styles.expectedLabel}>Debería haber en caja</Text>
            <Text style={styles.expectedValue}>{formatCurrency(expectedAmount)}</Text>
          </View>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <View style={styles.fields}>
            <FormField
              label="Dinero contado físicamente"
              prefix="C$"
              value={countedText}
              onChangeText={(text) => {
                setCountedText(text);
                if (fieldError) {
                  setFieldError(undefined);
                }
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              error={fieldError}
            />

            {differencePreview !== null ? (
              <View
                style={[
                  styles.diffBox,
                  diffTone === 'success' && styles.diffSuccess,
                  diffTone === 'secondary' && styles.diffSecondary,
                  diffTone === 'danger' && styles.diffDanger,
                ]}
              >
                <Text
                  style={[
                    styles.diffText,
                    diffTone === 'success' && styles.diffTextSuccess,
                    diffTone === 'secondary' && styles.diffTextSecondary,
                    diffTone === 'danger' && styles.diffTextDanger,
                  ]}
                >
                  {diffLabel}
                </Text>
              </View>
            ) : null}

            <FormField
              label="Observaciones (opcional)"
              value={notes}
              onChangeText={setNotes}
              placeholder="Ej. Cierre turno tarde"
              multiline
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
                {submitting ? 'Cerrando...' : 'Confirmar cierre'}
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
  expectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  expectedLabel: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  expectedValue: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  fields: {
    gap: spacing.md,
  },
  diffBox: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  diffSuccess: {
    backgroundColor: colors.successSubtle,
  },
  diffSecondary: {
    backgroundColor: colors.secondarySubtle,
  },
  diffDanger: {
    backgroundColor: colors.dangerSubtle,
  },
  diffText: {
    ...typography.caption,
    ...typography.tabularNumbers,
    fontWeight: '600',
  },
  diffTextSuccess: {
    color: colors.success,
  },
  diffTextSecondary: {
    color: colors.secondary,
  },
  diffTextDanger: {
    color: colors.danger,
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
