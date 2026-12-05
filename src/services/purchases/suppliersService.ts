import type { SQLiteDatabase } from 'expo-sqlite';

import type { Supplier, SupplierInput } from '@/types/purchases';
import { cleanDisplayName, normalizeName, roundCurrency } from '@/utils/format';

import { PurchasesDomainError } from './errors';

interface SupplierRow {
  id: number;
  name: string;
  phone: string;
  address: string;
  notes: string;
  purchase_count: number;
  pending_balance: number;
  created_at: string;
  updated_at: string;
}

function mapSupplierRow(row: SupplierRow): Supplier {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: row.address,
    notes: row.notes,
    purchaseCount: row.purchase_count,
    pendingBalance: roundCurrency(row.pending_balance),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listSuppliers(db: SQLiteDatabase): Promise<Supplier[]> {
  const rows = await db.getAllAsync<SupplierRow>(`
    SELECT
      s.id,
      s.name,
      s.phone,
      s.address,
      s.notes,
      s.created_at,
      s.updated_at,
      COUNT(p.id) as purchase_count,
      COALESCE(SUM(CASE WHEN p.total_amount > p.paid_amount THEN p.total_amount - p.paid_amount ELSE 0 END), 0) as pending_balance
    FROM suppliers s
    LEFT JOIN purchases p ON p.supplier_id = s.id
    GROUP BY s.id
    ORDER BY s.name COLLATE NOCASE ASC
  `);

  return rows.map(mapSupplierRow);
}

export async function createSupplier(
  db: SQLiteDatabase,
  input: SupplierInput
): Promise<Supplier> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM suppliers WHERE name_normalized = ?',
    normalized
  );

  if (existing) {
    throw new PurchasesDomainError(`Ya existe un proveedor llamado "${displayName}".`);
  }

  const now = new Date().toISOString();
  const phone = input.phone.trim();
  const address = input.address.trim();
  const notes = input.notes.trim();

  const result = await db.runAsync(
    `INSERT INTO suppliers (
      name,
      name_normalized,
      phone,
      address,
      notes,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    displayName,
    normalized,
    phone,
    address,
    notes,
    now,
    now
  );

  return {
    id: result.lastInsertRowId,
    name: displayName,
    phone,
    address,
    notes,
    purchaseCount: 0,
    pendingBalance: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateSupplier(
  db: SQLiteDatabase,
  id: number,
  input: SupplierInput
): Promise<void> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM suppliers WHERE name_normalized = ? AND id != ?',
    normalized,
    id
  );

  if (existing) {
    throw new PurchasesDomainError(`Ya existe otro proveedor llamado "${displayName}".`);
  }

  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE suppliers
     SET name = ?, name_normalized = ?, phone = ?, address = ?, notes = ?, updated_at = ?
     WHERE id = ?`,
    displayName,
    normalized,
    input.phone.trim(),
    input.address.trim(),
    input.notes.trim(),
    now,
    id
  );
}

export async function deleteSupplier(db: SQLiteDatabase, id: number): Promise<void> {
  const usage = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM purchases WHERE supplier_id = ?',
    id
  );

  if ((usage?.count ?? 0) > 0) {
    throw new PurchasesDomainError(
      'No puedes eliminar este proveedor porque tiene compras registradas.'
    );
  }

  await db.runAsync('DELETE FROM suppliers WHERE id = ?', id);
}
