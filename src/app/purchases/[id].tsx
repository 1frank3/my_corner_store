import { router, useLocalSearchParams } from 'expo-router';

import { PurchaseDetailView } from '@/components/PurchaseDetail';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';

export default function PurchaseDetailScreen() {
  const { permissions } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const purchaseId = id ? Number.parseInt(id, 10) : NaN;

  if (!permissions.canReceivePurchases) {
    return <AccessDeniedView />;
  }

  if (!Number.isSafeInteger(purchaseId) || purchaseId <= 0) {
    return (
      <StateView
        mode="error"
        title="Compra inválida"
        message="No se pudo identificar la compra seleccionada."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return <PurchaseDetailView purchaseId={purchaseId} />;
}
