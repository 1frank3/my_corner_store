import type { CatalogStockFilter } from '@/types/catalog';

export const DEFAULT_CATEGORIES: readonly { name: string; description: string }[] = [
  { name: 'Alimentos básicos', description: 'Arroz, frijoles, azúcar, aceite y granos' },
  { name: 'Bebidas', description: 'Gaseosas, jugos, agua y refrescos' },
  { name: 'Lácteos y huevos', description: 'Leche, queso, crema y huevos' },
  { name: 'Limpieza', description: 'Detergente, cloro, jabón de lavar y desinfectante' },
  { name: 'Higiene personal', description: 'Papel higiénico, jabón de baño y pasta dental' },
  { name: 'Hogar y otros', description: 'Fósforos, bolsas, velas y artículos varios' },
];

export const STOCK_FILTER_OPTIONS: readonly {
  key: CatalogStockFilter;
  label: string;
}[] = [
  { key: 'all', label: 'Todos' },
  { key: 'low', label: 'Stock bajo' },
  { key: 'out', label: 'Agotados' },
];

export const STOCK_STATUS_LABELS = {
  out: 'Agotado',
  low: 'Stock bajo',
} as const;
