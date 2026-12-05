import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { useAuth } from '@/hooks/useAuth';
import { useCatalog } from '@/hooks/useCatalog';
import { PurchasesDomainError } from '@/services/purchases/errors';
import {
  addPurchasePayment,
  confirmPurchaseReception,
  getPurchaseById,
} from '@/services/purchases/purchasesService';
import type { PurchaseDetail } from '@/types/purchases';

export function usePurchaseDetail(purchaseId: number) {
  const db = useSQLiteContext();
  const { operatorRef, permissions } = useAuth();
  const { refreshCatalog } = useCatalog();

  const [purchase, setPurchase] = useState<PurchaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [receiving, setReceiving] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const loadPurchase = useCallback(async () => {
    try {
      const detail = await getPurchaseById(db, purchaseId);
      setPurchase(detail);
      setError(detail ? null : 'No se encontró la compra solicitada.');
    } catch {
      setError('No se pudo cargar el detalle de la compra.');
    } finally {
      setLoading(false);
    }
  }, [db, purchaseId]);

  useFocusEffect(
    useCallback(() => {
      void loadPurchase();
    }, [loadPurchase])
  );

  const handleConfirmReception = useCallback(() => {
    Alert.alert(
      'Confirmar recepción',
      '¿Confirmas que recibiste físicamente toda la mercadería? Se sumará al inventario y se actualizarán los costos de compra.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar recepción',
          onPress: async () => {
            try {
              setReceiving(true);
              const updated = await confirmPurchaseReception(
                db,
                purchaseId,
                true,
                operatorRef
              );
              setPurchase(updated);
              await refreshCatalog();
            } catch (err) {
              const message =
                err instanceof PurchasesDomainError
                  ? err.message
                  : 'No se pudo confirmar la recepción.';
              Alert.alert('Error', message);
            } finally {
              setReceiving(false);
            }
          },
        },
      ]
    );
  }, [db, operatorRef, purchaseId, refreshCatalog]);

  const openPaymentModal = useCallback(() => {
    setPaymentError(null);
    setPaymentModalVisible(true);
  }, []);

  const closePaymentModal = useCallback(() => {
    setPaymentModalVisible(false);
  }, []);

  const handleSubmitPayment = useCallback(
    async (amount: number, notes: string) => {
      try {
        setPaying(true);
        setPaymentError(null);
        const updated = await addPurchasePayment(db, purchaseId, amount, notes);
        setPurchase(updated);
        setPaymentModalVisible(false);
      } catch (err) {
        if (err instanceof PurchasesDomainError) {
          setPaymentError(err.message);
        } else {
          setPaymentError('No se pudo registrar el abono.');
        }
      } finally {
        setPaying(false);
      }
    },
    [db, purchaseId]
  );

  return {
    purchase,
    canReceivePurchases: permissions.canReceivePurchases,
    canRecordPayment: permissions.canCreatePurchases,
    loading,
    error,
    receiving,
    paymentModalVisible,
    paying,
    paymentError,
    refreshPurchase: loadPurchase,
    handleConfirmReception,
    openPaymentModal,
    closePaymentModal,
    handleSubmitPayment,
  };
}
