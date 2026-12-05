import { ProductForm } from '@/components/ProductForm';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function NewProductScreen() {
  const { permissions } = useAuth();

  if (!permissions.canManageCatalog) {
    return <AccessDeniedView />;
  }

  return <ProductForm />;
}
