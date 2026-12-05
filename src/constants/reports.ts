import type { ReportPeriod } from '@/types/reports';

export const REPORT_PERIOD_OPTIONS: readonly {
  key: ReportPeriod;
  label: string;
}[] = [
  { key: 'today', label: 'Hoy' },
  { key: 'week', label: 'Esta semana' },
  { key: 'month', label: 'Este mes' },
];

export const SLOW_MOVING_DAYS_THRESHOLD = 30;
