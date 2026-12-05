import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '@/hooks/useAuth';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '@/services/catalog/categoriesService';
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from '@/services/catalog/productsService';
import { recordManualAdjustment } from '@/services/inventory/movementsService';
import type { Category, CategoryInput, Product, ProductInput } from '@/types/catalog';
import type { ManualAdjustmentInput } from '@/types/inventory';

export interface CatalogContextValue {
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string | null;
  refreshCatalog: () => Promise<void>;
  getProductFromCache: (productId: number) => Product | undefined;
  saveProduct: (input: ProductInput, productId?: number) => Promise<void>;
  removeProduct: (productId: number) => Promise<void>;
  saveCategory: (input: CategoryInput, categoryId?: number) => Promise<void>;
  removeCategory: (categoryId: number) => Promise<void>;
  adjustProductStock: (input: ManualAdjustmentInput) => Promise<void>;
}

export const CatalogContext = createContext<CatalogContextValue | null>(null);

interface CatalogProviderProps {
  children: ReactNode;
}

export function CatalogProvider({ children }: CatalogProviderProps) {
  const db = useSQLiteContext();
  const { operatorRef } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    try {
      const [loadedProducts, loadedCategories] = await Promise.all([
        listProducts(db),
        listCategories(db),
      ]);
      setProducts(loadedProducts);
      setCategories(loadedCategories);
      setError(null);
    } catch {
      setError('No se pudo cargar el catálogo de productos.');
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialCatalog() {
      try {
        const [loadedProducts, loadedCategories] = await Promise.all([
          listProducts(db),
          listCategories(db),
        ]);
        if (!cancelled) {
          setProducts(loadedProducts);
          setCategories(loadedCategories);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError('No se pudo cargar el catálogo de productos.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialCatalog();

    return () => {
      cancelled = true;
    };
  }, [db]);

  const getProductFromCache = useCallback(
    (productId: number) => products.find((item) => item.id === productId),
    [products]
  );

  const saveProduct = useCallback(
    async (input: ProductInput, productId?: number) => {
      if (productId !== undefined) {
        await updateProduct(db, productId, {
          name: input.name,
          categoryId: input.categoryId,
          costPrice: input.costPrice,
          salePrice: input.salePrice,
          minStock: input.minStock,
        });
      } else {
        await createProduct(db, input);
      }
      await refreshCatalog();
    },
    [db, refreshCatalog]
  );

  const removeProduct = useCallback(
    async (productId: number) => {
      await deleteProduct(db, productId);
      await refreshCatalog();
    },
    [db, refreshCatalog]
  );

  const saveCategory = useCallback(
    async (input: CategoryInput, categoryId?: number) => {
      if (categoryId !== undefined) {
        await updateCategory(db, categoryId, input);
      } else {
        await createCategory(db, input);
      }
      await refreshCatalog();
    },
    [db, refreshCatalog]
  );

  const removeCategory = useCallback(
    async (categoryId: number) => {
      await deleteCategory(db, categoryId);
      await refreshCatalog();
    },
    [db, refreshCatalog]
  );

  const adjustProductStock = useCallback(
    async (input: ManualAdjustmentInput) => {
      await recordManualAdjustment(db, { ...input, operator: operatorRef });
      await refreshCatalog();
    },
    [db, operatorRef, refreshCatalog]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      products,
      categories,
      loading,
      error,
      refreshCatalog,
      getProductFromCache,
      saveProduct,
      removeProduct,
      saveCategory,
      removeCategory,
      adjustProductStock,
    }),
    [
      products,
      categories,
      loading,
      error,
      refreshCatalog,
      getProductFromCache,
      saveProduct,
      removeProduct,
      saveCategory,
      removeCategory,
      adjustProductStock,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
