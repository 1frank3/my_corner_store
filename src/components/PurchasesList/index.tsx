import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import type { Purchase } from '@/types/purchases';

import { PurchaseRow } from './PurchaseRow';
import { PurchasesSummaryHeader } from './PurchasesSummaryHeader';
import { usePurchasesList } from './usePurchasesList';

export function PurchasesList() {
  const { permissions } = useAuth();
  const list = usePurchasesList();

  const handleOpenPurchase = useCallback((purchase: Purchase) => {
    router.push({
      pathname: '/purchases/[id]',
      params: { id: String(purchase.id) },
    });
  }, []);

  if (list.loading) {
    return <StateView mode="loading" title="Cargando compras..." />;
  }

  if (list.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={list.error}
        actionLabel="Reintentar"
        onAction={() => void list.refreshPurchases()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <PurchasesSummaryHeader
          totalPendingDebt={list.summary.totalPendingDebt}
          pendingReceptionCount={list.summary.pendingReceptionCount}
          activeFilter={list.filter}
          onSelectFilter={list.setFilter}
          searchQuery={list.searchQuery}
          onChangeSearch={list.setSearchQuery}
        />
      </View>

      {list.purchases.length === 0 ? (
        <StateView
          mode="empty"
          title="Todavía no hay compras"
          message={
            permissions.canCreatePurchases
              ? 'Registra pedidos o compras a tus proveedores para controlar recepciones e ingresos de mercadería.'
              : 'Todavía no hay compras pendientes de recibir.'
          }
          actionLabel={permissions.canCreatePurchases ? 'Registrar compra' : undefined}
          onAction={
            permissions.canCreatePurchases ? () => router.push('/purchases/new') : undefined
          }
        />
      ) : list.filteredPurchases.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin compras en este filtro"
          message="Prueba cambiando el filtro para ver otras compras."
          actionLabel="Ver todas"
          onAction={() => list.setFilter('all')}
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={list.filteredPurchases}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <PurchaseRow purchase={item} onPress={handleOpenPurchase} />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      {permissions.canCreatePurchases ? (
        <FloatingActionButton
          label="+ Nueva compra"
          accessibilityLabel="Registrar nueva compra"
          onPress={() => router.push('/purchases/new')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  listContainer: {
    flex: 1,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  listContent: {
    paddingBottom: 96,
  },
});
