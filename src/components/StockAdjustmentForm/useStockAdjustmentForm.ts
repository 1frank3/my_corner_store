import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { getAdjustmentDirection } from '@/constants/inventory';
import { useCatalog } from '@/hooks/useCatalog';
import { InventoryDomainError } from '@/services/inventory/errors';
import type { ManualAdjustmentType } from '@/types/inventory';
import { parseIntegerInput } from '@/utils/format';

import {
  type AdjustmentFormErrors,
  type AdjustmentFormValues,
  validateAdjustmentForm,
} from './validateAdjustment';

export function useStockAdjustmentForm(initialProductId?: number) {
  const { products, loading, getProductFromCache, adjustProductStock } = useCatalog();

  const [values, setValues] = useState<AdjustmentFormValues>({
    productId: initialProductId ?? null,
    movementType: 'damaged',
    quantity: '',
    reason: '',
  });
  const [pickerVisible, setPickerVisible] = useState(false);
  const [errors, setErrors] = useState<AdjustmentFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedProduct = useMemo(() => {
    if (values.productId !== null) {
      const found = getProductFromCache(values.productId);
      if (found) {
        return found;
      }
    }
    return products[0] ?? null;
  }, [getProductFromCache, products, values.productId]);

  const effectiveProductId = selectedProduct?.id ?? null;

  const resultingStock = useMemo(() => {
    if (!selectedProduct) {
      return null;
    }
    const quantity = parseIntegerInput(values.quantity);
    if (quantity === null || quantity <= 0) {
      return null;
    }
    const direction = getAdjustmentDirection(values.movementType);
    return direction === 'in'
      ? selectedProduct.stock + quantity
      : selectedProduct.stock - quantity;
  }, [selectedProduct, values.movementType, values.quantity]);

  const updateField = useCallback(
    <K extends keyof AdjustmentFormValues>(field: K, value: AdjustmentFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setSubmitError(null);
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    },
    []
  );

  const selectProduct = useCallback((productId: number) => {
    setValues((prev) => ({ ...prev, productId }));
    setPickerVisible(false);
    setSubmitError(null);
    setErrors((prev) => ({ ...prev, productId: undefined, quantity: undefined }));
  }, []);

  const selectMovementType = useCallback((movementType: ManualAdjustmentType) => {
    setValues((prev) => ({ ...prev, movementType }));
    setSubmitError(null);
    setErrors((prev) => ({ ...prev, quantity: undefined }));
  }, []);

  const handleSubmit = useCallback(async () => {
    const validation = validateAdjustmentForm(
      { ...values, productId: effectiveProductId },
      selectedProduct?.stock ?? null
    );

    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      await adjustProductStock(validation.parsed);
      router.back();
    } catch (err) {
      if (err instanceof InventoryDomainError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('No se pudo registrar el movimiento.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [adjustProductStock, effectiveProductId, selectedProduct?.stock, values]);

  return {
    loading,
    hasProducts: products.length > 0,
    products,
    selectedProduct,
    resultingStock,
    values: { ...values, productId: effectiveProductId },
    errors,
    submitError,
    submitting,
    pickerVisible,
    setPickerVisible,
    updateField,
    selectProduct,
    selectMovementType,
    handleSubmit,
  };
}
