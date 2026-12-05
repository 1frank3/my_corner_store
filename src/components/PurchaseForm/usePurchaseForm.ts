import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { PurchasesDomainError } from '@/services/purchases/errors';
import { createPurchase } from '@/services/purchases/purchasesService';
import { listSuppliers } from '@/services/purchases/suppliersService';
import type { Supplier } from '@/types/purchases';
import { parseDecimalInput, roundCurrency } from '@/utils/format';

import {
  computeDraftPurchaseTotal,
  type PurchaseFormErrors,
  type PurchaseFormValues,
  validatePurchaseForm,
} from './validatePurchase';

export function usePurchaseForm() {
  const db = useSQLiteContext();
  const { operatorRef } = useAuth();
  const { products, loading: catalogLoading, refreshCatalog } = useCatalog();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [values, setValues] = useState<PurchaseFormValues>({
    supplierId: null,
    items: [],
    markAsReceived: false,
    updateProductCost: true,
    paidAmountText: '0',
    notes: '',
  });
  const [errors, setErrors] = useState<PurchaseFormErrors>({ itemErrors: {} });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [supplierPickerVisible, setSupplierPickerVisible] = useState(false);
  const [productPickerVisible, setProductPickerVisible] = useState(false);

  const loadSuppliers = useCallback(async () => {
    try {
      const rows = await listSuppliers(db);
      setSuppliers(rows);
      setLoadError(null);
    } catch {
      setLoadError('No se pudieron cargar los proveedores.');
    } finally {
      setLoadingSuppliers(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void loadSuppliers();
    }, [loadSuppliers])
  );

  const selectedSupplier = useMemo(() => {
    if (values.supplierId !== null) {
      const found = suppliers.find((s) => s.id === values.supplierId);
      if (found) {
        return found;
      }
    }
    return suppliers[0] ?? null;
  }, [suppliers, values.supplierId]);

  const effectiveSupplierId = selectedSupplier?.id ?? null;

  const totalAmount = useMemo(
    () => computeDraftPurchaseTotal(values.items),
    [values.items]
  );

  const pendingBalancePreview = useMemo(() => {
    const raw = values.paidAmountText.trim();
    const paid = raw === '' ? 0 : parseDecimalInput(raw) ?? 0;
    return Math.max(0, roundCurrency(totalAmount - paid));
  }, [totalAmount, values.paidAmountText]);

  const selectSupplier = useCallback((supplierId: number) => {
    setValues((prev) => ({ ...prev, supplierId }));
    setSupplierPickerVisible(false);
    setErrors((prev) => ({ ...prev, supplierId: undefined }));
  }, []);

  const addProductLine = useCallback(
    (productId: number) => {
      const product = products.find((p) => p.id === productId);
      setProductPickerVisible(false);
      if (!product) {
        return;
      }

      setValues((prev) => {
        if (prev.items.some((item) => item.productId === productId)) {
          return prev;
        }
        return {
          ...prev,
          items: [
            ...prev.items,
            {
              productId: product.id,
              productName: product.name,
              quantityText: '1',
              unitCostText: product.costPrice > 0 ? String(product.costPrice) : '',
            },
          ],
        };
      });
      setErrors((prev) => ({ ...prev, items: undefined }));
    },
    [products]
  );

  const updateItemQuantity = useCallback((productId: number, quantityText: string) => {
    setValues((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, quantityText } : item
      ),
    }));
  }, []);

  const updateItemUnitCost = useCallback((productId: number, unitCostText: string) => {
    setValues((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, unitCostText } : item
      ),
    }));
  }, []);

  const removeItem = useCallback((productId: number) => {
    setValues((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.productId !== productId),
    }));
  }, []);

  const setFullPaid = useCallback(() => {
    setValues((prev) => ({ ...prev, paidAmountText: totalAmount.toFixed(2) }));
    setErrors((prev) => ({ ...prev, paidAmount: undefined }));
  }, [totalAmount]);

  const handleSubmit = useCallback(async () => {
    const validation = validatePurchaseForm({
      ...values,
      supplierId: effectiveSupplierId,
    });

    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      const created = await createPurchase(db, {
        ...validation.parsed,
        operator: operatorRef,
      });
      if (validation.parsed.markAsReceived) {
        await refreshCatalog();
      }
      router.replace({
        pathname: '/purchases/[id]',
        params: { id: String(created.id) },
      });
    } catch (err) {
      if (err instanceof PurchasesDomainError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('No se pudo registrar la compra.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [db, effectiveSupplierId, operatorRef, refreshCatalog, values]);

  return {
    loading: catalogLoading || loadingSuppliers,
    loadError,
    hasSuppliers: suppliers.length > 0,
    hasProducts: products.length > 0,
    suppliers,
    products,
    selectedSupplier,
    effectiveSupplierId,
    values,
    setValues,
    totalAmount,
    pendingBalancePreview,
    errors,
    submitError,
    submitting,
    supplierPickerVisible,
    setSupplierPickerVisible,
    productPickerVisible,
    setProductPickerVisible,
    selectSupplier,
    addProductLine,
    updateItemQuantity,
    updateItemUnitCost,
    removeItem,
    setFullPaid,
    handleSubmit,
  };
}
