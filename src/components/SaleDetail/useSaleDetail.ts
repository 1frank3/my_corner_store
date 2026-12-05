import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { SalesDomainError } from '@/services/sales/errors';
import { cancelSale, getSaleById } from '@/services/sales/salesService';
import type { SaleDetail } from '@/types/sales';

export function useSaleDetail(saleId: number) {
  const db = useSQLiteContext();
  const { operatorRef, permissions } = useAuth();
  const { refreshCatalog } = useCatalog();

  const [sale, setSale] = useState<SaleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const loadSale = useCallback(async () => {
    try {
      const detail = await getSaleById(db, saleId);
      setSale(detail);
      setError(detail ? null : 'No se encontró la venta solicitada.');
    } catch {
      setError('No se pudo cargar el detalle de la venta.');
    } finally {
      setLoading(false);
    }
  }, [db, saleId]);

  useFocusEffect(
    useCallback(() => {
      void loadSale();
    }, [loadSale])
  );

  const openCancelModal = useCallback(() => {
    setCancelError(null);
    setCancelModalVisible(true);
  }, []);

  const closeCancelModal = useCallback(() => {
    setCancelModalVisible(false);
  }, []);

  const handleConfirmCancel = useCallback(
    async (reason: string) => {
      try {
        setCancelling(true);
        setCancelError(null);
        const updated = await cancelSale(db, saleId, reason, operatorRef);
        setSale(updated);
        setCancelModalVisible(false);
        await refreshCatalog();
      } catch (err) {
        if (err instanceof SalesDomainError) {
          setCancelError(err.message);
        } else {
          setCancelError('No se pudo cancelar la venta.');
        }
      } finally {
        setCancelling(false);
      }
    },
    [db, operatorRef, refreshCatalog, saleId]
  );

  return {
    sale,
    canCancelSale: permissions.canManageCatalog,
    loading,
    error,
    cancelModalVisible,
    cancelling,
    cancelError,
    refreshSale: loadSale,
    openCancelModal,
    closeCancelModal,
    handleConfirmCancel,
  };
}
