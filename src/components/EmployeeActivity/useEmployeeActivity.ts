import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { listEmployeeActivities } from '@/services/employees/employeesService';
import type { EmployeeActivityItem } from '@/types/employees';

export function useEmployeeActivity(employeeId: number) {
  const db = useSQLiteContext();
  const { employees, loading: authLoading } = useAuth();

  const employee = employees.find((item) => item.id === employeeId) ?? null;

  const [activities, setActivities] = useState<EmployeeActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadActivities = useCallback(async () => {
    try {
      const rows = await listEmployeeActivities(db, employeeId);
      setActivities(rows);
      setError(null);
    } catch {
      setError('No se pudo cargar la actividad del empleado.');
    } finally {
      setLoading(false);
    }
  }, [db, employeeId]);

  useFocusEffect(
    useCallback(() => {
      void loadActivities();
    }, [loadActivities])
  );

  return {
    employee,
    activities,
    loading: authLoading || loading,
    notFound: !authLoading && !employee,
    error,
    refreshActivities: loadActivities,
  };
}
