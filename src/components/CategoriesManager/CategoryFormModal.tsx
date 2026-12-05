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
import type { Category, CategoryInput } from '@/types/catalog';

import {
  type CategoryFormErrors,
  type CategoryFormValues,
  validateCategoryForm,
} from './validateCategory';

interface CategoryFormModalProps {
  visible: boolean;
  editingCategory: Category | null;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit: (input: CategoryInput) => Promise<void>;
}

export function CategoryFormModal({
  visible,
  editingCategory,
  submitting,
  submitError,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const [values, setValues] = useState<CategoryFormValues>({
    name: editingCategory?.name ?? '',
    description: editingCategory?.description ?? '',
  });
  const [errors, setErrors] = useState<CategoryFormErrors>({});

  const handleSave = async () => {
    const validation = validateCategoryForm(values);
    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      return;
    }

    await onSubmit(validation.parsed);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>
            {editingCategory ? 'Editar categoría' : 'Nueva categoría'}
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <View style={styles.fields}>
            <FormField
              label="Nombre"
              value={values.name}
              onChangeText={(text) => {
                setValues((prev) => ({ ...prev, name: text }));
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="Ej. Panadería"
              error={errors.name}
            />

            <FormField
              label="Descripción (opcional)"
              value={values.description}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, description: text }))
              }
              placeholder="Ej. Pan dulce, pan simple y repostería"
            />
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={submitting}
              onPress={onClose}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.pressed,
              ]}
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
