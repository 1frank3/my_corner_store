import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { createSale } from '@/services/sales/salesService';
import type { Product } from '@/types/catalog';
import type { CartItem, PaymentMethod, SaleDetail } from '@/types/sales';
import { roundCurrency } from '@/utils/format';

export interface PosCartContextValue {
  items: CartItem[];
  quantitiesByProductId: Record<number, number>;
  totalItems: number;
  totalAmount: number;
  addItem: (product: Product) => void;
  decrementItem: (productId: number) => void;
  setItemQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  completeSale: (
    paymentMethod: PaymentMethod,
    amountReceived: number
  ) => Promise<SaleDetail>;
}

export const PosCartContext = createContext<PosCartContextValue | null>(null);

interface PosCartProviderProps {
  children: ReactNode;
}

export function PosCartProvider({ children }: PosCartProviderProps) {
  const db = useSQLiteContext();
  const { operatorRef } = useAuth();
  const { products, refreshCatalog } = useCatalog();

  const [quantitiesByProductId, setQuantitiesByProductId] = useState<
    Record<number, number>
  >({});

  const items = useMemo<CartItem[]>(() => {
    const result: CartItem[] = [];

    for (const product of products) {
      const requestedQty = quantitiesByProductId[product.id] ?? 0;
      if (requestedQty <= 0 || product.stock <= 0) {
        continue;
      }

      const safeQty = Math.min(requestedQty, product.stock);
      result.push({
        productId: product.id,
        name: product.name,
        categoryName: product.categoryName,
        unitPrice: product.salePrice,
        maxStock: product.stock,
        quantity: safeQty,
      });
    }

    return result;
  }, [products, quantitiesByProductId]);

  const { totalItems, totalAmount } = useMemo(() => {
    let count = 0;
    let total = 0;

    for (const item of items) {
      count += item.quantity;
      total = roundCurrency(total + roundCurrency(item.unitPrice * item.quantity));
    }

    return { totalItems: count, totalAmount: total };
  }, [items]);

  const addItem = useCallback((product: Product) => {
    if (product.stock <= 0) {
      return;
    }

    setQuantitiesByProductId((prev) => {
      const current = prev[product.id] ?? 0;
      if (current >= product.stock) {
        return prev;
      }
      return { ...prev, [product.id]: current + 1 };
    });
  }, []);

  const decrementItem = useCallback((productId: number) => {
    setQuantitiesByProductId((prev) => {
      const current = prev[productId] ?? 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: current - 1 };
    });
  }, []);

  const setItemQuantity = useCallback(
    (productId: number, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock <= 0 || quantity <= 0) {
        setQuantitiesByProductId((prev) => {
          const next = { ...prev };
          delete next[productId];
          return next;
        });
        return;
      }

      const clamped = Math.min(quantity, product.stock);
      setQuantitiesByProductId((prev) => ({ ...prev, [productId]: clamped }));
    },
    [products]
  );

  const clearCart = useCallback(() => {
    setQuantitiesByProductId({});
  }, []);

  const completeSale = useCallback(
    async (paymentMethod: PaymentMethod, amountReceived: number) => {
      const saleDetail = await createSale(db, {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentMethod,
        amountReceived,
        operator: operatorRef,
      });

      setQuantitiesByProductId({});
      await refreshCatalog();
      return saleDetail;
    },
    [db, items, operatorRef, refreshCatalog]
  );

  const value = useMemo<PosCartContextValue>(
    () => ({
      items,
      quantitiesByProductId,
      totalItems,
      totalAmount,
      addItem,
      decrementItem,
      setItemQuantity,
      clearCart,
      completeSale,
    }),
    [
      items,
      quantitiesByProductId,
      totalItems,
      totalAmount,
      addItem,
      decrementItem,
      setItemQuantity,
      clearCart,
      completeSale,
    ]
  );

  return <PosCartContext.Provider value={value}>{children}</PosCartContext.Provider>;
}
