import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_OWNER_NAME } from '@/constants/employees';
import type {
  CashOverviewData,
  CashSession,
  CashSessionDetail,
  CashSessionStatus,
  CashWithdrawal,
} from '@/types/cash';
import type { OperatorRef } from '@/types/employees';
import { roundCurrency } from '@/utils/format';

import { CashDomainError } from './errors';

interface CashSessionRow {
  id: number;
  employee_id: number | null;
  employee_name_snapshot: string;
  status: CashSessionStatus;
  opening_amount: number;
  cash_sales_total: number;
  transfer_sales_total: number;
  withdrawals_total: number;
  expected_amount: number;
  counted_amount: number | null;
  difference_amount: number | null;
  notes: string;
  opened_at: string;
  closed_at: string | null;
}

interface CashWithdrawalRow {
  id: number;
  cash_session_id: number;
  amount: number;
  reason: string;
  created_at: string;
}

interface LiveSessionTotals {
  cashSalesTotal: number;
  transferSalesTotal: number;
  withdrawalsTotal: number;
  expectedAmount: number;
}

function mapWithdrawalRow(row: CashWithdrawalRow): CashWithdrawal {
  return {
    id: row.id,
    cashSessionId: row.cash_session_id,
    amount: roundCurrency(row.amount),
    reason: row.reason,
    createdAt: row.created_at,
  };
}

function mapClosedSessionRow(row: CashSessionRow): CashSession {
  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employee_name_snapshot,
    status: row.status,
    openingAmount: roundCurrency(row.opening_amount),
    cashSalesTotal: roundCurrency(row.cash_sales_total),
    transferSalesTotal: roundCurrency(row.transfer_sales_total),
    withdrawalsTotal: roundCurrency(row.withdrawals_total),
    expectedAmount: roundCurrency(row.expected_amount),
    countedAmount:
      row.counted_amount !== null ? roundCurrency(row.counted_amount) : null,
    differenceAmount:
      row.difference_amount !== null ? roundCurrency(row.difference_amount) : null,
    notes: row.notes,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
  };
}

async function computeLiveSessionTotals(
  db: SQLiteDatabase,
  sessionId: number,
  openingAmount: number
): Promise<LiveSessionTotals> {
  const [salesTotals, withdrawalsTotals] = await Promise.all([
    db.getFirstAsync<{ cash_total: number; transfer_total: number }>(
      `SELECT
        COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN total_amount ELSE 0 END), 0) as cash_total,
        COALESCE(SUM(CASE WHEN payment_method = 'transfer' THEN total_amount ELSE 0 END), 0) as transfer_total
      FROM sales
      WHERE cash_session_id = ? AND status = 'completed'`,
      sessionId
    ),
    db.getFirstAsync<{ withdrawals_total: number }>(
      `SELECT COALESCE(SUM(amount), 0) as withdrawals_total
       FROM cash_withdrawals
       WHERE cash_session_id = ?`,
      sessionId
    ),
  ]);

  const cashSalesTotal = roundCurrency(salesTotals?.cash_total ?? 0);
  const transferSalesTotal = roundCurrency(salesTotals?.transfer_total ?? 0);
  const withdrawalsTotal = roundCurrency(withdrawalsTotals?.withdrawals_total ?? 0);
  const expectedAmount = roundCurrency(
    openingAmount + cashSalesTotal - withdrawalsTotal
  );

  return {
    cashSalesTotal,
    transferSalesTotal,
    withdrawalsTotal,
    expectedAmount,
  };
}

async function hydrateSessionDetail(
  db: SQLiteDatabase,
  row: CashSessionRow
): Promise<CashSessionDetail> {
  const withdrawalRows = await db.getAllAsync<CashWithdrawalRow>(
    `SELECT *
     FROM cash_withdrawals
     WHERE cash_session_id = ?
     ORDER BY created_at DESC, id DESC`,
    row.id
  );
  const withdrawals = withdrawalRows.map(mapWithdrawalRow);

  if (row.status === 'closed') {
    return {
      ...mapClosedSessionRow(row),
      withdrawals,
    };
  }

  const live = await computeLiveSessionTotals(db, row.id, row.opening_amount);

  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employee_name_snapshot,
    status: 'open',
    openingAmount: roundCurrency(row.opening_amount),
    cashSalesTotal: live.cashSalesTotal,
    transferSalesTotal: live.transferSalesTotal,
    withdrawalsTotal: live.withdrawalsTotal,
    expectedAmount: live.expectedAmount,
    countedAmount: null,
    differenceAmount: null,
    notes: row.notes,
    openedAt: row.opened_at,
    closedAt: null,
    withdrawals,
  };
}

export async function getActiveCashSessionId(
  db: SQLiteDatabase
): Promise<number | null> {
  const row = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM cash_sessions WHERE status = 'open' ORDER BY id DESC LIMIT 1"
  );
  return row?.id ?? null;
}

export async function getCashOverview(db: SQLiteDatabase): Promise<CashOverviewData> {
  const [openRow, closedRows] = await Promise.all([
    db.getFirstAsync<CashSessionRow>(
      "SELECT * FROM cash_sessions WHERE status = 'open' ORDER BY id DESC LIMIT 1"
    ),
    db.getAllAsync<CashSessionRow>(
      "SELECT * FROM cash_sessions WHERE status = 'closed' ORDER BY closed_at DESC, id DESC LIMIT 50"
    ),
  ]);

  const activeSession = openRow ? await hydrateSessionDetail(db, openRow) : null;

  return {
    activeSession,
    closedSessions: closedRows.map(mapClosedSessionRow),
  };
}

