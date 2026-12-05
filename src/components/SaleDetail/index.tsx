import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing, typography } from '@/constants/theme';

import { CancelSaleModal } from './CancelSaleModal';
import { SaleDetailHeader } from './SaleDetailHeader';
import { SaleDetailItemRow } from './SaleDetailItemRow';
import { useSaleDetail } from './useSaleDetail';

interface SaleDetailViewProps {
  saleId: number;
}

export function SaleDetailView({ saleId }: SaleDetailViewProps) {
  const detail = useSaleDetail(saleId);

  if (detail.loading) {
    return <StateView mode="loading" title="Cargando venta..." />;
  }

  if (detail.error || !detail.sale) {
    return (
      <StateView
        mode="error"
        title="No se pudo abrir"
        message={detail.error ?? 'Venta no encontrada.'}
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  const isCompleted = detail.sale.status === 'completed';

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <SaleDetailHeader sale={detail.sale} />
        <Text style={styles.sectionTitle}>Productos vendidos</Text>
      </View>

      <View style={styles.listContainer}>
        <FlatList
          data={detail.sale.items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <SaleDetailItemRow item={item} />}
          contentContainerStyle={styles.listContent}
        />
      </View>

      {isCompleted && detail.canCancelSale ? (
        <PrimaryFooter
          label="Volver a vender"
          onPress={() => router.replace('/(tabs)/pos')}
          secondaryLabel="Cancelar venta"
          onSecondaryPress={detail.openCancelModal}
          secondaryTone="danger"
        />
      ) : (
        <PrimaryFooter
          label="Volver a ventas"
          onPress={() => router.back()}
        />
      )}

      {detail.cancelModalVisible ? (
        <CancelSaleModal
          key={`cancel-${detail.sale.id}`}
          visible={detail.cancelModalVisible}
          saleId={detail.sale.id}
          submitting={detail.cancelling}
          submitError={detail.cancelError}
          onClose={detail.closeCancelModal}
          onConfirm={detail.handleConfirmCancel}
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
