import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ROLE_LABELS } from '@/constants/employees';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Employee } from '@/types/employees';

interface EmployeeRowProps {
  employee: Employee;
  isCurrentOperator: boolean;
  onPress: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
}

export function EmployeeRow({
  employee,
  isCurrentOperator,
  onPress,
  onEdit,
}: EmployeeRowProps) {
  const metaParts = [ROLE_LABELS[employee.role]];
  if (employee.phone) {
    metaParts.push(employee.phone);
  }

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPress(employee)}
        style={({ pressed }) => [styles.infoColumn, pressed && styles.pressed]}
      >
        <Text style={[styles.name, !employee.isActive && styles.inactiveText]}>
          {employee.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {metaParts.join(' · ')}
        </Text>
      </Pressable>

      <View style={styles.rightActions}>
        {!employee.isActive ? (
          <View style={styles.inactiveTag}>
            <Text style={styles.inactiveTagText}>Inactivo</Text>
          </View>
        ) : isCurrentOperator ? (
          <View style={styles.currentTag}>
            <Text style={styles.currentTagText}>En turno</Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Editar ${employee.name}`}
          hitSlop={6}
          onPress={() => onEdit(employee)}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Ionicons name="create-outline" size={20} color={colors.secondary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.listRowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  infoColumn: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  inactiveText: {
    color: colors.inkMuted,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  currentTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySubtle,
  },
  currentTagText: {
    ...typography.micro,
    color: colors.primary,
  },
  inactiveTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerSubtle,
  },
  inactiveTagText: {
    ...typography.micro,
    color: colors.danger,
  },
  iconButton: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
