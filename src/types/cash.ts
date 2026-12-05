export type CashSessionStatus = 'open' | 'closed';

export interface CashWithdrawal {
  id: number;
  cashSessionId: number;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface CashSession {
  id: number;
  employeeId: number | null;
  employeeName: string;
  status: CashSessionStatus;
  openingAmount: number;
  cashSalesTotal: number;
  transferSalesTotal: number;
  withdrawalsTotal: number;
  expectedAmount: number;
  countedAmount: number | null;
  differenceAmount: number | null;
  notes: string;
  openedAt: string;
  closedAt: string | null;
}

export interface CashSessionDetail extends CashSession {
  withdrawals: CashWithdrawal[];
}

export interface CashOverviewData {
  activeSession: CashSessionDetail | null;
  closedSessions: CashSession[];
}
