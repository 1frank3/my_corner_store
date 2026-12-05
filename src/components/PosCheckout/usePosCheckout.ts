import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { usePosCart } from '@/hooks/usePosCart';
import { SalesDomainError } from '@/services/sales/errors';
import type { PaymentMethod } from '@/types/sales';
import { parseDecimalInput, roundCurrency } from '@/utils/format';

import { validateCheckoutPayment } from './validateCheckout';

export function usePosCheckout() {
  const cart = usePosCart();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountReceivedText, setAmountReceivedText] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const changePreview = useMemo(() => {
    if (paymentMethod !== 'cash') {
      return 0;
    }
    const parsed = parseDecimalInput(amountReceivedText);
    if (parsed === null) {
      return null;
    }
    return roundCurrency(parsed - cart.totalAmount);
  }, [amountReceivedText, cart.totalAmount, paymentMethod]);

  const handleSelectPaymentMethod = useCallback((method: PaymentMethod) => {
    setPaymentMethod(method);
    setFieldError(undefined);
    setSubmitError(null);
  }, []);

  const handleChangeAmountReceived = useCallback((value: string) => {
    setAmountReceivedText(value);
    setFieldError(undefined);
    setSubmitError(null);
  }, []);

  const handleSetExactAmount = useCallback(() => {
    setAmountReceivedText(cart.totalAmount.toFixed(2));
    setFieldError(undefined);
    setSubmitError(null);
  }, [cart.totalAmount]);

  const handleConfirmSale = useCallback(async () => {
    const validation = validateCheckoutPayment(
      paymentMethod,
      amountReceivedText,
      cart.totalAmount
    );

    if (!validation.isValid) {
      setFieldError(validation.error);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      const createdSale = await cart.completeSale(
        paymentMethod,
        validation.amountReceived
      );
      router.replace({
        pathname: '/sales/[id]',
        params: { id: String(createdSale.id) },
      });
    } catch (err) {
      if (err instanceof SalesDomainError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('No se pudo registrar la venta.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [amountReceivedText, cart, paymentMethod]);

  return {
    items: cart.items,
    totalItems: cart.totalItems,
    totalAmount: cart.totalAmount,
    addItem: cart.setItemQuantity,
    paymentMethod,
    amountReceivedText,
    changePreview,
    fieldError,
    submitError,
    submitting,
    handleSelectPaymentMethod,
    handleChangeAmountReceived,
    handleSetExactAmount,
    handleConfirmSale,
  };
}