export async function getCashSessionById(
  db: SQLiteDatabase,
  sessionId: number
): Promise<CashSessionDetail | null> {
  const row = await db.getFirstAsync<CashSessionRow>(
    'SELECT * FROM cash_sessions WHERE id = ?',
    sessionId
  );
  if (!row) {
    return null;
  }
  return hydrateSessionDetail(db, row);
}

export async function openCashSession(
  db: SQLiteDatabase,
  openingAmount: number,
  operator?: OperatorRef
): Promise<CashSessionDetail> {
  const roundedOpening = roundCurrency(openingAmount);
  if (!Number.isFinite(roundedOpening) || roundedOpening < 0) {
    throw new CashDomainError('El monto inicial debe ser 0 o mayor.');
  }

  let sessionId = 0;

  await db.withTransactionAsync(async () => {
    const existingOpen = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM cash_sessions WHERE status = 'open' LIMIT 1"
    );

    if (existingOpen) {
      throw new CashDomainError('Ya existe una caja abierta. Ciérrala antes de abrir otra.');
    }

    const now = new Date().toISOString();
    const result = await db.runAsync(
      `INSERT INTO cash_sessions (
        employee_id,
        employee_name_snapshot,
        status,
        opening_amount,
        expected_amount,
        opened_at
      ) VALUES (?, ?, 'open', ?, ?, ?)`,
      operator?.id ?? null,
      operator?.name ?? DEFAULT_OWNER_NAME,
      roundedOpening,
      roundedOpening,
      now
    );

    sessionId = result.lastInsertRowId;
  });

  const created = await getCashSessionById(db, sessionId);
  if (!created) {
    throw new Error('No se pudo recuperar la caja recién abierta.');
  }
  return created;
}

export async function recordCashWithdrawal(
  db: SQLiteDatabase,
  sessionId: number,
  amount: number,
  reason: string
): Promise<CashSessionDetail> {
  const roundedAmount = roundCurrency(amount);
  const cleanReason = reason.trim();

  if (!Number.isFinite(roundedAmount) || roundedAmount <= 0) {
    throw new CashDomainError('El monto del retiro debe ser mayor a 0.');
  }

  if (cleanReason.length < 3) {
    throw new CashDomainError('Indica el motivo del retiro (mínimo 3 caracteres).');
  }

  await db.withTransactionAsync(async () => {
    const session = await db.getFirstAsync<CashSessionRow>(
      'SELECT * FROM cash_sessions WHERE id = ?',
      sessionId
    );

    if (!session || session.status !== 'open') {
      throw new CashDomainError('No hay una caja abierta para registrar el retiro.');
    }

    const live = await computeLiveSessionTotals(
      db,
      session.id,
      session.opening_amount
    );

    if (roundedAmount > live.expectedAmount) {
      throw new CashDomainError(
        `El retiro supera el efectivo disponible en caja (${live.expectedAmount.toFixed(2)}).`
      );
    }

    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO cash_withdrawals (cash_session_id, amount, reason, created_at)
       VALUES (?, ?, ?, ?)`,
      sessionId,
      roundedAmount,
      cleanReason,
      now
    );
  });

  const updated = await getCashSessionById(db, sessionId);
  if (!updated) {
    throw new CashDomainError('No se pudo actualizar la sesión de caja.');
  }
  return updated;
}

export async function closeCashSession(
  db: SQLiteDatabase,
  sessionId: number,
  countedAmount: number,
  notes: string
): Promise<CashSessionDetail> {
  const roundedCounted = roundCurrency(countedAmount);
  if (!Number.isFinite(roundedCounted) || roundedCounted < 0) {
    throw new CashDomainError('El monto contado debe ser 0 o mayor.');
  }

  await db.withTransactionAsync(async () => {
    const session = await db.getFirstAsync<CashSessionRow>(
      'SELECT * FROM cash_sessions WHERE id = ?',
      sessionId
    );

    if (!session) {
      throw new CashDomainError('La sesión de caja no existe.');
    }

    if (session.status === 'closed') {
      throw new CashDomainError('Esta caja ya fue cerrada.');
    }

    const live = await computeLiveSessionTotals(
      db,
      session.id,
      session.opening_amount
    );
    const differenceAmount = roundCurrency(roundedCounted - live.expectedAmount);
    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE cash_sessions
       SET
         status = 'closed',
         cash_sales_total = ?,
         transfer_sales_total = ?,
         withdrawals_total = ?,
         expected_amount = ?,
         counted_amount = ?,
         difference_amount = ?,
         notes = ?,
         closed_at = ?
       WHERE id = ?`,
      live.cashSalesTotal,
      live.transferSalesTotal,
      live.withdrawalsTotal,
      live.expectedAmount,
      roundedCounted,
      differenceAmount,
      notes.trim(),
      now,
      sessionId
    );
  });

  const closed = await getCashSessionById(db, sessionId);
  if (!closed) {
    throw new CashDomainError('No se pudo recuperar el cierre de caja.');
  }
  return closed;
}
