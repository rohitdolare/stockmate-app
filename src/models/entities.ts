export type EntryType = 'purchase' | 'sale';
export type CashEntryType = 'paid' | 'received' | 'outP' | 'outR';
export type LoanAdvanceType = 'loan' | 'advance';

export interface BaseDoc {
  id?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Party extends BaseDoc {
  partyNo: number;
  name: string;
  contact?: string;
  openingPayable: number;
  openingReceivable: number;
}

export interface Item extends BaseDoc {
  name: string;
  unit: string;
  openingQty: number;
  openingRate: number;
  marketRate: number;
}

export interface Purchase extends BaseDoc {
  date: string;
  partyId: string;
  itemId: string;
  qty: number;
  rate: number;
  amount: number;
  adjustment: number;
  finalAmount: number;
}

export interface Sale extends BaseDoc {
  date: string;
  partyId: string;
  itemId: string;
  qty: number;
  rate: number;
  amount: number;
  adjustment: number;
  finalAmount: number;
}

export interface CashEntry extends BaseDoc {
  type: CashEntryType;
  date: string;
  amount: number;
  partyId?: string;
  note?: string;
}

export interface Expense extends BaseDoc {
  date: string;
  category: string;
  amount: number;
  note?: string;
}

export interface LoanAdvance extends BaseDoc {
  date: string;
  partyId: string;
  type: LoanAdvanceType;
  amount: number;
  note?: string;
}

export interface FinancialSummary {
  totalPurchaseValue: number;
  totalSalesValue: number;
  totalPaid: number;
  totalReceived: number;
  totalOutP: number;
  totalOutR: number;
  totalExpenses: number;
  totalLoans: number;
  totalAdvances: number;
  totalPurchaseQty: number;
  totalSalesQty: number;
  stockQty: number;
  payable: number;
  receivable: number;
  netCashIn: number;
  netCashOut: number;
  netPosition: number;
  currentStockValue: number;
  marketStockValue: number;
}
