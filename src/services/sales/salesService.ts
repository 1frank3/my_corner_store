import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_OWNER_NAME } from '@/constants/employees';
import { getActiveCashSessionId } from '@/services/cash/cashService';
import { applyStockMovementInTx } from '@/services/inventory/movementsService';
import type { OperatorRef } from '@/types/employees';
import type {
  CreateSaleInput,
  PaymentMethod,
  Sale,
  SaleDetail,
  SaleItem,
  SaleStatus,
} from '@/types/sales';
import { roundCurrency } from '@/utils/format';

import { SalesDomainError } from './errors';

interface SaleRow {
  id: number;
  cash_session_id: number | null;
  employee_id: number | null;
  employee_name_snapshot: string;
  status: SaleStatus;
  payment_method: PaymentMethod;
  total_amount: number;
  amount_received: number;
  change_amount: number;
  item_count: number;
  cancel_reason: string | null;
  cancelled_at: string | null;
  created_at: string;
}

interface SaleItemRow {
  id: number;
  sale_id: number;
  product_id: number;
  product_name_snapshot: string;
  quantity: number;
  unit_cost: number;
  unit_price: number;
  subtotal: number;
}

interface ProductSnapshotRow {
  id: number;
  name: string;
  cost_price: number;
  sale_price: number;
  stock: number;
}

function mapSaleRow(row: SaleRow): Sale {
  return {
    id: row.id,
    cashSessionId: row.cash_session_id,
    employeeId: row.employee_id,
    employeeName: row.employee_name_snapshot,
    status: row.status,
    paymentMethod: row.payment_method,
    totalAmount: row.total_amount,
    amountReceived: row.amount_received,
    changeAmount: row.change_amount,
    itemCount: row.item_count,
    cancelReason: row.cancel_reason,
    cancelledAt: row.cancelled_at,
    createdAt: row.created_at,
  };
}

function mapSaleItemRow(row: SaleItemRow): SaleItem {
  return {
    id: row.id,
    saleId: row.sale_id,
    productId: row.product_id,
    productNameSnapshot: row.product_name_snapshot,
    quantity: row.quantity,
    unitCost: row.unit_cost,
    unitPrice: row.unit_price,
    subtotal: row.subtotal,
  };
}

export async function createSale(
  db: SQLiteDatabase,
  input: CreateSaleInput
): Promise<SaleDetail> {
  if (input.items.length === 0) {
    throw new SalesDomainError('Agrega al menos un producto para registrar la venta.');
  }

  // Merge duplicate productIds defensively so stock checks aggregate accurately
  const mergedItems = new Map<number, number>();
  for (const item of input.items) {
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
      throw new SalesDomainError('Todas las cantidades deben ser enteros mayores a 0.');
    }
    mergedItems.set(item.productId, (mergedItems.get(item.productId) ?? 0) + item.quantity);
  }

  let createdSaleId = 0;

  await db.withTransactionAsync(async () => {
    const now = new Date().toISOString();
    const resolvedItems: {
      productId: number;
      name: string;
      quantity: number;
      unitCost: number;
      unitPrice: number;
      subtotal: number;
    }[] = [];

    let totalAmount = 0;
    let itemCount = 0;

    for (const [productId, quantity] of mergedItems.entries()) {
      const product = await db.getFirstAsync<ProductSnapshotRow>(
        'SELECT id, name, cost_price, sale_price, stock FROM products WHERE id = ?',
        productId
      );

      if (!product) {
        throw new SalesDomainError('Uno de los productos seleccionados ya no existe.');
      }

      if (product.stock <= 0) {
        throw new SalesDomainError(`"${product.name}" está agotado y no puede venderse.`);
      }

      if (quantity > product.stock) {
        throw new SalesDomainError(
          `Stock insuficiente para "${product.name}". Disponible: ${product.stock}.`
        );
      }

      const subtotal = roundCurrency(product.sale_price * quantity);
      totalAmount = roundCurrency(totalAmount + subtotal);
      itemCount += quantity;

      resolvedItems.push({
        productId: product.id,
        name: product.name,
        quantity,
        unitCost: product.cost_price,
        unitPrice: product.sale_price,
        subtotal,
      });
    }

    const amountReceived =
      input.paymentMethod === 'cash' ? roundCurrency(input.amountReceived) : totalAmount;

    if (input.paymentMethod === 'cash' && amountReceived < totalAmount) {
      throw new SalesDomainError(
        'El monto recibido en efectivo no puede ser menor al total de la venta.'
      );
    }

    const changeAmount =
      input.paymentMethod === 'cash'
        ? roundCurrency(amountReceived - totalAmount)
        : 0;

    const activeCashSessionId = await getActiveCashSessionId(db);

    const saleResult = await db.runAsync(
      `INSERT INTO sales (
        cash_session_id,
        employee_id,
        employee_name_snapshot,
        status,
        payment_method,
        total_amount,
        amount_received,
        change_amount,
        item_count,
        created_at
      ) VALUES (?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?)`,
      activeCashSessionId,
      input.operator?.id ?? null,
      input.operator?.name ?? DEFAULT_OWNER_NAME,
      input.paymentMethod,
      totalAmount,
      amountReceived,
      changeAmount,
      itemCount,
      now
    );

    createdSaleId = saleResult.lastInsertRowId;

    for (const item of resolvedItems) {
      await db.runAsync(
        `INSERT INTO sale_items (
          sale_id,
          product_id,
          product_name_snapshot,
          quantity,
          unit_cost,
          unit_price,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        createdSaleId,
        item.productId,
        item.name,
        item.quantity,
        item.unitCost,
        item.unitPrice,
        item.subtotal
      );

      await applyStockMovementInTx(db, {
        productId: item.productId,
        movementType: 'sale',
        quantityDelta: -item.quantity,
        reason: `Venta #${createdSaleId}`,
        referenceType: 'sale',
        referenceId: createdSaleId,
        operator: input.operator,
        createdAt: now,
      });
    }
  });

  const created = await getSaleById(db, createdSaleId);
  if (!created) {
    throw new Error('No se pudo recuperar la venta recién registrada.');
  }
  return created;
}

