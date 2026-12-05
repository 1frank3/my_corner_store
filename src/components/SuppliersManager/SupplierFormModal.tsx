import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Supplier, SupplierInput } from '@/types/purchases';

import {
  type SupplierFormErrors,
  type SupplierFormValues,
  validateSupplierForm,
} from './validateSupplier';

interface SupplierFormModalProps {
  visible: boolean;
  editingSupplier: Supplier | null;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit: (input: SupplierInput) => Promise<void>;
}

export function SupplierFormModal({
  visible,
  editingSupplier,
  submitting,
  submitError,
  onClose,
  onSubmit,
}: SupplierFormModalProps) {
  const [values, setValues] = useState<SupplierFormValues>({
    name: editingSupplier?.name ?? '',
    phone: editingSupplier?.phone ?? '',
    address: editingSupplier?.address ?? '',
    notes: editingSupplier?.notes ?? '',
  });
  const [errors, setErrors] = useState<SupplierFormErrors>({});

  const updateField = <K extends keyof SupplierFormValues>(
    field: K,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSave = async () => {
    const validation = validateSupplierForm(values);
    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      return;
    }

    await onSubmit(validation.parsed);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>
            {editingSupplier ? 'Editar proveedor' : 'Nuevo proveedor'}
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.fields}
            keyboardShouldPersistTaps="handled"
          >
            <FormField
              label="Nombre del proveedor"
              value={values.name}
              onChangeText={(text) => updateField('name', text)}
              placeholder="Ej. Distribuidora Central"
              error={errors.name}
            />

            <FormField
              label="Teléfono (opcional)"
              value={values.phone}
              onChangeText={(text) => updateField('phone', text)}
              keyboardType="phone-pad"
              placeholder="Ej. 8888-0000"
            />

            <FormField
              label="Dirección (opcional)"
              value={values.address}
              onChangeText={(text) => updateField('address', text)}
              placeholder="Ej. Mercado Oriental, módulo 12"
            />

            <FormField
              label="Productos habituales / observaciones"
              value={values.notes}
              onChangeText={(text) => updateField('notes', text)}
              placeholder="Ej. Vende granos y aceite; entrega los martes"
              multiline
            />
          </ScrollView>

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
              onPress={() => void handleSave()}
              style={({ pressed }) => [
                styles.saveButton,
                submitting && styles.disabled,
                pressed && styles.savePressed,
              ]}
            >
              <Text style={styles.saveText}>
                {submitting ? 'Guardando...' : 'Guardar'}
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
    maxHeight: '85%',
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
  scroll: {
    flexGrow: 0,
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
