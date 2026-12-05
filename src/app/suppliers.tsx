import { SuppliersManager } from '@/components/SuppliersManager';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function SuppliersScreen() {
  const { permissions } = useAuth();

  if (!permissions.canManageSuppliers) {
    return <AccessDeniedView />;
  }

  return <SuppliersManager />;
}
