import type { OperatorRef } from '@/types/employees';

export type PurchaseReceptionStatus = 'pending' | 'received';

export type PurchasePaymentStatus = 'pending' | 'partial' | 'paid';

export type PurchasesListFilter = 'all' | 'pending_reception' | 'unpaid';

export interface Supplier {
  id: number;
  name: string;
  phone: string;
  address: string;
  notes: string;
  purchaseCount?: number;
  pendingBalance?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierInput {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export interface PurchaseItemInput {
  productId: number;
  quantity: number;
  unitCost: number;
}

export interface CreatePurchaseInput {
  supplierId: number;
  items: PurchaseItemInput[];
  markAsReceived: boolean;
  updateProductCost: boolean;
  initialPaidAmount: number;
  notes: string;
  operator?: OperatorRef;
}

export interface Purchase {
  id: number;
  supplierId: number;
  supplierNameSnapshot: string;
  employeeId: number | null;
  employeeName: string;
  receptionStatus: PurchaseReceptionStatus;
  paymentStatus: PurchasePaymentStatus;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  itemCount: number;
  notes: string;
  receivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseItem {
  id: number;
  purchaseId: number;
  productId: number;
  productNameSnapshot: string;
  quantity: number;
  unitCost: number;
  subtotal: number;
}

export interface PurchasePayment {
  id: number;
  purchaseId: number;
  amount: number;
  notes: string;
  createdAt: string;
}

export interface PurchaseDetail extends Purchase {
  items: PurchaseItem[];
  payments: PurchasePayment[];
}
