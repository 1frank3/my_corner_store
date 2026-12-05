import { useCallback, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { EmployeesDomainError } from '@/services/employees/errors';
import type { Employee, EmployeeInput } from '@/types/employees';

export function useEmployeesManager() {
  const { employees, activeEmployee, loading, saveEmployee, refreshEmployees } =
    useAuth();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const openCreateModal = useCallback(() => {
    setEditingEmployee(null);
    setSubmitError(null);
    setModalVisible(true);
  }, []);

  const openEditModal = useCallback((employee: Employee) => {
    setEditingEmployee(employee);
    setSubmitError(null);
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const handleSubmit = useCallback(
    async (input: EmployeeInput) => {
      try {
        setSubmitting(true);
        setSubmitError(null);
        await saveEmployee(input, editingEmployee?.id);
        setModalVisible(false);
      } catch (err) {
        setSubmitError(
          err instanceof EmployeesDomainError
            ? err.message
            : 'No se pudo guardar el empleado.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [editingEmployee, saveEmployee]
  );

  return {
    employees,
    activeEmployeeId: activeEmployee.id,
    loading,
    modalVisible,
    editingEmployee,
    submitting,
    submitError,
    refreshEmployees,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
  };
}
