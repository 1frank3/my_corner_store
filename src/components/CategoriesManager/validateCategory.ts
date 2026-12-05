import type { CategoryInput } from '@/types/catalog';
import { cleanDisplayName } from '@/utils/format';

export interface CategoryFormValues {
  name: string;
  description: string;
}

export type CategoryFormErrors = Partial<Record<keyof CategoryFormValues, string>>;

export interface CategoryValidationResult {
  isValid: boolean;
  errors: CategoryFormErrors;
  parsed?: CategoryInput;
}

export function validateCategoryForm(values: CategoryFormValues): CategoryValidationResult {
  const errors: CategoryFormErrors = {};
  const cleanedName = cleanDisplayName(values.name);

  if (cleanedName.length < 2) {
    errors.name = 'Ingresa un nombre de categoría (mínimo 2 caracteres).';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      name: cleanedName,
      description: values.description.trim(),
    },
  };
}
