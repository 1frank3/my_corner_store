import type {
  PurchasePaymentStatus,
  PurchaseReceptionStatus,
  PurchasesListFilter,
} from '@/types/purchases';

export const RECEPTION_STATUS_LABELS: Record<PurchaseReceptionStatus, string> = {
  pending: 'Por recibir',
  received: 'Recibida',
};

export const PAYMENT_STATUS_LABELS: Record<PurchasePaymentStatus, string> = {
  pending: 'Pago pendiente',
  partial: 'Pago parcial',
  paid: 'Pagada',
};

export const PURCHASES_LIST_FILTERS: readonly {
  key: PurchasesListFilter;
  label: string;
}[] = [
  { key: 'all', label: 'Todas' },
  { key: 'pending_reception', label: 'Por recibir' },
  { key: 'unpaid', label: 'Por pagar' },
];
