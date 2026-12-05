import { PurchaseForm } from '@/components/PurchaseForm';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function NewPurchaseScreen() {
  const { permissions } = useAuth();

  if (!permissions.canCreatePurchases) {
    return <AccessDeniedView />;
  }

  return <PurchaseForm />;
}
