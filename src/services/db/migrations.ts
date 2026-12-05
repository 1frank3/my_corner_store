import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_CATEGORIES } from '@/constants/catalog';
import { DEFAULT_OWNER_NAME, DEFAULT_OWNER_PIN } from '@/constants/employees';
import { cleanDisplayName, normalizeName } from '@/utils/format';

export const DATABASE_NAME = 'mi_pulperia.db';
const DATABASE_VERSION = 6;

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  if (currentVersion === 0) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          name_normalized TEXT NOT NULL UNIQUE,
          description TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          name_normalized TEXT NOT NULL UNIQUE,
          category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
          cost_price REAL NOT NULL CHECK (cost_price >= 0),
          sale_price REAL NOT NULL CHECK (sale_price > 0),
          stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
          min_stock INTEGER NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
        CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock, min_stock);
      `);

      const existingCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM categories'
      );

      if ((existingCount?.count ?? 0) === 0) {
        const now = new Date().toISOString();
        for (const cat of DEFAULT_CATEGORIES) {
          const displayName = cleanDisplayName(cat.name);
          await db.runAsync(
            `INSERT INTO categories (name, name_normalized, description, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`,
            displayName,
            normalizeName(displayName),
            cat.description.trim(),
            now,
            now
          );
        }
      }

      await db.execAsync('PRAGMA user_version = 1;');
    });

    currentVersion = 1;
  }

  if (currentVersion === 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS inventory_movements (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          movement_type TEXT NOT NULL CHECK (
            movement_type IN (
              'initial_stock',
              'sale',
              'sale_cancellation',
              'purchase_receipt',
              'damaged',
              'expired',
              'lost',
              'manual_in',
              'manual_out'
            )
          ),
          quantity_delta INTEGER NOT NULL CHECK (quantity_delta != 0),
          previous_stock INTEGER NOT NULL CHECK (previous_stock >= 0),
          new_stock INTEGER NOT NULL CHECK (new_stock >= 0),
          reason TEXT NOT NULL,
          reference_type TEXT,
          reference_id INTEGER,
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_movements_product_id
          ON inventory_movements(product_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_movements_created_at
          ON inventory_movements(created_at DESC);
      `);

      // Backfill initial stock movements for any existing Sprint 1 products
      const existingProducts = await db.getAllAsync<{
        id: number;
        stock: number;
        created_at: string;
      }>('SELECT id, stock, created_at FROM products WHERE stock > 0');

      for (const product of existingProducts) {
        const hasMovement = await db.getFirstAsync<{ id: number }>(
          'SELECT id FROM inventory_movements WHERE product_id = ? LIMIT 1',
          product.id
        );
        if (!hasMovement) {
          await db.runAsync(
            `INSERT INTO inventory_movements (
              product_id,
              movement_type,
              quantity_delta,
              previous_stock,
              new_stock,
              reason,
              reference_type,
              reference_id,
              created_at
            ) VALUES (?, 'initial_stock', ?, 0, ?, ?, 'product_seed', ?, ?)`,
            product.id,
            product.stock,
            product.stock,
            'Existencias iniciales al registrar producto',
            product.id,
            product.created_at
          );
        }
      }

      await db.execAsync('PRAGMA user_version = 2;');
    });

    currentVersion = 2;
  }

  if (currentVersion === 2) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS sales (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'cancelled')),
          payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'transfer')),
          total_amount REAL NOT NULL CHECK (total_amount > 0),
          amount_received REAL NOT NULL CHECK (amount_received >= 0),
          change_amount REAL NOT NULL DEFAULT 0 CHECK (change_amount >= 0),
          item_count INTEGER NOT NULL CHECK (item_count > 0),
          cancel_reason TEXT,
          cancelled_at TEXT,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sale_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
          product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
          product_name_snapshot TEXT NOT NULL,
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          unit_cost REAL NOT NULL CHECK (unit_cost >= 0),
          unit_price REAL NOT NULL CHECK (unit_price > 0),
          subtotal REAL NOT NULL CHECK (subtotal > 0)
        );

        CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_sales_status ON sales(status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
        CREATE INDEX IF NOT EXISTS idx_sale_items_product_id ON sale_items(product_id);
      `);

      await db.execAsync('PRAGMA user_version = 3;');
    });

    currentVersion = 3;
  }

  if (currentVersion === 3) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS suppliers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          name_normalized TEXT NOT NULL UNIQUE,
          phone TEXT NOT NULL DEFAULT '',
          address TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS purchases (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          supplier_id INTEGER NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
          supplier_name_snapshot TEXT NOT NULL,
          reception_status TEXT NOT NULL CHECK (reception_status IN ('pending', 'received')),
          payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'partial', 'paid')),
          total_amount REAL NOT NULL CHECK (total_amount > 0),
          paid_amount REAL NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
          item_count INTEGER NOT NULL CHECK (item_count > 0),
          notes TEXT NOT NULL DEFAULT '',
          received_at TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS purchase_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          purchase_id INTEGER NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
          product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
          product_name_snapshot TEXT NOT NULL,
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          unit_cost REAL NOT NULL CHECK (unit_cost > 0),
          subtotal REAL NOT NULL CHECK (subtotal > 0)
        );

        CREATE TABLE IF NOT EXISTS purchase_payments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          purchase_id INTEGER NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
          amount REAL NOT NULL CHECK (amount > 0),
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_purchases_supplier_id
          ON purchases(supplier_id);
        CREATE INDEX IF NOT EXISTS idx_purchases_status
          ON purchases(reception_status, payment_status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_purchase_items_purchase_id
          ON purchase_items(purchase_id);
        CREATE INDEX IF NOT EXISTS idx_purchase_items_product_id
          ON purchase_items(product_id);
        CREATE INDEX IF NOT EXISTS idx_purchase_payments_purchase_id
          ON purchase_payments(purchase_id);
      `);

      await db.execAsync('PRAGMA user_version = 4;');
    });

    currentVersion = 4;
  }

  if (currentVersion === 4) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS cash_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          status TEXT NOT NULL CHECK (status IN ('open', 'closed')),
          opening_amount REAL NOT NULL CHECK (opening_amount >= 0),
          cash_sales_total REAL NOT NULL DEFAULT 0 CHECK (cash_sales_total >= 0),
          transfer_sales_total REAL NOT NULL DEFAULT 0 CHECK (transfer_sales_total >= 0),
          withdrawals_total REAL NOT NULL DEFAULT 0 CHECK (withdrawals_total >= 0),
          expected_amount REAL NOT NULL DEFAULT 0,
          counted_amount REAL,
          difference_amount REAL,
          notes TEXT NOT NULL DEFAULT '',
          opened_at TEXT NOT NULL,
          closed_at TEXT
        );

        CREATE TABLE IF NOT EXISTS cash_withdrawals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          cash_session_id INTEGER NOT NULL REFERENCES cash_sessions(id) ON DELETE CASCADE,
          amount REAL NOT NULL CHECK (amount > 0),
          reason TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        ALTER TABLE sales ADD COLUMN cash_session_id INTEGER REFERENCES cash_sessions(id);

        CREATE INDEX IF NOT EXISTS idx_cash_sessions_status
          ON cash_sessions(status, opened_at DESC);
        CREATE INDEX IF NOT EXISTS idx_cash_withdrawals_session_id
          ON cash_withdrawals(cash_session_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_sales_cash_session_id
          ON sales(cash_session_id);
      `);

      await db.execAsync('PRAGMA user_version = 5;');
    });

    currentVersion = 5;
  }

  if (currentVersion === 5) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS employees (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          name_normalized TEXT NOT NULL UNIQUE,
          phone TEXT NOT NULL DEFAULT '',
          role TEXT NOT NULL CHECK (role IN ('owner', 'sales_clerk', 'inventory_clerk')),
          pin TEXT NOT NULL,
          is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        ALTER TABLE sales ADD COLUMN employee_id INTEGER REFERENCES employees(id);
        ALTER TABLE sales ADD COLUMN employee_name_snapshot TEXT NOT NULL DEFAULT 'Propietario';

        ALTER TABLE inventory_movements ADD COLUMN employee_id INTEGER REFERENCES employees(id);
        ALTER TABLE inventory_movements ADD COLUMN employee_name_snapshot TEXT NOT NULL DEFAULT 'Propietario';

        ALTER TABLE cash_sessions ADD COLUMN employee_id INTEGER REFERENCES employees(id);
        ALTER TABLE cash_sessions ADD COLUMN employee_name_snapshot TEXT NOT NULL DEFAULT 'Propietario';

        ALTER TABLE purchases ADD COLUMN employee_id INTEGER REFERENCES employees(id);
        ALTER TABLE purchases ADD COLUMN employee_name_snapshot TEXT NOT NULL DEFAULT 'Propietario';

        CREATE INDEX IF NOT EXISTS idx_sales_employee_id ON sales(employee_id);
        CREATE INDEX IF NOT EXISTS idx_movements_employee_id ON inventory_movements(employee_id);
        CREATE INDEX IF NOT EXISTS idx_cash_sessions_employee_id ON cash_sessions(employee_id);
        CREATE INDEX IF NOT EXISTS idx_purchases_employee_id ON purchases(employee_id);
      `);

      const now = new Date().toISOString();
      const ownerResult = await db.runAsync(
        `INSERT INTO employees (
          name,
          name_normalized,
          phone,
          role,
          pin,
          is_active,
          created_at,
          updated_at
        ) VALUES (?, ?, '', 'owner', ?, 1, ?, ?)`,
        DEFAULT_OWNER_NAME,
        normalizeName(DEFAULT_OWNER_NAME),
        DEFAULT_OWNER_PIN,
        now,
        now
      );

      const ownerId = ownerResult.lastInsertRowId;

      await db.runAsync(
        `INSERT OR IGNORE INTO app_settings (key, value) VALUES ('active_employee_id', ?)`,
        String(ownerId)
      );

      await db.runAsync(
        'UPDATE sales SET employee_id = ?, employee_name_snapshot = ? WHERE employee_id IS NULL',
        ownerId,
        DEFAULT_OWNER_NAME
      );
      await db.runAsync(
        'UPDATE inventory_movements SET employee_id = ?, employee_name_snapshot = ? WHERE employee_id IS NULL',
        ownerId,
        DEFAULT_OWNER_NAME
      );
      await db.runAsync(
        'UPDATE cash_sessions SET employee_id = ?, employee_name_snapshot = ? WHERE employee_id IS NULL',
        ownerId,
        DEFAULT_OWNER_NAME
      );
      await db.runAsync(
        'UPDATE purchases SET employee_id = ?, employee_name_snapshot = ? WHERE employee_id IS NULL',
        ownerId,
        DEFAULT_OWNER_NAME
      );

      await db.execAsync('PRAGMA user_version = 6;');
    });

    currentVersion = 6;
  }
}
