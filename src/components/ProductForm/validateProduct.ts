import type { ProductInput } from '@/types/catalog';
import { cleanDisplayName, parseDecimalInput, parseIntegerInput } from '@/utils/format';

export interface ProductFormValues {
  name: string;
  categoryId: number | null;
  costPrice: string;
  salePrice: string;
  stock: string;
  minStock: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export interface ProductValidationResult {
  isValid: boolean;
  errors: ProductFormErrors;
  parsed?: ProductInput;
}

export function validateProductForm(values: ProductFormValues): ProductValidationResult {
  const errors: ProductFormErrors = {};
  const cleanedName = cleanDisplayName(values.name);

  if (cleanedName.length < 2) {
    errors.name = 'Ingresa un nombre válido (mínimo 2 caracteres).';
  }

  if (values.categoryId === null) {
    errors.categoryId = 'Selecciona una categoría.';
  }

  const costPrice = parseDecimalInput(values.costPrice);
  if (costPrice === null || costPrice < 0) {
    errors.costPrice = 'Ingresa un precio de compra válido (0 o mayor).';
  }

  const salePrice = parseDecimalInput(values.salePrice);
  if (salePrice === null || salePrice <= 0) {
    errors.salePrice = 'El precio de venta debe ser mayor a 0.';
  }

  const stock = parseIntegerInput(values.stock);
  if (stock === null || stock < 0) {
    errors.stock = 'Ingresa una cantidad entera válida (0 o mayor).';
  }

  const minStock = parseIntegerInput(values.minStock);
  if (minStock === null || minStock < 0) {
    errors.minStock = 'Ingresa un mínimo entero válido (0 o mayor).';
  }

  if (
    Object.keys(errors).length > 0 ||
    values.categoryId === null ||
    costPrice === null ||
    salePrice === null ||
    stock === null ||
    minStock === null
  ) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      name: cleanedName,
      categoryId: values.categoryId,
      costPrice,
      salePrice,
      stock,
      minStock,
    },
  };
}
