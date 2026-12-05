import { router, useLocalSearchParams } from 'expo-router';

import { SaleDetailView } from '@/components/SaleDetail';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';

export default function SaleDetailScreen() {
  const { permissions } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const saleId = id ? Number.parseInt(id, 10) : NaN;

  if (!permissions.canSell) {
    return <AccessDeniedView />;
  }

  if (!Number.isSafeInteger(saleId) || saleId <= 0) {
    return (
      <StateView
        mode="error"
        title="Venta inválida"
        message="No se pudo identificar la venta seleccionada."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return <SaleDetailView saleId={saleId} />;
}
