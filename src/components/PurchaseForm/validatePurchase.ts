import type { CreatePurchaseInput, PurchaseItemInput } from '@/types/purchases';
import {
  formatCurrency,
  parseDecimalInput,
  parseIntegerInput,
  roundCurrency,
} from '@/utils/format';

export interface DraftPurchaseItem {
  productId: number;
  productName: string;
  quantityText: string;
  unitCostText: string;
}

export interface PurchaseFormValues {
  supplierId: number | null;
  items: DraftPurchaseItem[];
  markAsReceived: boolean;
  updateProductCost: boolean;
  paidAmountText: string;
  notes: string;
}

export interface PurchaseFormErrors {
  supplierId?: string;
  items?: string;
  itemErrors: Record<number, { quantity?: string; unitCost?: string }>;
  paidAmount?: string;
}

export interface PurchaseValidationResult {
  isValid: boolean;
  errors: PurchaseFormErrors;
  parsed?: CreatePurchaseInput;
}

export function computeDraftPurchaseTotal(items: DraftPurchaseItem[]): number {
  let total = 0;
  for (const item of items) {
    const qty = parseIntegerInput(item.quantityText);
    const cost = parseDecimalInput(item.unitCostText);
    if (qty !== null && qty > 0 && cost !== null && cost > 0) {
      total = roundCurrency(total + roundCurrency(qty * cost));
    }
  }
  return total;
}

export function validatePurchaseForm(
  values: PurchaseFormValues
): PurchaseValidationResult {
  const errors: PurchaseFormErrors = { itemErrors: {} };
  let hasAnyError = false;

  if (values.supplierId === null) {
    errors.supplierId = 'Selecciona un proveedor.';
    hasAnyError = true;
  }

  if (values.items.length === 0) {
    errors.items = 'Agrega al menos un producto a la compra.';
    hasAnyError = true;
  }

  const parsedItems: PurchaseItemInput[] = [];
  let totalAmount = 0;

  for (const item of values.items) {
    const qty = parseIntegerInput(item.quantityText);
    const cost = parseDecimalInput(item.unitCostText);
    const lineError: { quantity?: string; unitCost?: string } = {};

    if (qty === null || qty <= 0) {
      lineError.quantity = 'Cantidad > 0';
      hasAnyError = true;
    }

    if (cost === null || cost <= 0) {
      lineError.unitCost = 'Costo > 0';
      hasAnyError = true;
    }

    if (lineError.quantity || lineError.unitCost) {
      errors.itemErrors[item.productId] = lineError;
    } else if (qty !== null && cost !== null) {
      const roundedCost = roundCurrency(cost);
      totalAmount = roundCurrency(totalAmount + roundCurrency(qty * roundedCost));
      parsedItems.push({
        productId: item.productId,
        quantity: qty,
        unitCost: roundedCost,
      });
    }
  }

  const paidRaw = values.paidAmountText.trim();
  const parsedPaid = paidRaw === '' ? 0 : parseDecimalInput(paidRaw);

  if (parsedPaid === null || parsedPaid < 0) {
    errors.paidAmount = 'Ingresa un monto pagado válido (0 o mayor).';
    hasAnyError = true;
  } else if (totalAmount > 0 && roundCurrency(parsedPaid) > totalAmount) {
    errors.paidAmount = `El pago no puede superar el total (${formatCurrency(totalAmount)}).`;
    hasAnyError = true;
  }

  if (
    hasAnyError ||
    values.supplierId === null ||
    parsedPaid === null ||
    parsedItems.length === 0
  ) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: { itemErrors: {} },
    parsed: {
      supplierId: values.supplierId,
      items: parsedItems,
      markAsReceived: values.markAsReceived,
      updateProductCost: values.updateProductCost,
      initialPaidAmount: roundCurrency(parsedPaid),
      notes: values.notes.trim(),
    },
  };
}
