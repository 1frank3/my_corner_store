import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing } from '@/constants/theme';
import type { Employee } from '@/types/employees';

import { EmployeeFormModal } from './EmployeeFormModal';
import { EmployeeRow } from './EmployeeRow';
import { useEmployeesManager } from './useEmployeesManager';

export function EmployeesManager() {
  const manager = useEmployeesManager();

  const handleOpenActivity = (employee: Employee) => {
    router.push({
      pathname: '/employees/[id]',
      params: { id: String(employee.id) },
    });
  };

  if (manager.loading) {
    return <StateView mode="loading" title="Cargando equipo..." />;
  }

  return (
    <View style={styles.container}>
      {manager.employees.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin empleados registrados"
          message="Registra a tus colaboradores y define qué actividades puede hacer cada uno."
          actionLabel="Nuevo empleado"
          onAction={manager.openCreateModal}
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={manager.employees}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <EmployeeRow
                employee={item}
                isCurrentOperator={item.id === manager.activeEmployeeId}
                onPress={handleOpenActivity}
                onEdit={manager.openEditModal}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      <PrimaryFooter label="Nuevo empleado" onPress={manager.openCreateModal} />

      {manager.modalVisible ? (
        <EmployeeFormModal
          key={
            manager.editingEmployee ? String(manager.editingEmployee.id) : 'new-employee'
          }
          visible={manager.modalVisible}
          editingEmployee={manager.editingEmployee}
          submitting={manager.submitting}
          submitError={manager.submitError}
          onClose={manager.closeModal}
          onSubmit={manager.handleSubmit}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  listContainer: {
    flex: 1,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});
