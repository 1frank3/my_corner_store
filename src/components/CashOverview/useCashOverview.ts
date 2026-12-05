import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import {
  closeCashSession,
  getCashOverview,
  openCashSession,
  recordCashWithdrawal,
} from '@/services/cash/cashService';
import { CashDomainError } from '@/services/cash/errors';
import type { CashOverviewData } from '@/types/cash';

export function useCashOverview() {
  const db = useSQLiteContext();
  const { operatorRef } = useAuth();

  const [overview, setOverview] = useState<CashOverviewData>({
    activeSession: null,
    closedSessions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [openModalVisible, setOpenModalVisible] = useState(false);
  const [withdrawalModalVisible, setWithdrawalModalVisible] = useState(false);
  const [closeModalVisible, setCloseModalVisible] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const data = await getCashOverview(db);
      setOverview(data);
      setError(null);
    } catch {
      setError('No se pudo cargar el control de caja.');
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void loadOverview();
    }, [loadOverview])
  );

  const openStartModal = useCallback(() => {
    setModalError(null);
    setOpenModalVisible(true);
  }, []);

  const openWithdrawalModal = useCallback(() => {
    setModalError(null);
    setWithdrawalModalVisible(true);
  }, []);

  const openCloseModal = useCallback(() => {
    setModalError(null);
    setCloseModalVisible(true);
  }, []);

  const closeAllModals = useCallback(() => {
    setOpenModalVisible(false);
    setWithdrawalModalVisible(false);
    setCloseModalVisible(false);
    setModalError(null);
  }, []);

  const handleOpenCash = useCallback(
    async (openingAmount: number) => {
      try {
        setSubmitting(true);
        setModalError(null);
        await openCashSession(db, openingAmount, operatorRef);
        setOpenModalVisible(false);
        await loadOverview();
      } catch (err) {
        setModalError(
          err instanceof CashDomainError ? err.message : 'No se pudo abrir la caja.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [db, loadOverview, operatorRef]
  );

  const handleRecordWithdrawal = useCallback(
    async (amount: number, reason: string) => {
      if (!overview.activeSession) {
        return;
      }
      try {
        setSubmitting(true);
        setModalError(null);
        await recordCashWithdrawal(db, overview.activeSession.id, amount, reason);
        setWithdrawalModalVisible(false);
        await loadOverview();
      } catch (err) {
        setModalError(
          err instanceof CashDomainError
            ? err.message
            : 'No se pudo registrar el retiro.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [db, loadOverview, overview.activeSession]
  );

  const handleCloseCash = useCallback(
    async (countedAmount: number, notes: string) => {
      if (!overview.activeSession) {
        return;
      }
      try {
        setSubmitting(true);
        setModalError(null);
        await closeCashSession(db, overview.activeSession.id, countedAmount, notes);
        setCloseModalVisible(false);
        await loadOverview();
      } catch (err) {
        setModalError(
          err instanceof CashDomainError ? err.message : 'No se pudo cerrar la caja.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [db, loadOverview, overview.activeSession]
  );

  return {
    activeSession: overview.activeSession,
    closedSessions: overview.closedSessions,
    loading,
    error,
    submitting,
    modalError,
    openModalVisible,
    withdrawalModalVisible,
    closeModalVisible,
    refreshOverview: loadOverview,
    openStartModal,
    openWithdrawalModal,
    openCloseModal,
    closeAllModals,
    handleOpenCash,
    handleRecordWithdrawal,
    handleCloseCash,
  };
}
