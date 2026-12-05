import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { useCatalog } from '@/hooks/useCatalog';
import { CatalogDomainError } from '@/services/catalog/errors';
import type { Product } from '@/types/catalog';

import {
  type ProductFormErrors,
  type ProductFormValues,
  validateProductForm,
} from './validateProduct';

function createInitialValues(
  existingProduct: Product | undefined,
  defaultCategoryId: number | null
): ProductFormValues {
  if (!existingProduct) {
    return {
      name: '',
      categoryId: defaultCategoryId,
      costPrice: '',
      salePrice: '',
      stock: '0',
      minStock: '5',
    };
  }

  return {
    name: existingProduct.name,
    categoryId: existingProduct.categoryId,
    costPrice: String(existingProduct.costPrice),
    salePrice: String(existingProduct.salePrice),
    stock: String(existingProduct.stock),
    minStock: String(existingProduct.minStock),
  };
}

export function useProductForm(productId?: number) {
  const {
    categories,
    loading: catalogLoading,
    getProductFromCache,
    saveProduct,
    removeProduct,
  } = useCatalog();

  const isEditMode = productId !== undefined;
  const existingProduct =
    productId !== undefined ? getProductFromCache(productId) : undefined;

  const [values, setValues] = useState<ProductFormValues>(() =>
    createInitialValues(existingProduct, categories[0]?.id ?? null)
  );
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveCategoryId = useMemo(() => {
    if (categories.some((c) => c.id === values.categoryId)) {
      return values.categoryId;
    }
    return categories[0]?.id ?? null;
  }, [categories, values.categoryId]);

  const notFound = isEditMode && !catalogLoading && !existingProduct;

  const updateField = useCallback(
    <K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setSubmitError(null);
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    },
    []
  );

  const handleSubmit = useCallback(async () => {
    const payloadValues: ProductFormValues = {
      ...values,
      categoryId: effectiveCategoryId,
    };
    const validation = validateProductForm(payloadValues);

    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      await saveProduct(validation.parsed, productId);
      router.back();
    } catch (err) {
      if (err instanceof CatalogDomainError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Ocurrió un error al guardar el producto.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [effectiveCategoryId, productId, saveProduct, values]);

  const handleConfirmDelete = useCallback(() => {
    if (productId === undefined) {
      return;
    }

    Alert.alert(
      'Eliminar producto',
      `¿Seguro que deseas eliminar "${values.name}" del catálogo?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setSubmitting(true);
              await removeProduct(productId);
              router.back();
            } catch (err) {
              setSubmitError(
                err instanceof CatalogDomainError
                  ? err.message
                  : 'No se pudo eliminar el producto.'
              );
              setSubmitting(false);
            }
          },
        },
      ]
    );
  }, [productId, removeProduct, values.name]);

  return {
    isEditMode,
    productId,
    currentStock: existingProduct?.stock ?? 0,
    loading: catalogLoading,
    notFound,
    categories,
    values: { ...values, categoryId: effectiveCategoryId },
    errors,
    submitError,
    submitting,
    updateField,
    handleSubmit,
    handleConfirmDelete,
  };
}
