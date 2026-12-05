import type { EmployeeRole } from '@/types/employees';

export const ROLE_LABELS: Record<EmployeeRole, string> = {
  owner: 'Propietario',
  sales_clerk: 'Encargado de ventas',
  inventory_clerk: 'Encargado de inventario',
};

export const ROLE_OPTIONS: readonly {
  key: EmployeeRole;
  label: string;
  description: string;
}[] = [
  {
    key: 'owner',
    label: 'Propietario',
    description: 'Acceso total: precios, compras, reportes, caja y equipo.',
  },
  {
    key: 'sales_clerk',
    label: 'Encargado de ventas',
    description: 'Consulta precios, cobra ventas, ve sus ventas y cierra caja.',
  },
  {
    key: 'inventory_clerk',
    label: 'Encargado de inventario',
    description: 'Consulta productos, recibe mercadería y registra mermas/ajustes.',
  },
];

export const DEFAULT_OWNER_NAME = 'Propietario';
export const DEFAULT_OWNER_PIN = '1234';

export interface RolePermissions {
  canManageCatalog: boolean;
  canSell: boolean;
  canViewAllSales: boolean;
  canAccessCash: boolean;
  canAdjustInventory: boolean;
  canViewInventory: boolean;
  canCreatePurchases: boolean;
  canReceivePurchases: boolean;
  canManageSuppliers: boolean;
  canViewReports: boolean;
  canManageEmployees: boolean;
}

export function getRolePermissions(role: EmployeeRole): RolePermissions {
  switch (role) {
    case 'owner':
      return {
        canManageCatalog: true,
        canSell: true,
        canViewAllSales: true,
        canAccessCash: true,
        canAdjustInventory: true,
        canViewInventory: true,
        canCreatePurchases: true,
        canReceivePurchases: true,
        canManageSuppliers: true,
        canViewReports: true,
        canManageEmployees: true,
      };
    case 'sales_clerk':
      return {
        canManageCatalog: false,
        canSell: true,
        canViewAllSales: false,
        canAccessCash: true,
        canAdjustInventory: false,
        canViewInventory: false,
        canCreatePurchases: false,
        canReceivePurchases: false,
        canManageSuppliers: false,
        canViewReports: false,
        canManageEmployees: false,
      };
    case 'inventory_clerk':
      return {
        canManageCatalog: false,
        canSell: false,
        canViewAllSales: false,
        canAccessCash: false,
        canAdjustInventory: true,
        canViewInventory: true,
        canCreatePurchases: false,
        canReceivePurchases: true,
        canManageSuppliers: false,
        canViewReports: false,
        canManageEmployees: false,
      };
  }
}
