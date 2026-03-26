import type {
  CashEntry,
  Expense,
  FinancialSummary,
  Item,
  LoanAdvance,
  Purchase,
  Sale,
} from '../../models/entities';

export const computeAmount = (qty: number, rate: number): number => qty * rate;
export const computeFinalAmount = (
  amount: number,
  adjustment: number,
): number => amount + adjustment;

export const calculateSummary = ({
  purchases,
  sales,
  cashEntries,
  expenses,
  loanAdvances,
  items,
}: {
  purchases: Purchase[];
  sales: Sale[];
  cashEntries: CashEntry[];
  expenses: Expense[];
  loanAdvances: LoanAdvance[];
  items: Item[];
}): FinancialSummary => {
  const totalPurchaseValue = purchases.reduce(
    (acc, p) => acc + p.finalAmount,
    0,
  );
  const totalSalesValue = sales.reduce((acc, s) => acc + s.finalAmount, 0);
  const totalPurchaseQty = purchases.reduce((acc, p) => acc + p.qty, 0);
  const totalSalesQty = sales.reduce((acc, s) => acc + s.qty, 0);

  const totalPaid = cashEntries
    .filter(c => c.type === 'paid')
    .reduce((acc, c) => acc + c.amount, 0);
  const totalReceived = cashEntries
    .filter(c => c.type === 'received')
    .reduce((acc, c) => acc + c.amount, 0);
  const totalOutP = cashEntries
    .filter(c => c.type === 'outP')
    .reduce((acc, c) => acc + c.amount, 0);
  const totalOutR = cashEntries
    .filter(c => c.type === 'outR')
    .reduce((acc, c) => acc + c.amount, 0);

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalLoans = loanAdvances
    .filter(l => l.type === 'loan')
    .reduce((acc, l) => acc + l.amount, 0);
  const totalAdvances = loanAdvances
    .filter(l => l.type === 'advance')
    .reduce((acc, l) => acc + l.amount, 0);

  const openingStock = items.reduce((acc, i) => acc + i.openingQty, 0);
  const stockQty = openingStock + totalPurchaseQty - totalSalesQty;

  const payable = totalPurchaseValue - totalPaid;
  const receivable = totalSalesValue - totalReceived;
  const netCashOut = totalPaid + totalOutP;
  const netCashIn = totalReceived + totalOutR;
  const netPosition =
    receivable - payable - totalExpenses - totalAdvances + totalLoans;

  const avgOpeningRate =
    items.length > 0
      ? items.reduce((acc, i) => acc + i.openingRate, 0) / items.length
      : 0;
  const avgMarketRate =
    items.length > 0
      ? items.reduce((acc, i) => acc + i.marketRate, 0) / items.length
      : 0;

  return {
    totalPurchaseValue,
    totalSalesValue,
    totalPaid,
    totalReceived,
    totalOutP,
    totalOutR,
    totalExpenses,
    totalLoans,
    totalAdvances,
    totalPurchaseQty,
    totalSalesQty,
    stockQty,
    payable,
    receivable,
    netCashIn,
    netCashOut,
    netPosition,
    currentStockValue: stockQty * avgOpeningRate,
    marketStockValue: stockQty * avgMarketRate,
  };
};
