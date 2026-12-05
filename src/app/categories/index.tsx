import { CategoriesManager } from '@/components/CategoriesManager';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function CategoriesScreen() {
  const { permissions } = useAuth();

  if (!permissions.canManageCatalog) {
    return <AccessDeniedView />;
  }

  return <CategoriesManager />;
}
