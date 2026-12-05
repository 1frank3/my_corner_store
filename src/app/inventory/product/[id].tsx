import { router, useLocalSearchParams } from 'expo-router';

import { ProductKardex } from '@/components/ProductKardex';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';

export default function ProductKardexScreen() {
  const { permissions } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const productId = id ? Number.parseInt(id, 10) : NaN;

  if (!permissions.canViewInventory) {
    return <AccessDeniedView />;
  }

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return (
      <StateView
        mode="error"
        title="Producto inválido"
        message="No se pudo identificar el producto solicitado."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return <ProductKardex productId={productId} />;
}
