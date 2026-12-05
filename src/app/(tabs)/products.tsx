import { router, Stack } from 'expo-router';

import { ProductList } from '@/components/ProductList';
import { HeaderLinkButton } from '@/components/ui/HeaderLinkButton';
import { useAuth } from '@/hooks/useAuth';

export default function ProductsTabScreen() {
  const { permissions } = useAuth();

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Productos',
          headerRight: permissions.canManageCatalog
            ? () => (
                <HeaderLinkButton
                  icon="pricetags-outline"
                  label="Categorías"
                  onPress={() => router.push('/categories')}
                />
              )
            : undefined,
        }}
      />
      <ProductList />
    </>
  );
}
