import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogSearchFilter } from '@/components/ProductList/CatalogSearchFilter';
import { StateView } from '@/components/ui/StateView';
import { useTheme } from '@/hooks/useTheme';

import { PosCartBar } from './PosCartBar';
import { PosProductRow } from './PosProductRow';
import { QuantityInputModal } from './QuantityInputModal';
import { usePosTerminal } from './usePosTerminal';

export function PosTerminal() {
  const pos = usePosTerminal();
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  if (pos.loading) {
    return <StateView mode="loading" title="Cargando punto de venta..." />;
  }

  if (pos.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={pos.error}
        actionLabel="Reintentar"
        onAction={() => void pos.refreshCatalog()}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.filterSection,
          {
            paddingHorizontal: spacing.md,
            paddingTop: spacing.sm,
            paddingBottom: spacing.sm,
            gap: spacing.sm,
          },
        ]}
      >
        {!pos.isCashOpen && pos.canOpenCash ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/cash')}
            style={({ pressed }) => [
              styles.cashNotice,
              {
                gap: spacing.xs,
                backgroundColor: colors.warningSubtle,
                borderWidth: sizes.borderWidth,
                borderColor: colors.warningBorder,
                borderRadius: radius.md,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
              },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="lock-closed-outline" size={16} color={colors.warning} />
            <Text
              style={[
                styles.cashNoticeText,
                typography.caption,
                { color: colors.warningText },
              ]}
            >
              Caja cerrada · Toca aquí para abrir turno
            </Text>
            <Ionicons name="chevron-forward" size={15} color={colors.warningText} />
          </Pressable>
        ) : null}

        <CatalogSearchFilter
          searchQuery={pos.searchQuery}
          onChangeSearch={pos.setSearchQuery}
          categories={pos.categories}
          selectedCategoryId={pos.selectedCategoryId}
          onSelectCategory={pos.setSelectedCategoryId}
        />
      </View>

      {pos.products.length === 0 ? (
        <StateView
          mode="empty"
          title="Todavía no hay productos"
          message="Agrega productos en el catálogo para comenzar a registrar ventas."
          actionLabel={pos.canCreateProduct ? 'Registrar producto' : undefined}
          onAction={pos.canCreateProduct ? () => router.push('/product/new') : undefined}
        />
      ) : pos.filteredProducts.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin resultados"
          message="Ningún producto coincide con tu búsqueda."
          actionLabel={pos.hasActiveFilters ? 'Limpiar filtros' : undefined}
          onAction={pos.hasActiveFilters ? pos.clearFilters : undefined}
        />
      ) : (
        <View
          style={[
            styles.listContainer,
            {
              borderTopWidth: sizes.borderWidth,
              borderTopColor: colors.border,
            },
          ]}
        >
          <FlatList
            data={pos.filteredProducts}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const qty =
                pos.cart.items.find((c) => c.productId === item.id)?.quantity ?? 0;
              return (
                <PosProductRow
                  product={item}
                  quantityInCart={qty}
                  onAdd={pos.cart.addItem}
                  onDecrement={pos.cart.decrementItem}
                  onEditQuantity={pos.setEditingProduct}
                />
              );
            }}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.md }}
          />
        </View>
      )}

      <PosCartBar
        totalItems={pos.cart.totalItems}
        totalAmount={pos.cart.totalAmount}
        onClear={pos.cart.clearCart}
        onCheckout={pos.openCheckout}
      />

      {pos.editingProduct ? (
        <QuantityInputModal
          key={`qty-${pos.editingProduct.id}`}
          visible={Boolean(pos.editingProduct)}
          product={pos.editingProduct}
          currentQuantity={
            pos.cart.items.find((c) => c.productId === pos.editingProduct?.id)
              ?.quantity ?? 1
          }
          onClose={() => pos.setEditingProduct(null)}
          onConfirm={pos.cart.setItemQuantity}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterSection: {},
  cashNotice: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cashNoticeText: {
    flex: 1,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  listContainer: {
    flex: 1,
  },
});
