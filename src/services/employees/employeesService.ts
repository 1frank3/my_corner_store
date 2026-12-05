import type { SQLiteDatabase } from 'expo-sqlite';

import { MOVEMENT_TYPE_LABELS } from '@/constants/inventory';
import { PAYMENT_METHOD_LABELS } from '@/constants/sales';
import type {
  Employee,
  EmployeeActivityItem,
  EmployeeInput,
  EmployeeRole,
} from '@/types/employees';
import type { InventoryMovementType } from '@/types/inventory';
import type { PaymentMethod } from '@/types/sales';
import { cleanDisplayName, formatCurrency, normalizeName } from '@/utils/format';

import { EmployeesDomainError } from './errors';

interface EmployeeRow {
  id: number;
  name: string;
  phone: string;
  role: EmployeeRole;
  pin: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

const ACTIVE_EMPLOYEE_SETTING_KEY = 'active_employee_id';

function mapEmployeeRow(row: EmployeeRow): Employee {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    role: row.role,
    pin: row.pin,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listEmployees(db: SQLiteDatabase): Promise<Employee[]> {
  const rows = await db.getAllAsync<EmployeeRow>(`
    SELECT *
    FROM employees
    ORDER BY is_active DESC, CASE role WHEN 'owner' THEN 0 WHEN 'sales_clerk' THEN 1 ELSE 2 END, name COLLATE NOCASE ASC
  `);

  return rows.map(mapEmployeeRow);
}

export async function getEmployeeById(
  db: SQLiteDatabase,
  id: number
): Promise<Employee | null> {
  const row = await db.getFirstAsync<EmployeeRow>(
    'SELECT * FROM employees WHERE id = ?',
    id
  );
  return row ? mapEmployeeRow(row) : null;
}

export async function getActiveEmployee(db: SQLiteDatabase): Promise<Employee> {
  const setting = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_settings WHERE key = ?',
    ACTIVE_EMPLOYEE_SETTING_KEY
  );

  const savedId = setting ? Number.parseInt(setting.value, 10) : NaN;
  if (Number.isSafeInteger(savedId) && savedId > 0) {
    const saved = await db.getFirstAsync<EmployeeRow>(
      'SELECT * FROM employees WHERE id = ? AND is_active = 1',
      savedId
    );
    if (saved) {
      return mapEmployeeRow(saved);
    }
  }

  const fallback = await db.getFirstAsync<EmployeeRow>(
    "SELECT * FROM employees WHERE is_active = 1 ORDER BY CASE role WHEN 'owner' THEN 0 ELSE 1 END, id ASC LIMIT 1"
  );

  if (!fallback) {
    throw new EmployeesDomainError('No hay ningún usuario activo configurado.');
  }

  await setActiveEmployeeId(db, fallback.id);
  return mapEmployeeRow(fallback);
}

export async function setActiveEmployeeId(
  db: SQLiteDatabase,
  employeeId: number
): Promise<void> {
  await db.runAsync(
    `INSERT INTO app_settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ACTIVE_EMPLOYEE_SETTING_KEY,
    String(employeeId)
  );
}

export async function createEmployee(
  db: SQLiteDatabase,
  input: EmployeeInput
): Promise<Employee> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);
  const pin = input.pin.trim();

  if (!/^\d{4}$/.test(pin)) {
    throw new EmployeesDomainError('El PIN debe tener exactamente 4 dígitos.');
  }

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM employees WHERE name_normalized = ?',
    normalized
  );
  if (existing) {
    throw new EmployeesDomainError(`Ya existe un empleado llamado "${displayName}".`);
  }

  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO employees (
      name,
      name_normalized,
      phone,
      role,
      pin,
      is_active,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    displayName,
    normalized,
    input.phone.trim(),
    input.role,
    pin,
    input.isActive ? 1 : 0,
    now,
    now
  );

  const created = await getEmployeeById(db, result.lastInsertRowId);
  if (!created) {
    throw new Error('No se pudo recuperar el empleado recién guardado.');
  }
  return created;
}

export async function updateEmployee(
  db: SQLiteDatabase,
  id: number,
  input: EmployeeInput
): Promise<Employee> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);
  const pin = input.pin.trim();

  if (!/^\d{4}$/.test(pin)) {
    throw new EmployeesDomainError('El PIN debe tener exactamente 4 dígitos.');
  }

  const current = await getEmployeeById(db, id);
  if (!current) {
    throw new EmployeesDomainError('El empleado no existe.');
  }

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM employees WHERE name_normalized = ? AND id != ?',
    normalized,
    id
  );
  if (existing) {
    throw new EmployeesDomainError(`Ya existe otro empleado llamado "${displayName}".`);
  }

  const wasActiveOwner = current.role === 'owner' && current.isActive;
  const staysActiveOwner = input.role === 'owner' && input.isActive;

  if (wasActiveOwner && !staysActiveOwner) {
    const otherOwners = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM employees WHERE role = 'owner' AND is_active = 1 AND id != ?",
      id
    );
    if ((otherOwners?.count ?? 0) === 0) {
      throw new EmployeesDomainError(
        'Debe quedar al menos un propietario activo en la aplicación.'
      );
    }
  }

  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE employees
     SET name = ?, name_normalized = ?, phone = ?, role = ?, pin = ?, is_active = ?, updated_at = ?
     WHERE id = ?`,
    displayName,
    normalized,
    input.phone.trim(),
    input.role,
    pin,
    input.isActive ? 1 : 0,
    now,
    id
  );

  const updated = await getEmployeeById(db, id);
  if (!updated) {
    throw new EmployeesDomainError('No se pudo recuperar el empleado actualizado.');
  }
  return updated;
}

export async function verifyOwnerPin(
  db: SQLiteDatabase,
  pin: string
): Promise<boolean> {
  const row = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM employees WHERE role = 'owner' AND is_active = 1 AND pin = ? LIMIT 1",
    pin.trim()
  );
  return Boolean(row);
}

