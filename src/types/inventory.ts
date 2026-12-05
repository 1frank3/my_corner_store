import type { OperatorRef } from '@/types/employees';

export type InventoryMovementType =
  | 'initial_stock'
  | 'sale'
  | 'sale_cancellation'
  | 'purchase_receipt'
  | 'damaged'
  | 'expired'
  | 'lost'
  | 'manual_in'
  | 'manual_out';

export type ManualAdjustmentType =
  | 'damaged'
  | 'expired'
  | 'lost'
  | 'manual_out'
  | 'manual_in';

export type MovementDirection = 'in' | 'out';

export type InventoryDirectionFilter = 'all' | 'in' | 'out';

export interface InventoryMovement {
  id: number;
  productId: number;
  productName: string;
  categoryName: string;
  movementType: InventoryMovementType;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  referenceType: string | null;
  referenceId: number | null;
  employeeId: number | null;
  employeeName: string;
  createdAt: string;
}

export interface ManualAdjustmentInput {
  productId: number;
  movementType: ManualAdjustmentType;
  quantity: number;
  reason: string;
  operator?: OperatorRef;
}

export interface ApplyStockMovementParams {
  productId: number;
  movementType: InventoryMovementType;
  quantityDelta: number;
  reason: string;
  referenceType?: string | null;
  referenceId?: number | null;
  operator?: OperatorRef;
  createdAt?: string;
}
