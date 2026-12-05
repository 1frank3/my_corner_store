import type { PaymentMethod, SalesHistoryFilter } from '@/types/sales';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
};

export const PAYMENT_METHOD_OPTIONS: readonly {
  key: PaymentMethod;
  label: string;
}[] = [
  { key: 'cash', label: 'Efectivo' },
  { key: 'transfer', label: 'Transferencia' },
];

export const SALES_HISTORY_FILTERS: readonly {
  key: SalesHistoryFilter;
  label: string;
}[] = [
  { key: 'today', label: 'Hoy' },
  { key: 'all', label: 'Todas' },
  { key: 'cancelled', label: 'Canceladas' },
];

export const SALE_STATUS_LABELS = {
  cancelled: 'Cancelada',
} as const;
