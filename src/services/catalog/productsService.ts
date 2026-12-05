import type { SQLiteDatabase } from 'expo-sqlite';

import { applyStockMovementInTx } from '@/services/inventory/movementsService';
import type { Product, ProductInput, ProductUpdateInput } from '@/types/catalog';
import { cleanDisplayName, normalizeName } from '@/utils/format';

import { CatalogDomainError } from './errors';

interface ProductRow {
  id: number;
  name: string;
  category_id: number;
  category_name: string;
  cost_price: number;
  sale_price: number;
  stock: number;
  min_stock: number;
  created_at: string;
  updated_at: string;
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    categoryId: row.category_id,
    categoryName: row.category_name,
    costPrice: row.cost_price,
    salePrice: row.sale_price,
    stock: row.stock,
    minStock: row.min_stock,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listProducts(db: SQLiteDatabase): Promise<Product[]> {
  const rows = await db.getAllAsync<ProductRow>(`
    SELECT
      p.id,
      p.name,
      p.category_id,
      c.name as category_name,
      p.cost_price,
      p.sale_price,
      p.stock,
      p.min_stock,
      p.created_at,
      p.updated_at
    FROM products p
    INNER JOIN categories c ON c.id = p.category_id
    ORDER BY p.name COLLATE NOCASE ASC
  `);

  return rows.map(mapProductRow);
}

export async function getProductById(
  db: SQLiteDatabase,
  id: number
): Promise<Product | null> {
  const row = await db.getFirstAsync<ProductRow>(
    `SELECT
      p.id,
      p.name,
      p.category_id,
      c.name as category_name,
      p.cost_price,
      p.sale_price,
      p.stock,
      p.min_stock,
      p.created_at,
      p.updated_at
    FROM products p
    INNER JOIN categories c ON c.id = p.category_id
    WHERE p.id = ?`,
    id
  );

  return row ? mapProductRow(row) : null;
}

export async function createProduct(
  db: SQLiteDatabase,
  input: ProductInput
): Promise<Product> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM products WHERE name_normalized = ?',
    normalized
  );

  if (existing) {
    throw new CatalogDomainError(`Ya existe un producto llamado "${displayName}".`);
  }

  const category = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE id = ?',
    input.categoryId
  );

  if (!category) {
    throw new CatalogDomainError('La categoría seleccionada no existe.');
  }

  const now = new Date().toISOString();
  let createdId = 0;

  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `INSERT INTO products (
        name,
        name_normalized,
        category_id,
        cost_price,
        sale_price,
        stock,
        min_stock,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      displayName,
      normalized,
      input.categoryId,
      input.costPrice,
      input.salePrice,
      0,
      input.minStock,
      now,
      now
    );

    createdId = result.lastInsertRowId;

    if (input.stock > 0) {
      await applyStockMovementInTx(db, {
        productId: createdId,
        movementType: 'initial_stock',
        quantityDelta: input.stock,
        reason: 'Existencias iniciales al registrar producto',
        referenceType: 'product_create',
        referenceId: createdId,
        createdAt: now,
      });
    }
  });

  const created = await getProductById(db, createdId);
  if (!created) {
    throw new Error('No se pudo recuperar el producto recién guardado.');
  }

  return created;
}

export async function updateProduct(
  db: SQLiteDatabase,
  id: number,
  input: ProductUpdateInput
): Promise<Product> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM products WHERE name_normalized = ? AND id != ?',
    normalized,
    id
  );

  if (existing) {
    throw new CatalogDomainError(`Ya existe otro producto llamado "${displayName}".`);
  }

  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE products
     SET
       name = ?,
       name_normalized = ?,
       category_id = ?,
       cost_price = ?,
       sale_price = ?,
       min_stock = ?,
       updated_at = ?
     WHERE id = ?`,
    displayName,
    normalized,
    input.categoryId,
    input.costPrice,
    input.salePrice,
    input.minStock,
    now,
    id
  );

  const updated = await getProductById(db, id);
  if (!updated) {
    throw new CatalogDomainError('El producto que intentas actualizar no existe.');
  }

  return updated;
}

export async function deleteProduct(db: SQLiteDatabase, id: number): Promise<void> {
  const [salesCount, purchasesCount] = await Promise.all([
    db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM sale_items WHERE product_id = ?',
      id
    ),
    db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM purchase_items WHERE product_id = ?',
      id
    ),
  ]);

  if ((salesCount?.count ?? 0) > 0 || (purchasesCount?.count ?? 0) > 0) {
    throw new CatalogDomainError(
      'No puedes eliminar este producto porque ya tiene ventas o compras registradas.'
    );
  }

  await db.runAsync('DELETE FROM products WHERE id = ?', id);
}
