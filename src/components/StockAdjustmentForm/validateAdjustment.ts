import { getAdjustmentDirection } from '@/constants/inventory';
import type { ManualAdjustmentInput, ManualAdjustmentType } from '@/types/inventory';
import { parseIntegerInput } from '@/utils/format';

export interface AdjustmentFormValues {
  productId: number | null;
  movementType: ManualAdjustmentType;
  quantity: string;
  reason: string;
}

export type AdjustmentFormErrors = Partial<Record<keyof AdjustmentFormValues, string>>;

export interface AdjustmentValidationResult {
  isValid: boolean;
  errors: AdjustmentFormErrors;
  parsed?: ManualAdjustmentInput;
}

export function validateAdjustmentForm(
  values: AdjustmentFormValues,
  currentStock: number | null
): AdjustmentValidationResult {
  const errors: AdjustmentFormErrors = {};

  if (values.productId === null || currentStock === null) {
    errors.productId = 'Selecciona un producto.';
  }

  const quantity = parseIntegerInput(values.quantity);
  if (quantity === null || quantity <= 0) {
    errors.quantity = 'Ingresa una cantidad entera mayor a 0.';
  } else if (
    currentStock !== null &&
    getAdjustmentDirection(values.movementType) === 'out' &&
    quantity > currentStock
  ) {
    errors.quantity = `No puedes descontar ${quantity} unidades; solo hay ${currentStock} disponibles.`;
  }

  const cleanReason = values.reason.trim();
  if (cleanReason.length < 3) {
    errors.reason = 'El motivo es obligatorio (mínimo 3 caracteres).';
  }

  if (
    Object.keys(errors).length > 0 ||
    values.productId === null ||
    quantity === null
  ) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      productId: values.productId,
      movementType: values.movementType,
      quantity,
      reason: cleanReason,
    },
  };
}
