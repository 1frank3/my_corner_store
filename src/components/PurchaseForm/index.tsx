import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { ProductPickerModal } from '@/components/StockAdjustmentForm/ProductPickerModal';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, spacing } from '@/constants/theme';

import { PurchaseItemsSection } from './PurchaseItemsSection';
import { PurchasePaymentSection } from './PurchasePaymentSection';
import { PurchaseSupplierSection } from './PurchaseSupplierSection';
import { SupplierPickerModal } from './SupplierPickerModal';
import { usePurchaseForm } from './usePurchaseForm';

export function PurchaseForm() {
  const form = usePurchaseForm();

  if (form.loading) {
    return <StateView mode="loading" title="Preparando compra..." />;
  }

  if (form.loadError) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={form.loadError}
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  if (!form.hasSuppliers) {
    return (
      <StateView
        mode="empty"
        title="Primero registra un proveedor"
        message="Toda compra debe estar asociada a un proveedor."
        actionLabel="Registrar proveedor"
        onAction={() => router.push('/suppliers')}
      />
    );
  }

  if (!form.hasProducts) {
    return (
      <StateView
        mode="empty"
        title="No hay productos en el catálogo"
        message="Registra al menos un producto antes de ingresar una compra."
        actionLabel="Registrar producto"
        onAction={() => router.push('/product/new')}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {form.submitError ? <ErrorBanner message={form.submitError} /> : null}

        <PurchaseSupplierSection
          selectedSupplier={form.selectedSupplier}
          error={form.errors.supplierId}
          onOpenPicker={() => form.setSupplierPickerVisible(true)}
        />

        <PurchaseItemsSection
          items={form.values.items}
          totalAmount={form.totalAmount}
          itemsError={form.errors.items}
          itemErrors={form.errors.itemErrors}
          onOpenProductPicker={() => form.setProductPickerVisible(true)}
          onChangeQuantity={form.updateItemQuantity}
          onChangeUnitCost={form.updateItemUnitCost}
          onRemoveItem={form.removeItem}
        />

        <PurchasePaymentSection
          markAsReceived={form.values.markAsReceived}
          onToggleReceived={(markAsReceived) =>
            form.setValues((prev) => ({ ...prev, markAsReceived }))
          }
          updateProductCost={form.values.updateProductCost}
          onToggleUpdateCost={(updateProductCost) =>
            form.setValues((prev) => ({ ...prev, updateProductCost }))
          }
          paidAmountText={form.values.paidAmountText}
          onChangePaidAmount={(paidAmountText) =>
            form.setValues((prev) => ({ ...prev, paidAmountText }))
          }
          onSetFullPaid={form.setFullPaid}
          pendingBalancePreview={form.pendingBalancePreview}
          notes={form.values.notes}
          onChangeNotes={(notes) => form.setValues((prev) => ({ ...prev, notes }))}
          paidAmountError={form.errors.paidAmount}
        />
      </ScrollView>

      <PrimaryFooter
        label={
          form.values.markAsReceived
            ? 'Registrar y recibir'
            : 'Guardar pedido pendiente'
        }
        onPress={form.handleSubmit}
        loading={form.submitting}
      />

      {form.supplierPickerVisible ? (
        <SupplierPickerModal
          visible={form.supplierPickerVisible}
          suppliers={form.suppliers}
          selectedSupplierId={form.effectiveSupplierId}
          onSelect={form.selectSupplier}
          onClose={() => form.setSupplierPickerVisible(false)}
        />
      ) : null}

      {form.productPickerVisible ? (
        <ProductPickerModal
          visible={form.productPickerVisible}
          products={form.products}
          selectedProductId={null}
          onSelect={form.addProductLine}
          onClose={() => form.setProductPickerVisible(false)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
});
