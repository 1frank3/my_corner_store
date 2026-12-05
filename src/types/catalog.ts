export interface Category {
  id: number;
  name: string;
  description: string;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput {
  name: string;
  description: string;
}

export type StockAlertStatus = 'normal' | 'low' | 'out';

export interface Product {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  categoryId: number;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
}

export type ProductUpdateInput = Omit<ProductInput, 'stock'>;

export type CatalogStockFilter = 'all' | 'low' | 'out';

export function getProductStockStatus(product: Pick<Product, 'stock' | 'minStock'>): StockAlertStatus {
  if (product.stock <= 0) {
    return 'out';
  }
  if (product.stock <= product.minStock) {
    return 'low';
  }
  return 'normal';
}