export async function cancelSale(
  db: SQLiteDatabase,
  saleId: number,
  reason: string,
  operator?: OperatorRef
): Promise<SaleDetail> {
  const cleanReason = reason.trim();
  if (cleanReason.length < 3) {
    throw new SalesDomainError('Indica el motivo de cancelación (mínimo 3 caracteres).');
  }

  await db.withTransactionAsync(async () => {
    const sale = await db.getFirstAsync<SaleRow>(
      'SELECT * FROM sales WHERE id = ?',
      saleId
    );

    if (!sale) {
      throw new SalesDomainError('La venta solicitada no existe.');
    }

    if (sale.status === 'cancelled') {
      throw new SalesDomainError('Esta venta ya fue cancelada anteriormente.');
    }

    const items = await db.getAllAsync<SaleItemRow>(
      'SELECT * FROM sale_items WHERE sale_id = ?',
      saleId
    );

    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE sales
       SET status = 'cancelled', cancel_reason = ?, cancelled_at = ?
       WHERE id = ?`,
      cleanReason,
      now,
      saleId
    );

    for (const item of items) {
      await applyStockMovementInTx(db, {
        productId: item.product_id,
        movementType: 'sale_cancellation',
        quantityDelta: item.quantity,
        reason: `Cancelación venta #${saleId}: ${cleanReason}`,
        referenceType: 'sale_cancellation',
        referenceId: saleId,
        operator,
        createdAt: now,
      });
    }
  });

  const updated = await getSaleById(db, saleId);
  if (!updated) {
    throw new SalesDomainError('No se pudo recuperar la venta actualizada.');
  }
  return updated;
}

export async function listSales(
  db: SQLiteDatabase,
  options?: { employeeId?: number; limit?: number }
): Promise<Sale[]> {
  const limit = options?.limit ?? 200;

  if (options?.employeeId !== undefined) {
    const rows = await db.getAllAsync<SaleRow>(
      `SELECT *
       FROM sales
       WHERE employee_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
      options.employeeId,
      limit
    );
    return rows.map(mapSaleRow);
  }

  const rows = await db.getAllAsync<SaleRow>(
    `SELECT *
     FROM sales
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    limit
  );

  return rows.map(mapSaleRow);
}

export async function getSaleById(
  db: SQLiteDatabase,
  saleId: number
): Promise<SaleDetail | null> {
  const saleRow = await db.getFirstAsync<SaleRow>(
    'SELECT * FROM sales WHERE id = ?',
    saleId
  );

  if (!saleRow) {
    return null;
  }

  const itemRows = await db.getAllAsync<SaleItemRow>(
    'SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id ASC',
    saleId
  );

  return {
    ...mapSaleRow(saleRow),
    items: itemRows.map(mapSaleItemRow),
  };
}