export async function listEmployeeActivities(
  db: SQLiteDatabase,
  employeeId: number
): Promise<EmployeeActivityItem[]> {
  const [salesRows, movementRows, cashRows, purchaseRows] = await Promise.all([
    db.getAllAsync<{
      id: number;
      status: string;
      payment_method: PaymentMethod;
      total_amount: number;
      created_at: string;
    }>(
      `SELECT id, status, payment_method, total_amount, created_at
       FROM sales
       WHERE employee_id = ?
       ORDER BY created_at DESC
       LIMIT 30`,
      employeeId
    ),
    db.getAllAsync<{
      id: number;
      movement_type: InventoryMovementType;
      quantity_delta: number;
      reason: string;
      created_at: string;
      product_name: string;
    }>(
      `SELECT m.id, m.movement_type, m.quantity_delta, m.reason, m.created_at, p.name as product_name
       FROM inventory_movements m
       INNER JOIN products p ON p.id = m.product_id
       WHERE m.employee_id = ?
       ORDER BY m.created_at DESC
       LIMIT 30`,
      employeeId
    ),
    db.getAllAsync<{
      id: number;
      status: string;
      opening_amount: number;
      counted_amount: number | null;
      opened_at: string;
      closed_at: string | null;
    }>(
      `SELECT id, status, opening_amount, counted_amount, opened_at, closed_at
       FROM cash_sessions
       WHERE employee_id = ?
       ORDER BY opened_at DESC
       LIMIT 20`,
      employeeId
    ),
    db.getAllAsync<{
      id: number;
      supplier_name_snapshot: string;
      total_amount: number;
      created_at: string;
    }>(
      `SELECT id, supplier_name_snapshot, total_amount, created_at
       FROM purchases
       WHERE employee_id = ?
       ORDER BY created_at DESC
       LIMIT 20`,
      employeeId
    ),
  ]);

  const activities: EmployeeActivityItem[] = [
    ...salesRows.map((row) => ({
      id: `sale-${row.id}`,
      kind: 'sale' as const,
      title: `Venta #${row.id} · ${formatCurrency(row.total_amount)}`,
      subtitle: `${PAYMENT_METHOD_LABELS[row.payment_method]}${
        row.status === 'cancelled' ? ' (Cancelada)' : ''
      }`,
      createdAt: row.created_at,
    })),
    ...movementRows.map((row) => ({
      id: `inv-${row.id}`,
      kind: 'inventory' as const,
      title: `${MOVEMENT_TYPE_LABELS[row.movement_type]} · ${row.product_name}`,
      subtitle: `${row.quantity_delta > 0 ? `+${row.quantity_delta}` : row.quantity_delta} u. · ${row.reason}`,
      createdAt: row.created_at,
    })),
    ...cashRows.map((row) => ({
      id: `cash-${row.id}`,
      kind: 'cash' as const,
      title:
        row.status === 'closed'
          ? `Cierre de caja #${row.id}`
          : `Apertura de caja #${row.id}`,
      subtitle:
        row.status === 'closed' && row.counted_amount !== null
          ? `Contado: ${formatCurrency(row.counted_amount)}`
          : `Inicial: ${formatCurrency(row.opening_amount)}`,
      createdAt: row.closed_at ?? row.opened_at,
    })),
    ...purchaseRows.map((row) => ({
      id: `purchase-${row.id}`,
      kind: 'purchase' as const,
      title: `Compra #${row.id} · ${row.supplier_name_snapshot}`,
      subtitle: `Total ${formatCurrency(row.total_amount)}`,
      createdAt: row.created_at,
    })),
  ];

  return activities
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
    .slice(0, 60);
}
