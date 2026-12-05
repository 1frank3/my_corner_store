import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { ROLE_LABELS } from '@/constants/employees';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import { formatDateTime } from '@/utils/format';

import { useEmployeeActivity } from './useEmployeeActivity';

interface EmployeeActivityViewProps {
  employeeId: number;
}

export function EmployeeActivityView({ employeeId }: EmployeeActivityViewProps) {
  const view = useEmployeeActivity(employeeId);

  if (view.loading) {
    return <StateView mode="loading" title="Cargando actividad..." />;
  }

  if (view.notFound || !view.employee) {
    return (
      <StateView
        mode="error"
        title="Empleado no encontrado"
        message="No se pudo identificar al miembro del equipo."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  if (view.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={view.error}
        actionLabel="Reintentar"
        onAction={() => void view.refreshActivities()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={view.activities}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.card}>
              <Text style={styles.name}>{view.employee.name}</Text>
              <Text style={styles.meta}>
                {ROLE_LABELS[view.employee.role]}
                {view.employee.phone ? ` · ${view.employee.phone}` : ''}
              </Text>
              <Text style={styles.status}>
                Estado: {view.employee.isActive ? 'Activo' : 'Inactivo'}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Actividades realizadas</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.activityTitle}>{item.title}</Text>
            <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
            <Text style={styles.activityDate}>{formatDateTime(item.createdAt)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Este usuario todavía no tiene actividades registradas.
          </Text>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerBlock: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 4,
  },
  name: {
    ...typography.title,
    color: colors.ink,
  },
  meta: {
    ...typography.body,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  status: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 2,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  row: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    gap: 2,
  },
  activityTitle: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  activitySubtitle: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  activityDate: {
    ...typography.micro,
    ...typography.tabularNumbers,
    color: colors.inkMuted,
  },
  emptyText: {
    ...typography.body,
    color: colors.inkSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
});
