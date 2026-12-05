import { EmployeesManager } from '@/components/EmployeesManager';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function EmployeesScreen() {
  const { permissions } = useAuth();

  if (!permissions.canManageEmployees) {
    return <AccessDeniedView />;
  }

  return <EmployeesManager />;
}
