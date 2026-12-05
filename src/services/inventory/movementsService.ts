import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_OWNER_NAME } from '@/constants/employees';
import { getAdjustmentDirection } from '@/constants/inventory';
import type {
  ApplyStockMovementParams,
  InventoryMovement,
  InventoryMovementType,
  ManualAdjustmentInput,
} from '@/types/inventory';

import { InventoryDomainError } from './errors';

interface MovementRow {
  id: number;
  product_id: number;
  product_name: string;
  category_name: string;
  movement_type: InventoryMovementType;
  quantity_delta: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  reference_type: string | null;
  reference_id: number | null;
  employee_id: number | null;
  employee_name_snapshot: string;
  created_at: string;
}

function mapMovementRow(row: MovementRow): InventoryMovement {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    categoryName: row.category_name,
    movementType: row.movement_type,
    quantityDelta: row.quantity_delta,
    previousStock: row.previous_stock,
    newStock: row.new_stock,
    reason: row.reason,
    referenceType: row.reference_type,
    referenceId: row.reference_id,
    employeeId: row.employee_id,
    employeeName: row.employee_name_snapshot,
    createdAt: row.created_at,
  };
}

/**
 * Applies a stock change and appends a Kardex movement record.
 * Designed to run inside an active SQLite transaction (e.g. sales, purchases, adjustments).
 */
export async function applyStockMovementInTx(
  db: SQLiteDatabase,
  params: ApplyStockMovementParams
): Promise<number> {
  const cleanReason = params.reason.trim();
  if (cleanReason.length === 0) {
    throw new InventoryDomainError('Todo movimiento de inventario requiere un motivo.');
  }

  if (!Number.isSafeInteger(params.quantityDelta) || params.quantityDelta === 0) {
    throw new InventoryDomainError('La cantidad del movimiento debe ser un entero distinto de 0.');
  }

  const productRow = await db.getFirstAsync<{ id: number; name: string; stock: number }>(
    'SELECT id, name, stock FROM products WHERE id = ?',
    params.productId
  );

  if (!productRow) {
    throw new InventoryDomainError('El producto seleccionado no existe.');
  }

  const previousStock = productRow.stock;
  const newStock = previousStock + params.quantityDelta;

  if (newStock < 0) {
    throw new InventoryDomainError(
      `Stock insuficiente para "${productRow.name}". Disponible: ${previousStock}.`
    );
  }

  const timestamp = params.createdAt ?? new Date().toISOString();

  await db.runAsync(
    'UPDATE products SET stock = ?, updated_at = ? WHERE id = ?',
    newStock,
    timestamp,
    params.productId
  );

  const result = await db.runAsync(
    `INSERT INTO inventory_movements (
      product_id,
      movement_type,
      quantity_delta,
      previous_stock,
      new_stock,
      reason,
      reference_type,
      reference_id,
      employee_id,
      employee_name_snapshot,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    params.productId,
    params.movementType,
    params.quantityDelta,
    previousStock,
    newStock,
    cleanReason,
    params.referenceType ?? null,
    params.referenceId ?? null,
    params.operator?.id ?? null,
    params.operator?.name ?? DEFAULT_OWNER_NAME,
    timestamp
  );

  return result.lastInsertRowId;
}

export async function recordManualAdjustment(
  db: SQLiteDatabase,
  input: ManualAdjustmentInput
): Promise<number> {
  const cleanReason = input.reason.trim();
  if (cleanReason.length < 3) {
    throw new InventoryDomainError('Indica un motivo claro (mínimo 3 caracteres).');
  }

  if (!Number.isSafeInteger(input.quantity) || input.quantity <= 0) {
    throw new InventoryDomainError('La cantidad debe ser un entero mayor a 0.');
  }

  const direction = getAdjustmentDirection(input.movementType);
  const quantityDelta = direction === 'in' ? input.quantity : -input.quantity;

  let movementId = 0;

  await db.withTransactionAsync(async () => {
    movementId = await applyStockMovementInTx(db, {
      productId: input.productId,
      movementType: input.movementType,
      quantityDelta,
      reason: cleanReason,
      referenceType: 'manual_adjustment',
      operator: input.operator,
    });
  });

  return movementId;
}

export async function listMovements(
  db: SQLiteDatabase,
  options?: { productId?: number; limit?: number }
): Promise<InventoryMovement[]> {
  const limit = options?.limit ?? 200;

  if (options?.productId !== undefined) {
    const rows = await db.getAllAsync<MovementRow>(
      `SELECT
        m.id,
        m.product_id,
        p.name as product_name,
        c.name as category_name,
        m.movement_type,
        m.quantity_delta,
        m.previous_stock,
        m.new_stock,
        m.reason,
        m.reference_type,
        m.reference_id,
        m.employee_id,
        m.employee_name_snapshot,
        m.created_at
      FROM inventory_movements m
      INNER JOIN products p ON p.id = m.product_id
      INNER JOIN categories c ON c.id = p.category_id
      WHERE m.product_id = ?
      ORDER BY m.created_at DESC, m.id DESC
      LIMIT ?`,
      options.productId,
      limit
    );

    return rows.map(mapMovementRow);
  }

  const rows = await db.getAllAsync<MovementRow>(
    `SELECT
      m.id,
      m.product_id,
      p.name as product_name,
      c.name as category_name,
      m.movement_type,
      m.quantity_delta,
      m.previous_stock,
      m.new_stock,
      m.reason,
      m.reference_type,
      m.reference_id,
      m.employee_id,
      m.employee_name_snapshot,
      m.created_at
    FROM inventory_movements m
    INNER JOIN products p ON p.id = m.product_id
    INNER JOIN categories c ON c.id = p.category_id
    ORDER BY m.created_at DESC, m.id DESC
    LIMIT ?`,
    limit
  );

  return rows.map(mapMovementRow);
}
