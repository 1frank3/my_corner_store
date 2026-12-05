import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { useTheme } from '@/hooks/useTheme';
import { formatCurrency } from '@/utils/format';

import { CheckoutItemsSection } from './CheckoutItemsSection';
import { CheckoutPaymentSection } from './CheckoutPaymentSection';
import { usePosCheckout } from './usePosCheckout';

export function PosCheckout() {
  const checkout = usePosCheckout();
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  if (checkout.items.length === 0) {
    return (
      <StateView
        mode="empty"
        title="No hay productos en la venta"
        message="Selecciona productos en el punto de venta antes de cobrar."
        actionLabel="Volver a vender"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          padding: spacing.lg,
          gap: spacing.xl,
          paddingBottom: spacing.xxl,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {checkout.submitError ? <ErrorBanner message={checkout.submitError} /> : null}

        <CheckoutItemsSection
          items={checkout.items}
          totalAmount={checkout.totalAmount}
          onUpdateQuantity={checkout.addItem}
        />

        <CheckoutPaymentSection
          paymentMethod={checkout.paymentMethod}
          onSelectPaymentMethod={checkout.handleSelectPaymentMethod}
          amountReceivedText={checkout.amountReceivedText}
          onChangeAmountReceived={checkout.handleChangeAmountReceived}
          onSetExactAmount={checkout.handleSetExactAmount}
          changePreview={checkout.changePreview}
          error={checkout.fieldError}
        />
      </ScrollView>

      <PrimaryFooter
        label={`Confirmar ${formatCurrency(checkout.totalAmount)}`}
        onPress={checkout.handleConfirmSale}
        loading={checkout.submitting}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
});
