import { router, useLocalSearchParams } from 'expo-router';

import { CashSessionDetailView } from '@/components/CashSessionDetail';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';

export default function CashSessionDetailScreen() {
  const { permissions } = useAuth();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const sessionId = id ? Number.parseInt(id, 10) : NaN;

  if (!permissions.canAccessCash) {
    return <AccessDeniedView />;
  }

  if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
    return (
      <StateView
        mode="error"
        title="Cierre inválido"
        message="No se pudo identificar el cierre de caja seleccionado."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return <CashSessionDetailView sessionId={sessionId} />;
}
