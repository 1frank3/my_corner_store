import { router, useLocalSearchParams } from 'expo-router';

import { EmployeeActivityView } from '@/components/EmployeeActivity';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';

export default function EmployeeActivityScreen() {
  const { permissions } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const employeeId = id ? Number.parseInt(id, 10) : NaN;

  if (!permissions.canManageEmployees) {
    return <AccessDeniedView />;
  }

  if (!Number.isSafeInteger(employeeId) || employeeId <= 0) {
    return (
      <StateView
        mode="error"
        title="Empleado inválido"
        message="No se pudo identificar al miembro del equipo."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return <EmployeeActivityView employeeId={employeeId} />;
}
