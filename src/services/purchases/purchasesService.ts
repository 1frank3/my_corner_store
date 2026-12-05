import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_OWNER_NAME } from '@/constants/employees';
import { applyStockMovementInTx } from '@/services/inventory/movementsService';
import type { OperatorRef } from '@/types/employees';
import type {
  CreatePurchaseInput,
  Purchase,
  PurchaseDetail,
  PurchaseItem,
  PurchasePayment,
  PurchasePaymentStatus,
  PurchaseReceptionStatus,
} from '@/types/purchases';
import { roundCurrency } from '@/utils/format';

import { PurchasesDomainError } from './errors';

interface PurchaseRow {
  id: number;
  supplier_id: number;
  supplier_name_snapshot: string;
  employee_id: number | null;
  employee_name_snapshot: string;
  reception_status: PurchaseReceptionStatus;
  payment_status: PurchasePaymentStatus;
  total_amount: number;
  paid_amount: number;
  item_count: number;
  notes: string;
  received_at: string | null;
  created_at: string;
  updated_at: string;
}

interface PurchaseItemRow {
  id: number;
  purchase_id: number;
  product_id: number;
  product_name_snapshot: string;
  quantity: number;
  unit_cost: number;
  subtotal: number;
}

interface PurchasePaymentRow {
  id: number;
  purchase_id: number;
  amount: number;
  notes: string;
  created_at: string;
}

function resolvePaymentStatus(
  paidAmount: number,
  totalAmount: number
): PurchasePaymentStatus {
  const paid = roundCurrency(paidAmount);
  const total = roundCurrency(totalAmount);
  if (paid <= 0) {
    return 'pending';
  }
  if (paid >= total) {
    return 'paid';
  }
  return 'partial';
}

