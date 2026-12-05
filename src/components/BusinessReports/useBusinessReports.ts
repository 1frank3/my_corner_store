import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { getBusinessReport } from '@/services/reports/reportsService';
import type { BusinessReportData, ReportPeriod } from '@/types/reports';

export function useBusinessReports() {
  const db = useSQLiteContext();

  const [period, setPeriod] = useState<ReportPeriod>('today');
  const [report, setReport] = useState<BusinessReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(
    async (targetPeriod: ReportPeriod, isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        }
        const data = await getBusinessReport(db, targetPeriod);
        setReport(data);
        setError(null);
      } catch {
        setError('No se pudieron calcular los reportes del negocio.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [db]
  );

  useFocusEffect(
    useCallback(() => {
      void loadReport(period);
    }, [loadReport, period])
  );

  const selectPeriod = useCallback((nextPeriod: ReportPeriod) => {
    setPeriod(nextPeriod);
  }, []);

  const refresh = useCallback(() => {
    void loadReport(period, true);
  }, [loadReport, period]);

  return {
    period,
    report,
    loading,
    refreshing,
    error,
    selectPeriod,
    refresh,
  };
}
