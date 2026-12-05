import type { EmployeeInput, EmployeeRole } from '@/types/employees';
import { cleanDisplayName } from '@/utils/format';

export interface EmployeeFormValues {
  name: string;
  phone: string;
  role: EmployeeRole;
  pin: string;
  isActive: boolean;
}

export type EmployeeFormErrors = Partial<Record<keyof EmployeeFormValues, string>>;

export interface EmployeeValidationResult {
  isValid: boolean;
  errors: EmployeeFormErrors;
  parsed?: EmployeeInput;
}

export function validateEmployeeForm(values: EmployeeFormValues): EmployeeValidationResult {
  const errors: EmployeeFormErrors = {};
  const cleanedName = cleanDisplayName(values.name);

  if (cleanedName.length < 2) {
    errors.name = 'Ingresa el nombre (mínimo 2 caracteres).';
  }

  const cleanPin = values.pin.trim();
  if (!/^\d{4}$/.test(cleanPin)) {
    errors.pin = 'El PIN debe tener exactamente 4 dígitos numéricos.';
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
      role: values.role,
      pin: cleanPin,
      isActive: values.isActive,
    },
  };
}
