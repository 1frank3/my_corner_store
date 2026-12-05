import { BusinessReports } from '@/components/BusinessReports';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { useAuth } from '@/hooks/useAuth';

export default function ReportsScreen() {
  const { permissions } = useAuth();

  if (!permissions.canViewReports) {
    return <AccessDeniedView />;
  }

  return <BusinessReports />;
}
