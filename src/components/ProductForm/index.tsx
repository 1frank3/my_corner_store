import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, spacing } from '@/constants/theme';

import { FormGeneralSection } from './FormGeneralSection';
import { FormPricingSection } from './FormPricingSection';
import { FormStockSection } from './FormStockSection';
import { useProductForm } from './useProductForm';

interface ProductFormProps {
  productId?: number;
}

export function ProductForm({ productId }: ProductFormProps) {
  const form = useProductForm(productId);

  if (form.loading) {
    return <StateView mode="loading" title="Preparando formulario..." />;
  }

  if (form.notFound) {
    return (
      <StateView
        mode="error"
        title="No se pudo abrir"
        message="No se encontró el producto solicitado."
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

        <FormGeneralSection
          name={form.values.name}
          onChangeName={(value) => form.updateField('name', value)}
          categoryId={form.values.categoryId}
          onSelectCategory={(id) => form.updateField('categoryId', id)}
          categories={form.categories}
          errors={form.errors}
        />

        <FormPricingSection
          costPrice={form.values.costPrice}
          onChangeCostPrice={(value) => form.updateField('costPrice', value)}
          salePrice={form.values.salePrice}
          onChangeSalePrice={(value) => form.updateField('salePrice', value)}
          errors={form.errors}
        />

        <FormStockSection
          isEditMode={form.isEditMode}
          productId={form.productId}
          currentStock={form.currentStock}
          stock={form.values.stock}
          onChangeStock={(value) => form.updateField('stock', value)}
          minStock={form.values.minStock}
          onChangeMinStock={(value) => form.updateField('minStock', value)}
          errors={form.errors}
        />
      </ScrollView>

      <PrimaryFooter
        label={form.isEditMode ? 'Guardar cambios' : 'Registrar producto'}
        onPress={form.handleSubmit}
        loading={form.submitting}
        secondaryLabel={form.isEditMode ? 'Eliminar' : undefined}
        onSecondaryPress={form.isEditMode ? form.handleConfirmDelete : undefined}
        secondaryTone="danger"
      />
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
