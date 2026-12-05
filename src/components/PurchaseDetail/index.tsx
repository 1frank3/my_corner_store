import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, spacing, typography } from '@/constants/theme';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { PurchaseDetailHeader } from './PurchaseDetailHeader';
import { PurchaseDetailRow } from './PurchaseDetailRow';
import { PurchasePaymentModal } from './PurchasePaymentModal';
import { usePurchaseDetail } from './usePurchaseDetail';

interface PurchaseDetailViewProps {
  purchaseId: number;
}

export function PurchaseDetailView({ purchaseId }: PurchaseDetailViewProps) {
  const detail = usePurchaseDetail(purchaseId);

  if (detail.loading) {
    return <StateView mode="loading" title="Cargando compra..." />;
  }

  if (detail.error || !detail.purchase) {
    return (
      <StateView
        mode="error"
        title="No se pudo abrir"
        message={detail.error ?? 'Compra no encontrada.'}
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  const purchase = detail.purchase;
  const isPendingReception = purchase.receptionStatus === 'pending';
  const hasPendingBalance = purchase.pendingAmount > 0;
  const showReceive = isPendingReception && detail.canReceivePurchases;
  const showPayment = hasPendingBalance && detail.canRecordPayment;

  return (
    <View style={styles.container}>
      <FlatList
        data={purchase.items}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <PurchaseDetailHeader purchase={purchase} />
            <Text style={styles.sectionTitle}>Productos de la compra</Text>
          </View>
        }
        renderItem={({ item }) => (
          <PurchaseDetailRow
            title={item.productNameSnapshot}
            subtitle={`${item.quantity} × ${formatCurrency(item.unitCost)}`}
            amount={item.subtotal}
          />
        )}
        ListFooterComponent={
          purchase.payments.length > 0 ? (
            <View style={styles.paymentsSection}>
              <Text style={styles.paymentsTitle}>Historial de pagos</Text>
              {purchase.payments.map((payment) => (
                <PurchaseDetailRow
                  key={payment.id}
                  title={payment.notes}
                  subtitle={formatDateTime(payment.createdAt)}
                  amount={payment.amount}
                />
              ))}
            </View>
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
      />

      {showReceive ? (
        <PrimaryFooter
          label="Confirmar recepción"
          onPress={detail.handleConfirmReception}
          loading={detail.receiving}
          secondaryLabel={showPayment ? 'Registrar abono' : undefined}
          onSecondaryPress={showPayment ? detail.openPaymentModal : undefined}
        />
      ) : showPayment ? (
        <PrimaryFooter
          label="Registrar abono"
          onPress={detail.openPaymentModal}
        />
      ) : null}

      {detail.paymentModalVisible ? (
        <PurchasePaymentModal
          key={`pay-${purchase.id}-${purchase.pendingAmount}`}
          visible={detail.paymentModalVisible}
          pendingAmount={purchase.pendingAmount}
          submitting={detail.paying}
          submitError={detail.paymentError}
          onClose={detail.closePaymentModal}
          onSubmit={detail.handleSubmitPayment}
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
  headerBlock: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  paymentsTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.lg,
  },
  paymentsSection: {
    marginTop: spacing.lg,
  },
});
