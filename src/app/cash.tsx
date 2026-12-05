import { CashOverview } from '@/components/CashOverview';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function CashScreen() {
  const { permissions } = useAuth();

  if (!permissions.canAccessCash) {
    return <AccessDeniedView />;
  }

  return <CashOverview />;
}
