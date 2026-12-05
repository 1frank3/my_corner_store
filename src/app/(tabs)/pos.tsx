import { router, Stack } from 'expo-router';

import { PosTerminal } from '@/components/PosTerminal';
import { AccessDeniedView } from '@/components/ui/AccessDeniedView';
import { HeaderLinkButton } from '@/components/ui/HeaderLinkButton';
import { useAuth } from '@/hooks/useAuth';

export default function PosTabScreen() {
  const { permissions } = useAuth();

  if (!permissions.canSell) {
    return <AccessDeniedView showBack={false} />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Vender',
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
      <PosTerminal />
    </>
  );
}
