import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing } from '@/constants/theme';
import type { InventoryMovement } from '@/types/inventory';

import { InventoryFilterBar } from './InventoryFilterBar';
import { MovementRow } from './MovementRow';
import { useInventoryOverview } from './useInventoryOverview';

export function InventoryOverview() {
  const inventory = useInventoryOverview();

  const handleOpenProductKardex = useCallback((movement: InventoryMovement) => {
    router.push({
      pathname: '/inventory/product/[id]',
      params: { id: String(movement.productId) },
    });
  }, []);

  if (inventory.loading) {
    return <StateView mode="loading" title="Cargando movimientos..." />;
  }

  if (inventory.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={inventory.error}
        actionLabel="Reintentar"
        onAction={() => void inventory.refreshMovements()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.controlsSection}>
        <InventoryFilterBar
          searchQuery={inventory.searchQuery}
          onChangeSearch={inventory.setSearchQuery}
          directionFilter={inventory.directionFilter}
          onSelectDirection={inventory.setDirectionFilter}
        />
      </View>

      {inventory.movements.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin movimientos aún"
          message="Aquí aparecerán las entradas, salidas, mermas por daño o vencimiento y ajustes de inventario."
          actionLabel="Registrar ajuste"
          onAction={() => router.push('/inventory/adjust')}
        />
      ) : inventory.filteredMovements.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin resultados"
          message="Ningún movimiento coincide con los filtros actuales."
          actionLabel={inventory.hasActiveFilters ? 'Limpiar filtros' : undefined}
          onAction={inventory.hasActiveFilters ? inventory.clearFilters : undefined}
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={inventory.filteredMovements}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <MovementRow movement={item} onPress={handleOpenProductKardex} />
            )}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      <FloatingActionButton
        label="+ Registrar ajuste"
        accessibilityLabel="Registrar ajuste o merma"
        onPress={() => router.push('/inventory/adjust')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  controlsSection: {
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
