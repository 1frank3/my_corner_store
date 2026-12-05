import type { SQLiteDatabase } from 'expo-sqlite';

import type { Category, CategoryInput } from '@/types/catalog';
import { cleanDisplayName, normalizeName } from '@/utils/format';

import { CatalogDomainError } from './errors';

interface CategoryRow {
  id: number;
  name: string;
  description: string;
  product_count: number;
  created_at: string;
  updated_at: string;
}

function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    productCount: row.product_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listCategories(db: SQLiteDatabase): Promise<Category[]> {
  const rows = await db.getAllAsync<CategoryRow>(`
    SELECT
      c.id,
      c.name,
      c.description,
      c.created_at,
      c.updated_at,
      COUNT(p.id) as product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name COLLATE NOCASE ASC
  `);

  return rows.map(mapCategoryRow);
}

export async function createCategory(
  db: SQLiteDatabase,
  input: CategoryInput
): Promise<Category> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);
  const description = input.description.trim();

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE name_normalized = ?',
    normalized
  );

  if (existing) {
    throw new CatalogDomainError(`Ya existe una categoría llamada "${displayName}".`);
  }

  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO categories (name, name_normalized, description, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)`,
    displayName,
    normalized,
    description,
    now,
    now
  );

  return {
    id: result.lastInsertRowId,
    name: displayName,
    description,
    productCount: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateCategory(
  db: SQLiteDatabase,
  id: number,
  input: CategoryInput
): Promise<void> {
  const displayName = cleanDisplayName(input.name);
  const normalized = normalizeName(displayName);
  const description = input.description.trim();

  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE name_normalized = ? AND id != ?',
    normalized,
    id
  );

  if (existing) {
    throw new CatalogDomainError(`Ya existe otra categoría llamada "${displayName}".`);
  }

  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE categories
     SET name = ?, name_normalized = ?, description = ?, updated_at = ?
     WHERE id = ?`,
    displayName,
    normalized,
    description,
    now,
    id
  );
}

export async function deleteCategory(db: SQLiteDatabase, id: number): Promise<void> {
  const usage = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
    id
  );

  if ((usage?.count ?? 0) > 0) {
    throw new CatalogDomainError(
      'No puedes eliminar esta categoría porque tiene productos asignados.'
    );
  }

  await db.runAsync('DELETE FROM categories WHERE id = ?', id);
}
