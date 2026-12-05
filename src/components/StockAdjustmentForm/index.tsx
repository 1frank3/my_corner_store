import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, spacing } from '@/constants/theme';

import { AdjustmentDetailsSection } from './AdjustmentDetailsSection';
import { AdjustmentProductSection } from './AdjustmentProductSection';
import { ProductPickerModal } from './ProductPickerModal';
import { useStockAdjustmentForm } from './useStockAdjustmentForm';

interface StockAdjustmentFormProps {
  initialProductId?: number;
}

export function StockAdjustmentForm({ initialProductId }: StockAdjustmentFormProps) {
  const form = useStockAdjustmentForm(initialProductId);

  if (form.loading) {
    return <StateView mode="loading" title="Cargando productos..." />;
  }

  if (!form.hasProducts) {
    return (
      <StateView
        mode="empty"
        title="No hay productos registrados"
        message="Registra al menos un producto antes de hacer ajustes de inventario."
        actionLabel="Volver"
        onAction={() => router.back()}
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

        <AdjustmentProductSection
          selectedProduct={form.selectedProduct}
          resultingStock={form.resultingStock}
          error={form.errors.productId}
          onOpenPicker={() => form.setPickerVisible(true)}
        />

        <AdjustmentDetailsSection
          movementType={form.values.movementType}
          onSelectMovementType={form.selectMovementType}
          quantity={form.values.quantity}
          onChangeQuantity={(value) => form.updateField('quantity', value)}
          reason={form.values.reason}
          onChangeReason={(value) => form.updateField('reason', value)}
          errors={form.errors}
        />
      </ScrollView>

      <PrimaryFooter
        label="Confirmar movimiento"
        onPress={form.handleSubmit}
        loading={form.submitting}
      />

      {form.pickerVisible ? (
        <ProductPickerModal
          visible={form.pickerVisible}
          products={form.products}
          selectedProductId={form.values.productId}
          onSelect={form.selectProduct}
          onClose={() => form.setPickerVisible(false)}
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
