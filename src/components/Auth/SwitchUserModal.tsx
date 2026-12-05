import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  FlatList,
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
import { ROLE_LABELS } from '@/constants/employees';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { EmployeesDomainError } from '@/services/employees/errors';
import type { Employee } from '@/types/employees';

export function SwitchUserModal() {
  const {
    activeEmployee,
    permissions,
    employees,
    switchModalVisible,
    closeSwitchModal,
    switchEmployee,
  } = useAuth();
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!switchModalVisible) {
    return null;
  }

  const activeUsers = employees.filter((item) => item.isActive);

  const handleClose = () => {
    setSelectedEmployee(null);
    setPin('');
    setError(null);
    closeSwitchModal();
  };

  const handleSelectUser = (employee: Employee) => {
    if (employee.id === activeEmployee.id) {
      handleClose();
      return;
    }
    setSelectedEmployee(employee);
    setPin('');
    setError(null);
  };

  const handleVerifyPin = async () => {
    if (!selectedEmployee) {
      return;
    }
    if (!/^\d{4}$/.test(pin.trim())) {
      setError('Ingresa el PIN de 4 dígitos.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await switchEmployee(selectedEmployee.id, pin);
      setSelectedEmployee(null);
      setPin('');
    } catch (err) {
      setError(
        err instanceof EmployeesDomainError ? err.message : 'No se pudo cambiar de usuario.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEmployees = () => {
    handleClose();
    router.push('/employees');
  };

  return (
    <Modal
      visible={switchModalVisible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={[styles.backdrop, { paddingHorizontal: spacing.md }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              borderWidth: sizes.borderWidth,
              borderColor: colors.border,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <View style={[styles.headerRow, { gap: spacing.sm }]}>
            <Text style={[styles.title, typography.title, { color: colors.ink }]}>
              {selectedEmployee ? `Ingresar como ${selectedEmployee.name}` : 'Cambiar turno / usuario'}
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={handleClose}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={colors.inkSecondary} />
            </Pressable>
          </View>

          {selectedEmployee ? (
            <View style={{ gap: spacing.md }}>
              <Text
                style={[
                  typography.caption,
                  { color: colors.inkSecondary, marginTop: -spacing.xs },
                ]}
              >
                Perfil: {ROLE_LABELS[selectedEmployee.role]}
              </Text>

              {error ? <ErrorBanner message={error} /> : null}

              <FormField
                label="PIN de 4 dígitos"
                value={pin}
                onChangeText={(text) => {
                  setPin(text.replace(/\D/g, '').slice(0, 4));
                  setError(null);
                }}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={4}
                placeholder="••••"
                autoFocus
              />

              <View style={[styles.actions, { gap: spacing.sm }]}>
                <Pressable
                  accessibilityRole="button"
                  disabled={submitting}
                  onPress={() => {
                    setSelectedEmployee(null);
                    setPin('');
                    setError(null);
                  }}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    {
                      minHeight: sizes.buttonHeight,
                      paddingHorizontal: spacing.md,
                      borderRadius: radius.md,
                      borderWidth: sizes.borderWidth,
                      borderColor: colors.borderStrong,
                      backgroundColor: colors.surface,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[typography.bodyMedium, { color: colors.ink }]}>Atrás</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  disabled={submitting}
                  onPress={() => void handleVerifyPin()}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    {
                      minHeight: sizes.buttonHeight,
                      paddingHorizontal: spacing.lg,
                      borderRadius: radius.md,
                      backgroundColor:
                        pressed && !submitting ? colors.primaryPressed : colors.primary,
                    },
                    submitting && styles.disabled,
                  ]}
                >
                  <Text style={[typography.bodyMedium, { color: colors.onPrimary }]}>
                    {submitting ? 'Verificando...' : 'Entrar'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              <Text
                style={[
                  typography.caption,
                  { color: colors.inkSecondary, marginTop: -spacing.xs },
                ]}
              >
                Usuario actual: {activeEmployee.name} ({ROLE_LABELS[activeEmployee.role]})
              </Text>

              <FlatList
                data={activeUsers}
                keyExtractor={(item) => String(item.id)}
                style={[
                  styles.list,
                  {
                    borderWidth: sizes.borderWidth,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
                renderItem={({ item }) => {
                  const isCurrent = item.id === activeEmployee.id;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleSelectUser(item)}
                      style={({ pressed }) => [
                        styles.userRow,
                        {
                          minHeight: sizes.listRowMinHeight,
                          paddingHorizontal: spacing.md,
                          paddingVertical: spacing.sm,
                          borderBottomWidth: sizes.borderWidth,
                          borderBottomColor: colors.border,
                          backgroundColor: isCurrent ? colors.accentSubtle : colors.surface,
                        },
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={styles.userInfo}>
                        <Text style={[typography.bodyMedium, { color: colors.ink }]}>
                          {item.name}
                        </Text>
                        <Text style={[typography.caption, { color: colors.inkSecondary }]}>
                          {ROLE_LABELS[item.role]}
                        </Text>
                      </View>
                      {isCurrent ? (
                        <Ionicons name="checkmark" size={20} color={colors.accent} />
                      ) : (
                        <Ionicons name="lock-closed-outline" size={18} color={colors.inkMuted} />
                      )}
                    </Pressable>
                  );
                }}
              />

              {permissions.canManageEmployees ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleOpenEmployees}
                  style={({ pressed }) => [
                    styles.manageButton,
                    {
                      minHeight: sizes.buttonHeight,
                      borderRadius: radius.md,
                      backgroundColor: colors.accentSubtle,
                      borderWidth: sizes.borderWidth,
                      borderColor: colors.accentBorder,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[typography.bodyMedium, { color: colors.accentText }]}>
                    Administrar empleados y PINs
                  </Text>
                </Pressable>
              ) : null}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 15, 29, 0.56)',
    justifyContent: 'center',
  },
  dialog: {
    maxHeight: '80%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    maxHeight: 280,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  manageButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.8,
  },
});
