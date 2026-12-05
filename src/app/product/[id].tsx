import { router, useLocalSearchParams } from 'expo-router';

import { ProductForm } from '@/components/ProductForm';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';

export default function EditProductScreen() {
  const { permissions } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const productId = id ? Number.parseInt(id, 10) : NaN;

  if (!permissions.canManageCatalog) {
    return <AccessDeniedView />;
  }

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return (
      <StateView
        mode="error"
        title="Producto inválido"
        message="No se pudo identificar el producto seleccionado."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return <ProductForm productId={productId} />;
}
