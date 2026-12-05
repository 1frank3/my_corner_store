import type { SupplierInput } from '@/types/purchases';
import { cleanDisplayName } from '@/utils/format';

export interface SupplierFormValues {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export type SupplierFormErrors = Partial<Record<keyof SupplierFormValues, string>>;

export interface SupplierValidationResult {
  isValid: boolean;
  errors: SupplierFormErrors;
  parsed?: SupplierInput;
}

export function validateSupplierForm(values: SupplierFormValues): SupplierValidationResult {
  const errors: SupplierFormErrors = {};
  const cleanedName = cleanDisplayName(values.name);

  if (cleanedName.length < 2) {
    errors.name = 'Ingresa el nombre del proveedor (mínimo 2 caracteres).';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      name: cleanedName,
      phone: values.phone.trim(),
      address: values.address.trim(),
      notes: values.notes.trim(),
    },
  };
}
