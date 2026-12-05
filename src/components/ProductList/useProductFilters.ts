import { useCallback, useMemo, useState } from 'react';

import {
  getProductStockStatus,
  type CatalogStockFilter,
  type Product,
} from '@/types/catalog';
import { normalizeName } from '@/utils/format';

export function useProductFilters(products: Product[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [stockFilter, setStockFilter] = useState<CatalogStockFilter>('all');

  const summary = useMemo(() => {
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const product of products) {
      const status = getProductStockStatus(product);
      if (status === 'out') {
        outOfStockCount += 1;
      } else if (status === 'low') {
        lowStockCount += 1;
      }
    }

    return {
      totalCount: products.length,
      lowStockCount,
      outOfStockCount,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = normalizeName(searchQuery);

    return products.filter((product) => {
      if (selectedCategoryId !== null && product.categoryId !== selectedCategoryId) {
        return false;
      }

      if (stockFilter !== 'all') {
        const status = getProductStockStatus(product);
        if (stockFilter === 'out' && status !== 'out') {
          return false;
        }
        if (stockFilter === 'low' && status !== 'low') {
          return false;
        }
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
  }, [products, searchQuery, selectedCategoryId, stockFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategoryId !== null ||
    stockFilter !== 'all';

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategoryId(null);
    setStockFilter('all');
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    selectedCategoryId,
    setSelectedCategoryId,
    stockFilter,
    setStockFilter,
    summary,
    filteredProducts,
    hasActiveFilters,
    clearFilters,
  };
}
