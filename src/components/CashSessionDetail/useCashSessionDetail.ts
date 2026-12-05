import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { getCashSessionById } from '@/services/cash/cashService';
import type { CashSessionDetail } from '@/types/cash';

export function useCashSessionDetail(sessionId: number) {
  const db = useSQLiteContext();

  const [session, setSession] = useState<CashSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    try {
      const detail = await getCashSessionById(db, sessionId);
      setSession(detail);
      setError(detail ? null : 'No se encontró el cierre de caja solicitado.');
    } catch {
      setError('No se pudo cargar el detalle de caja.');
    } finally {
      setLoading(false);
    }
  }, [db, sessionId]);

  useFocusEffect(
    useCallback(() => {
      void loadSession();
    }, [loadSession])
  );

  return {
    session,
    loading,
    error,
    refreshSession: loadSession,
  };
}
