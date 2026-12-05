import { router, Stack } from 'expo-router';

import { PurchasesList } from '@/components/PurchasesList';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { HeaderLinkButton } from '@/components/ui/HeaderLinkButton';
import { useAuth } from '@/hooks/useAuth';

export default function PurchasesScreen() {
  const { permissions } = useAuth();

  if (!permissions.canReceivePurchases) {
    return <AccessDeniedView />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Compras',
          headerRight: permissions.canManageSuppliers
            ? () => (
                <HeaderLinkButton
                  icon="people-outline"
                  label="Proveedores"
                  onPress={() => router.push('/suppliers')}
                />
              )
            : undefined,
        }}
      />
      <PurchasesList />
    </>
  );
}
