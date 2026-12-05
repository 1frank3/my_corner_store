import { router, Stack } from 'expo-router';

import { InventoryOverview } from '@/components/InventoryOverview';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { HeaderLinkButton } from '@/components/ui/HeaderLinkButton';
import { useAuth } from '@/hooks/useAuth';

export default function InventoryTabScreen() {
  const { permissions } = useAuth();

  if (!permissions.canViewInventory) {
    return <AccessDeniedView showBack={false} />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Inventario',
          headerRight: permissions.canReceivePurchases
            ? () => (
                <HeaderLinkButton
                  icon="bag-handle-outline"
                  label="Compras"
                  onPress={() => router.push('/purchases')}
                />
              )
            : undefined,
        }}
      />
      <InventoryOverview />
    </>
  );
}
