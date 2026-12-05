import { router, Stack } from 'expo-router';

import { SalesHistory } from '@/components/SalesHistory';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { HeaderLinkButton } from '@/components/ui/HeaderLinkButton';
import { useAuth } from '@/hooks/useAuth';

export default function SalesTabScreen() {
  const { permissions } = useAuth();

  if (!permissions.canSell) {
    return <AccessDeniedView showBack={false} />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: permissions.canViewAllSales ? 'Ventas' : 'Mis ventas',
          headerLeft: permissions.canViewReports
            ? () => (
                <HeaderLinkButton
                  icon="bar-chart-outline"
                  label="Reportes"
                  onPress={() => router.push('/reports')}
                />
              )
            : undefined,
          headerRight: permissions.canAccessCash
            ? () => (
                <HeaderLinkButton
                  icon="wallet-outline"
                  label="Caja"
                  onPress={() => router.push('/cash')}
                />
              )
            : undefined,
        }}
      />
      <SalesHistory />
    </>
  );
}
