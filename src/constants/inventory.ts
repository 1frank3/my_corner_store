import type {
  InventoryDirectionFilter,
  InventoryMovementType,
  ManualAdjustmentType,
  MovementDirection,
} from '@/types/inventory';

export const MOVEMENT_TYPE_LABELS: Record<InventoryMovementType, string> = {
  initial_stock: 'Stock inicial',
  sale: 'Venta',
  sale_cancellation: 'Cancelación de venta',
  purchase_receipt: 'Compra recibida',
  damaged: 'Producto dañado',
  expired: 'Producto vencido',
  lost: 'Pérdida / extravío',
  manual_in: 'Ingreso manual',
  manual_out: 'Salida manual',
};

export interface AdjustmentTypeOption {
  key: ManualAdjustmentType;
  label: string;
  direction: MovementDirection;
  reasonPlaceholder: string;
}

export const ADJUSTMENT_TYPE_OPTIONS: readonly AdjustmentTypeOption[] = [
  {
    key: 'damaged',
    label: 'Dañado',
    direction: 'out',
    reasonPlaceholder: 'Ej. Bolsa rota al acomodar estante',
  },
  {
    key: 'expired',
    label: 'Vencido',
    direction: 'out',
    reasonPlaceholder: 'Ej. Producto caducado retirado de exhibición',
  },
  {
    key: 'lost',
    label: 'Pérdida',
    direction: 'out',
    reasonPlaceholder: 'Ej. Faltante detectado en conteo físico',
  },
  {
    key: 'manual_out',
    label: 'Salida manual',
    direction: 'out',
    reasonPlaceholder: 'Ej. Consumo interno del negocio',
  },
  {
    key: 'manual_in',
    label: 'Ingreso manual',
    direction: 'in',
    reasonPlaceholder: 'Ej. Sobrante encontrado en conteo físico',
  },
];

export const INVENTORY_DIRECTION_FILTERS: readonly {
  key: InventoryDirectionFilter;
  label: string;
}[] = [
  { key: 'all', label: 'Todos' },
  { key: 'in', label: 'Entradas' },
  { key: 'out', label: 'Salidas y mermas' },
];

export function getAdjustmentDirection(type: ManualAdjustmentType): MovementDirection {
  const option = ADJUSTMENT_TYPE_OPTIONS.find((item) => item.key === type);
  return option?.direction ?? 'out';
}
