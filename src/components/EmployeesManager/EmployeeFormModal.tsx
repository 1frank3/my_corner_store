import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FormField } from '@/components/ui/FormField';
import { ROLE_OPTIONS } from '@/constants/employees';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Employee, EmployeeInput, EmployeeRole } from '@/types/employees';

import {
  type EmployeeFormErrors,
  type EmployeeFormValues,
  validateEmployeeForm,
} from './validateEmployee';

interface EmployeeFormModalProps {
  visible: boolean;
  editingEmployee: Employee | null;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit: (input: EmployeeInput) => Promise<void>;
}

export function EmployeeFormModal({
  visible,
  editingEmployee,
  submitting,
  submitError,
  onClose,
  onSubmit,
}: EmployeeFormModalProps) {
  const [values, setValues] = useState<EmployeeFormValues>({
    name: editingEmployee?.name ?? '',
    phone: editingEmployee?.phone ?? '',
    role: editingEmployee?.role ?? 'sales_clerk',
    pin: editingEmployee?.pin ?? '',
    isActive: editingEmployee?.isActive ?? true,
  });
  const [errors, setErrors] = useState<EmployeeFormErrors>({});

  const updateField = <K extends keyof EmployeeFormValues>(
    field: K,
    value: EmployeeFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSave = async () => {
    const validation = validateEmployeeForm(values);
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
            {editingEmployee ? 'Editar empleado' : 'Nuevo empleado'}
          </Text>

          {submitError ? <ErrorBanner message={submitError} /> : null}

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.fields}
            keyboardShouldPersistTaps="handled"
          >
            <FormField
              label="Nombre"
              value={values.name}
              onChangeText={(text) => updateField('name', text)}
              placeholder="Ej. María López"
              error={errors.name}
            />

            <FormField
              label="Teléfono (opcional)"
              value={values.phone}
              onChangeText={(text) => updateField('phone', text)}
              keyboardType="phone-pad"
              placeholder="Ej. 8888-1234"
            />

            <View style={styles.roleGroup}>
              <Text style={styles.label}>Rol y permisos</Text>
              {ROLE_OPTIONS.map((option) => {
                const isSelected = values.role === option.key;
                return (
                  <Pressable
                    key={option.key}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => updateField('role', option.key as EmployeeRole)}
                    style={[styles.roleOption, isSelected && styles.roleOptionSelected]}
                  >
                    <Text
                      style={[
                        styles.roleTitle,
                        isSelected && styles.roleTitleSelected,
                      ]}
                    >
                      {option.label}
                    </Text>
                    <Text
                      style={[
                        styles.roleDesc,
                        isSelected && styles.roleDescSelected,
                      ]}
                    >
                      {option.description}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <FormField
              label="PIN de acceso (4 dígitos)"
              value={values.pin}
              onChangeText={(text) =>
                updateField('pin', text.replace(/\D/g, '').slice(0, 4))
              }
              keyboardType="number-pad"
              maxLength={4}
              placeholder="Ej. 2580"
              error={errors.pin}
            />

            {editingEmployee ? (
              <View style={styles.switchRow}>
                <View style={styles.switchInfo}>
                  <Text style={styles.switchLabel}>Empleado activo</Text>
                  <Text style={styles.switchHint}>
                    Los usuarios inactivos no pueden iniciar turno.
                  </Text>
                </View>
                <Switch
                  value={values.isActive}
                  onValueChange={(next) => updateField('isActive', next)}
                  trackColor={{ false: colors.borderStrong, true: colors.primary }}
                  thumbColor={colors.surface}
                />
              </View>
            ) : null}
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
    maxHeight: '88%',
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
  roleGroup: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  roleOption: {
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    padding: spacing.sm,
    gap: 2,
  },
  roleOptionSelected: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  roleTitle: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  roleTitleSelected: {
    color: colors.onSecondary,
  },
  roleDesc: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  roleDescSelected: {
    color: colors.secondarySubtle,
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
  switchLabel: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  switchHint: {
    ...typography.caption,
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