function mapPurchaseRow(row: PurchaseRow): Purchase {
  const totalAmount = roundCurrency(row.total_amount);
  const paidAmount = roundCurrency(row.paid_amount);
  return {
    id: row.id,
    supplierId: row.supplier_id,
    supplierNameSnapshot: row.supplier_name_snapshot,
    employeeId: row.employee_id,
    employeeName: row.employee_name_snapshot,
    receptionStatus: row.reception_status,
    paymentStatus: row.payment_status,
    totalAmount,
    paidAmount,
    pendingAmount: Math.max(0, roundCurrency(totalAmount - paidAmount)),
    itemCount: row.item_count,
    notes: row.notes,
    receivedAt: row.received_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPurchaseItemRow(row: PurchaseItemRow): PurchaseItem {
  return {
    id: row.id,
    purchaseId: row.purchase_id,
    productId: row.product_id,
    productNameSnapshot: row.product_name_snapshot,
    quantity: row.quantity,
    unitCost: row.unit_cost,
    subtotal: row.subtotal,
  };
}

function mapPurchasePaymentRow(row: PurchasePaymentRow): PurchasePayment {
  return {
    id: row.id,
    purchaseId: row.purchase_id,
    amount: row.amount,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

async function applyPurchaseReceiptInTx(
  db: SQLiteDatabase,
  purchaseId: number,
  supplierName: string,
  items: { productId: number; quantity: number; unitCost: number }[],
  updateProductCost: boolean,
  timestamp: string,
  operator?: OperatorRef
): Promise<void> {
  for (const item of items) {
    await applyStockMovementInTx(db, {
      productId: item.productId,
      movementType: 'purchase_receipt',
      quantityDelta: item.quantity,
      reason: `Compra #${purchaseId} · ${supplierName}`,
      referenceType: 'purchase',
      referenceId: purchaseId,
      operator,
      createdAt: timestamp,
    });

    if (updateProductCost) {
      await db.runAsync(
        'UPDATE products SET cost_price = ?, updated_at = ? WHERE id = ?',
        item.unitCost,
        timestamp,
        item.productId
      );
    }
  }
}

export async function createPurchase(
  db: SQLiteDatabase,
  input: CreatePurchaseInput
): Promise<PurchaseDetail> {
  if (input.items.length === 0) {
    throw new PurchasesDomainError('Agrega al menos un producto a la compra.');
  }

  let createdPurchaseId = 0;

  await db.withTransactionAsync(async () => {
    const supplier = await db.getFirstAsync<{ id: number; name: string }>(
      'SELECT id, name FROM suppliers WHERE id = ?',
      input.supplierId
    );

    if (!supplier) {
      throw new PurchasesDomainError('El proveedor seleccionado no existe.');
    }

    const mergedMap = new Map<number, { quantity: number; unitCost: number }>();
    for (const item of input.items) {
      if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
        throw new PurchasesDomainError('Todas las cantidades deben ser mayores a 0.');
      }
      if (!Number.isFinite(item.unitCost) || item.unitCost <= 0) {
        throw new PurchasesDomainError('Todo costo unitario debe ser mayor a 0.');
      }
      const existing = mergedMap.get(item.productId);
      if (existing) {
        mergedMap.set(item.productId, {
          quantity: existing.quantity + item.quantity,
          unitCost: roundCurrency(item.unitCost),
        });
      } else {
        mergedMap.set(item.productId, {
          quantity: item.quantity,
          unitCost: roundCurrency(item.unitCost),
        });
      }
    }

    const resolvedItems: {
      productId: number;
      name: string;
      quantity: number;
      unitCost: number;
      subtotal: number;
    }[] = [];

    let totalAmount = 0;
    let itemCount = 0;

    for (const [productId, data] of mergedMap.entries()) {
      const product = await db.getFirstAsync<{ id: number; name: string }>(
        'SELECT id, name FROM products WHERE id = ?',
        productId
      );

      if (!product) {
        throw new PurchasesDomainError('Uno de los productos seleccionados ya no existe.');
      }

      const subtotal = roundCurrency(data.unitCost * data.quantity);
      totalAmount = roundCurrency(totalAmount + subtotal);
      itemCount += data.quantity;

      resolvedItems.push({
        productId: product.id,
        name: product.name,
        quantity: data.quantity,
        unitCost: data.unitCost,
        subtotal,
      });
    }

    const paidAmount = roundCurrency(input.initialPaidAmount);
    if (paidAmount < 0 || paidAmount > totalAmount) {
      throw new PurchasesDomainError(
        'El monto pagado debe estar entre 0 y el total de la compra.'
      );
    }

    const now = new Date().toISOString();
    const receptionStatus: PurchaseReceptionStatus = input.markAsReceived
      ? 'received'
      : 'pending';
    const paymentStatus = resolvePaymentStatus(paidAmount, totalAmount);

    const purchaseResult = await db.runAsync(
      `INSERT INTO purchases (
        supplier_id,
        supplier_name_snapshot,
        employee_id,
        employee_name_snapshot,
        reception_status,
        payment_status,
        total_amount,
        paid_amount,
        item_count,
        notes,
        received_at,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      supplier.id,
      supplier.name,
      input.operator?.id ?? null,
      input.operator?.name ?? DEFAULT_OWNER_NAME,
      receptionStatus,
      paymentStatus,
      totalAmount,
      paidAmount,
      itemCount,
      input.notes.trim(),
      input.markAsReceived ? now : null,
      now,
      now
    );

    createdPurchaseId = purchaseResult.lastInsertRowId;

    for (const item of resolvedItems) {
      await db.runAsync(
        `INSERT INTO purchase_items (
          purchase_id,
          product_id,
          product_name_snapshot,
          quantity,
          unit_cost,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        createdPurchaseId,
        item.productId,
        item.name,
        item.quantity,
        item.unitCost,
        item.subtotal
      );
    }

    if (paidAmount > 0) {
      await db.runAsync(
        `INSERT INTO purchase_payments (purchase_id, amount, notes, created_at)
         VALUES (?, ?, ?, ?)`,
        createdPurchaseId,
        paidAmount,
        paidAmount >= totalAmount ? 'Pago total inicial' : 'Abono inicial',
        now
      );
    }

    if (input.markAsReceived) {
      await applyPurchaseReceiptInTx(
        db,
        createdPurchaseId,
        supplier.name,
        resolvedItems,
        input.updateProductCost,
        now,
        input.operator
      );
    }
  });

  const created = await getPurchaseById(db, createdPurchaseId);
  if (!created) {
    throw new Error('No se pudo recuperar la compra recién guardada.');
  }
  return created;
}

export async function confirmPurchaseReception(
  db: SQLiteDatabase,
  purchaseId: number,
  updateProductCost = true,
  operator?: OperatorRef
): Promise<PurchaseDetail> {
  await db.withTransactionAsync(async () => {
    const purchase = await db.getFirstAsync<PurchaseRow>(
      'SELECT * FROM purchases WHERE id = ?',
      purchaseId
    );

    if (!purchase) {
      throw new PurchasesDomainError('La compra solicitada no existe.');
    }

    if (purchase.reception_status === 'received') {
      throw new PurchasesDomainError('Esta compra ya fue marcada como recibida.');
    }

    const items = await db.getAllAsync<PurchaseItemRow>(
      'SELECT * FROM purchase_items WHERE purchase_id = ?',
      purchaseId
    );

    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE purchases
       SET reception_status = 'received', received_at = ?, updated_at = ?
       WHERE id = ?`,
      now,
      now,
      purchaseId
    );

    await applyPurchaseReceiptInTx(
      db,
      purchaseId,
      purchase.supplier_name_snapshot,
      items.map((item) => ({
        productId: item.product_id,
        quantity: item.quantity,
        unitCost: item.unit_cost,
      })),
      updateProductCost,
      now,
      operator
    );
  });

  const updated = await getPurchaseById(db, purchaseId);
  if (!updated) {
    throw new PurchasesDomainError('No se pudo recuperar la compra actualizada.');
  }
  return updated;
}

export async function addPurchasePayment(
  db: SQLiteDatabase,
  purchaseId: number,
  amount: number,
  notes: string
): Promise<PurchaseDetail> {
  const roundedAmount = roundCurrency(amount);
  if (!Number.isFinite(roundedAmount) || roundedAmount <= 0) {
    throw new PurchasesDomainError('El abono debe ser mayor a 0.');
  }

  await db.withTransactionAsync(async () => {
    const purchase = await db.getFirstAsync<PurchaseRow>(
      'SELECT * FROM purchases WHERE id = ?',
      purchaseId
    );

    if (!purchase) {
      throw new PurchasesDomainError('La compra solicitada no existe.');
    }

    const pending = roundCurrency(purchase.total_amount - purchase.paid_amount);
    if (pending <= 0) {
      throw new PurchasesDomainError('Esta compra ya está completamente pagada.');
    }

    if (roundedAmount > pending) {
      throw new PurchasesDomainError(
        `El abono supera el saldo pendiente de ${pending.toFixed(2)}.`
      );
    }

    const newPaidAmount = roundCurrency(purchase.paid_amount + roundedAmount);
    const newStatus = resolvePaymentStatus(newPaidAmount, purchase.total_amount);
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO purchase_payments (purchase_id, amount, notes, created_at)
       VALUES (?, ?, ?, ?)`,
      purchaseId,
      roundedAmount,
      notes.trim() || 'Abono a compra',
      now
    );

    await db.runAsync(
      `UPDATE purchases
       SET paid_amount = ?, payment_status = ?, updated_at = ?
       WHERE id = ?`,
      newPaidAmount,
      newStatus,
      now,
      purchaseId
    );
  });

  const updated = await getPurchaseById(db, purchaseId);
  if (!updated) {
    throw new PurchasesDomainError('No se pudo recuperar la compra actualizada.');
  }
  return updated;
}

export async function listPurchases(
  db: SQLiteDatabase,
  limit = 200
): Promise<Purchase[]> {
  const rows = await db.getAllAsync<PurchaseRow>(
    `SELECT *
     FROM purchases
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    limit
  );

  return rows.map(mapPurchaseRow);
}

export async function getPurchaseById(
  db: SQLiteDatabase,
  purchaseId: number
): Promise<PurchaseDetail | null> {
  const purchaseRow = await db.getFirstAsync<PurchaseRow>(
    'SELECT * FROM purchases WHERE id = ?',
    purchaseId
  );

  if (!purchaseRow) {
    return null;
  }

  const [itemRows, paymentRows] = await Promise.all([
    db.getAllAsync<PurchaseItemRow>(
      'SELECT * FROM purchase_items WHERE purchase_id = ? ORDER BY id ASC',
      purchaseId
    ),
    db.getAllAsync<PurchasePaymentRow>(
      'SELECT * FROM purchase_payments WHERE purchase_id = ? ORDER BY created_at DESC, id DESC',
      purchaseId
    ),
  ]);

  return {
    ...mapPurchaseRow(purchaseRow),
    items: itemRows.map(mapPurchaseItemRow),
    payments: paymentRows.map(mapPurchasePaymentRow),
  };
}
