import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { StateView } from '@/components/ui/StateView';
import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { useTheme } from '@/hooks/useTheme';
import type { Product } from '@/types/catalog';

import { CatalogSearchFilter } from './CatalogSearchFilter';
import { CatalogSummaryBar } from './CatalogSummaryBar';
import { ProductRow } from './ProductRow';
import { useProductFilters } from './useProductFilters';

export function ProductList() {
  const { permissions } = useAuth();
  const { products, categories, loading, error, refreshCatalog } = useCatalog();
  const filters = useProductFilters(products);
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  const handleOpenProduct = useCallback(
    (product: Product) => {
      if (permissions.canManageCatalog) {
        router.push({
          pathname: '/product/[id]',
          params: { id: String(product.id) },
        });
        return;
      }
      if (permissions.canViewInventory) {
        router.push({
          pathname: '/inventory/product/[id]',
          params: { id: String(product.id) },
        });
      }
    },
    [permissions.canManageCatalog, permissions.canViewInventory]
  );

  if (loading) {
    return <StateView mode="loading" title="Cargando catálogo..." />;
  }

  if (error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={error}
        actionLabel="Reintentar"
        onAction={() => void refreshCatalog()}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View
        style={{
          paddingHorizontal: spacing.md,
          paddingTop: spacing.sm,
          paddingBottom: spacing.sm,
          gap: spacing.sm,
        }}
      >
        <CatalogSummaryBar
          totalCount={filters.summary.totalCount}
          lowStockCount={filters.summary.lowStockCount}
          outOfStockCount={filters.summary.outOfStockCount}
          activeFilter={filters.stockFilter}
          onSelectFilter={filters.setStockFilter}
        />

        <CatalogSearchFilter
          searchQuery={filters.searchQuery}
          onChangeSearch={filters.setSearchQuery}
          categories={categories}
          selectedCategoryId={filters.selectedCategoryId}
          onSelectCategory={filters.setSelectedCategoryId}
        />
      </View>

      {products.length === 0 ? (
        <StateView
          mode="empty"
          title="Todavía no hay productos"
          message={
            permissions.canManageCatalog
              ? 'Registra el primer artículo de tu pulpería con su precio de compra, venta y mínimo de alerta.'
              : 'Todavía no hay productos registrados en el catálogo.'
          }
          actionLabel={permissions.canManageCatalog ? 'Registrar producto' : undefined}
          onAction={
            permissions.canManageCatalog ? () => router.push('/product/new') : undefined
          }
        />
      ) : filters.filteredProducts.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin resultados"
          message="Ningún producto coincide con los filtros actuales."
          actionLabel={filters.hasActiveFilters ? 'Limpiar filtros' : undefined}
          onAction={filters.hasActiveFilters ? filters.clearFilters : undefined}
        />
      ) : (
        <View style={styles.container}>
          <FlatList
            data={filters.filteredProducts}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ProductRow
                product={item}
                showCost={permissions.canManageCatalog}
                onPress={
                  permissions.canManageCatalog || permissions.canViewInventory
                    ? handleOpenProduct
                    : undefined
                }
              />
            )}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: spacing.md,
              paddingTop: spacing.xxs,
              paddingBottom: 96,
              gap: spacing.xs,
            }}
          />
        </View>
      )}

      {permissions.canManageCatalog ? (
        <FloatingActionButton
          label="+ Nuevo producto"
          accessibilityLabel="Nuevo producto"
          onPress={() => router.push('/product/new')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
