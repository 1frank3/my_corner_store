export type EmployeeRole = 'owner' | 'sales_clerk' | 'inventory_clerk';

export interface Employee {
  id: number;
  name: string;
  phone: string;
  role: EmployeeRole;
  pin: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeInput {
  name: string;
  phone: string;
  role: EmployeeRole;
  pin: string;
  isActive: boolean;
}

export interface EmployeeActivityItem {
  id: string;
  kind: 'sale' | 'inventory' | 'cash' | 'purchase';
  title: string;
  subtitle: string;
  createdAt: string;
}

export interface OperatorRef {
  id: number;
  name: string;
}
