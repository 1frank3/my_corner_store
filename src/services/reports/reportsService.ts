import type { SQLiteDatabase } from 'expo-sqlite';

import { SLOW_MOVING_DAYS_THRESHOLD } from '@/constants/reports';
import { getCashOverview } from '@/services/cash/cashService';
import type {
  BusinessReportData,
  LowStockProduct,
  ReportPeriod,
  SlowMovingProduct,
  SupplierPendingDebt,
  TopProductStat,
} from '@/types/reports';
import { getDaysAgoIso, getPeriodStartIso, roundCurrency } from '@/utils/format';

export async function getBusinessReport(
  db: SQLiteDatabase,
  period: ReportPeriod
): Promise<BusinessReportData> {
  const periodStartIso = getPeriodStartIso(period);
  const slowCutoffIso = getDaysAgoIso(SLOW_MOVING_DAYS_THRESHOLD);

  const [
    salesTotalsRow,
    profitRow,
    topProductRows,
    lowStockRows,
    slowMovingRows,
    purchasesSpentRow,
    supplierDebtRows,
    cashOverview,
  ] = await Promise.all([
    db.getFirstAsync<{
      sales_count: number;
      cash_revenue: number;
      transfer_revenue: number;
    }>(
      `SELECT
        COUNT(*) as sales_count,
        COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN total_amount ELSE 0 END), 0) as cash_revenue,
        COALESCE(SUM(CASE WHEN payment_method = 'transfer' THEN total_amount ELSE 0 END), 0) as transfer_revenue
      FROM sales
      WHERE status = 'completed' AND created_at >= ?`,
      periodStartIso
    ),

    db.getFirstAsync<{ revenue: number; cost_of_goods: number }>(
      `SELECT
        COALESCE(SUM(si.subtotal), 0) as revenue,
        COALESCE(SUM(si.unit_cost * si.quantity), 0) as cost_of_goods
      FROM sale_items si
      INNER JOIN sales s ON s.id = si.sale_id
      WHERE s.status = 'completed' AND s.created_at >= ?`,
      periodStartIso
    ),

    db.getAllAsync<{
      product_id: number;
      product_name: string;
      units_sold: number;
      revenue: number;
      cost: number;
    }>(
      `SELECT
        si.product_id as product_id,
        si.product_name_snapshot as product_name,
        SUM(si.quantity) as units_sold,
        SUM(si.subtotal) as revenue,
        SUM(si.unit_cost * si.quantity) as cost
      FROM sale_items si
      INNER JOIN sales s ON s.id = si.sale_id
      WHERE s.status = 'completed' AND s.created_at >= ?
      GROUP BY si.product_id, si.product_name_snapshot
      ORDER BY units_sold DESC, revenue DESC
      LIMIT 5`,
      periodStartIso
    ),

    db.getAllAsync<{
      product_id: number;
      product_name: string;
      category_name: string;
      stock: number;
      min_stock: number;
    }>(
      `SELECT
        p.id as product_id,
        p.name as product_name,
        c.name as category_name,
        p.stock as stock,
        p.min_stock as min_stock
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.stock <= p.min_stock
      ORDER BY p.stock ASC, p.name COLLATE NOCASE ASC
      LIMIT 15`
    ),

    db.getAllAsync<{
      product_id: number;
      product_name: string;
      category_name: string;
      stock: number;
      last_sold_at: string | null;
    }>(
      `SELECT
        p.id as product_id,
        p.name as product_name,
        c.name as category_name,
        p.stock as stock,
        MAX(CASE WHEN s.status = 'completed' THEN s.created_at ELSE NULL END) as last_sold_at
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      LEFT JOIN sale_items si ON si.product_id = p.id
      LEFT JOIN sales s ON s.id = si.sale_id
      WHERE p.stock > 0
      GROUP BY p.id
      HAVING last_sold_at IS NULL OR last_sold_at < ?
      ORDER BY COALESCE(last_sold_at, '') ASC, p.stock DESC
      LIMIT 8`,
      slowCutoffIso
    ),

    db.getFirstAsync<{ spent: number }>(
      `SELECT COALESCE(SUM(total_amount), 0) as spent
       FROM purchases
       WHERE created_at >= ?`,
      periodStartIso
    ),

    db.getAllAsync<{
      supplier_id: number;
      supplier_name: string;
      pending_amount: number;
    }>(
      `SELECT
        supplier_id,
        supplier_name_snapshot as supplier_name,
        SUM(total_amount - paid_amount) as pending_amount
      FROM purchases
      WHERE total_amount > paid_amount
      GROUP BY supplier_id, supplier_name_snapshot
      ORDER BY pending_amount DESC`
    ),

    getCashOverview(db),
  ]);

  const revenue = roundCurrency(profitRow?.revenue ?? 0);
  const costOfGoods = roundCurrency(profitRow?.cost_of_goods ?? 0);
  const grossProfit = roundCurrency(revenue - costOfGoods);
  const marginPercent = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0;

  const topProducts: TopProductStat[] = topProductRows.map((row) => ({
    productId: row.product_id,
    productName: row.product_name,
    unitsSold: row.units_sold,
    revenue: roundCurrency(row.revenue),
    grossProfit: roundCurrency(row.revenue - row.cost),
  }));

  const lowStockProducts: LowStockProduct[] = lowStockRows.map((row) => ({
    productId: row.product_id,
    productName: row.product_name,
    categoryName: row.category_name,
    stock: row.stock,
    minStock: row.min_stock,
  }));

  const slowMovingProducts: SlowMovingProduct[] = slowMovingRows.map((row) => ({
    productId: row.product_id,
    productName: row.product_name,
    categoryName: row.category_name,
    stock: row.stock,
    lastSoldAt: row.last_sold_at,
  }));

  const pendingBySupplier: SupplierPendingDebt[] = supplierDebtRows.map((row) => ({
    supplierId: row.supplier_id,
    supplierName: row.supplier_name,
    pendingAmount: roundCurrency(row.pending_amount),
  }));

  const totalPendingDebt = pendingBySupplier.reduce(
    (sum, item) => roundCurrency(sum + item.pendingAmount),
    0
  );

  return {
    period,
    salesProfit: {
      salesCount: salesTotalsRow?.sales_count ?? 0,
      revenue,
      costOfGoods,
      grossProfit,
      marginPercent,
      cashRevenue: roundCurrency(salesTotalsRow?.cash_revenue ?? 0),
      transferRevenue: roundCurrency(salesTotalsRow?.transfer_revenue ?? 0),
    },
    activeCashExpected: cashOverview.activeSession
      ? cashOverview.activeSession.expectedAmount
      : null,
    topProducts,
    lowStockProducts,
    slowMovingProducts,
    purchasesSummary: {
      spentInPeriod: roundCurrency(purchasesSpentRow?.spent ?? 0),
      totalPendingDebt,
      pendingBySupplier,
    },
  };
}
