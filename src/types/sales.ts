import type { OperatorRef } from '@/types/employees';

export type PaymentMethod = 'cash' | 'transfer';

export type SaleStatus = 'completed' | 'cancelled';

export type SalesHistoryFilter = 'today' | 'all' | 'cancelled';

export interface CartItem {
  productId: number;
  name: string;
  categoryName: string;
  unitPrice: number;
  maxStock: number;
  quantity: number;
}

export interface CreateSaleItemInput {
  productId: number;
  quantity: number;
}

export interface CreateSaleInput {
  items: CreateSaleItemInput[];
  paymentMethod: PaymentMethod;
  amountReceived: number;
  operator?: OperatorRef;
}

export interface Sale {
  id: number;
  cashSessionId: number | null;
  employeeId: number | null;
  employeeName: string;
  status: SaleStatus;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  amountReceived: number;
  changeAmount: number;
  itemCount: number;
  cancelReason: string | null;
  cancelledAt: string | null;
  createdAt: string;
}

export interface SaleItem {
  id: number;
  saleId: number;
  productId: number;
  productNameSnapshot: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  subtotal: number;
}

export interface SaleDetail extends Sale {
  items: SaleItem[];
}
