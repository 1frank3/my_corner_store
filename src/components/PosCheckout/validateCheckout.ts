import type { PaymentMethod } from '@/types/sales';
import { formatCurrency, parseDecimalInput, roundCurrency } from '@/utils/format';

export interface CheckoutValidationResult {
  isValid: boolean;
  error?: string;
  amountReceived: number;
  changeAmount: number;
}

export function validateCheckoutPayment(
  paymentMethod: PaymentMethod,
  amountReceivedText: string,
  totalAmount: number
): CheckoutValidationResult {
  if (paymentMethod === 'transfer') {
    return {
      isValid: true,
      amountReceived: totalAmount,
      changeAmount: 0,
    };
  }

  const parsed = parseDecimalInput(amountReceivedText);
  if (parsed === null) {
    return {
      isValid: false,
      error: 'Ingresa el monto recibido en efectivo.',
      amountReceived: 0,
      changeAmount: 0,
    };
  }

  const roundedReceived = roundCurrency(parsed);
  if (roundedReceived < totalAmount) {
    return {
      isValid: false,
      error: `Falta efectivo: el total es ${formatCurrency(totalAmount)}.`,
      amountReceived: roundedReceived,
      changeAmount: 0,
    };
  }

  return {
    isValid: true,
    amountReceived: roundedReceived,
    changeAmount: roundCurrency(roundedReceived - totalAmount),
  };
}
