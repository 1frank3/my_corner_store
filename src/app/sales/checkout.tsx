import { PosCheckout } from '@/components/PosCheckout';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function SalesCheckoutScreen() {
  const { permissions } = useAuth();

  if (!permissions.canSell) {
    return <AccessDeniedView />;
  }

  return <PosCheckout />;
}
