import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { MovementRow } from '@/components/InventoryOverview/MovementRow';
import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

import { KardexProductHeader } from './KardexProductHeader';
import { useProductKardex } from './useProductKardex';

interface ProductKardexProps {
  productId: number;
}

export function ProductKardex({ productId }: ProductKardexProps) {
  const { permissions } = useAuth();
  const kardex = useProductKardex(productId);

  if (kardex.loading) {
    return <StateView mode="loading" title="Cargando historial..." />;
  }

  if (kardex.notFound || !kardex.product) {
    return (
      <StateView
        mode="error"
        title="Producto no encontrado"
        message="No se pudo identificar el producto solicitado."
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  if (kardex.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={kardex.error}
        actionLabel="Reintentar"
        onAction={() => void kardex.refreshMovements()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <KardexProductHeader product={kardex.product} />
        <Text style={styles.sectionTitle}>Movimientos registrados</Text>
      </View>

      {kardex.movements.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin movimientos todavía"
          message="Cuando registres entradas, ventas o mermas de este producto aparecerán aquí."
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={kardex.movements}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <MovementRow movement={item} showProductName={false} />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      {permissions.canAdjustInventory ? (
        <PrimaryFooter
          label="Registrar ajuste / merma"
          onPress={() =>
            router.push({
              pathname: '/inventory/adjust',
              params: { productId: String(productId) },
            })
          }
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
    paddingBottom: spacing.xs,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  listContainer: {
    flex: 1,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});
