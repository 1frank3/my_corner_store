import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { usePosCart } from '@/hooks/usePosCart';
import { getActiveCashSessionId } from '@/services/cash/cashService';
import type { Product } from '@/types/catalog';
import { normalizeName } from '@/utils/format';

export function usePosTerminal() {
  const db = useSQLiteContext();
  const { permissions } = useAuth();
  const { products, categories, loading, error, refreshCatalog } = useCatalog();
  const cart = usePosCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [isCashOpen, setIsCashOpen] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      async function checkCash() {
        const activeId = await getActiveCashSessionId(db);
        if (!cancelled) {
          setIsCashOpen(activeId !== null);
        }
      }
      void checkCash();
      return () => {
        cancelled = true;
      };
    }, [db])
  );

  const filteredProducts = useMemo(() => {
    const query = normalizeName(searchQuery);

    const matching = products.filter((product) => {
      if (selectedCategoryId !== null && product.categoryId !== selectedCategoryId) {
        return false;
      }

      if (query.length > 0) {
        const matchesName = normalizeName(product.name).includes(query);
        const matchesCategory = normalizeName(product.categoryName).includes(query);
        if (!matchesName && !matchesCategory) {
          return false;
        }
      }

      return true;
    });

    return [...matching].sort((a, b) => {
      const aOut = a.stock <= 0 ? 1 : 0;
      const bOut = b.stock <= 0 ? 1 : 0;
      return aOut - bOut;
    });
  }, [products, searchQuery, selectedCategoryId]);

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedCategoryId !== null;

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategoryId(null);
  }, []);

  const openCheckout = useCallback(() => {
    router.push('/sales/checkout');
  }, []);

  return {
    products,
    categories,
    filteredProducts,
    loading,
    error,
    refreshCatalog,
    searchQuery,
    setSearchQuery,
    selectedCategoryId,
    setSelectedCategoryId,
    hasActiveFilters,
    clearFilters,
    isCashOpen,
    canOpenCash: permissions.canAccessCash,
    canCreateProduct: permissions.canManageCatalog,
    editingProduct,
    setEditingProduct,
    cart,
    openCheckout,
  };
}
