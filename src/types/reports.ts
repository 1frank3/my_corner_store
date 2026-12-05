export type ReportPeriod = 'today' | 'week' | 'month';

export interface SalesProfitMetrics {
  salesCount: number;
  revenue: number;
  costOfGoods: number;
  grossProfit: number;
  marginPercent: number;
  cashRevenue: number;
  transferRevenue: number;
}

export interface TopProductStat {
  productId: number;
  productName: string;
  unitsSold: number;
  revenue: number;
  grossProfit: number;
}

export interface SlowMovingProduct {
  productId: number;
  productName: string;
  categoryName: string;
  stock: number;
  lastSoldAt: string | null;
}

export interface LowStockProduct {
  productId: number;
  productName: string;
  categoryName: string;
  stock: number;
  minStock: number;
}

export interface SupplierPendingDebt {
  supplierId: number;
  supplierName: string;
  pendingAmount: number;
}

export interface PurchasesReportSummary {
  spentInPeriod: number;
  totalPendingDebt: number;
  pendingBySupplier: SupplierPendingDebt[];
}

export interface BusinessReportData {
  period: ReportPeriod;
  salesProfit: SalesProfitMetrics;
  activeCashExpected: number | null;
  topProducts: TopProductStat[];
  lowStockProducts: LowStockProduct[];
  slowMovingProducts: SlowMovingProduct[];
  purchasesSummary: PurchasesReportSummary;
}
