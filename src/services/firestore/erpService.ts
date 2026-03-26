import {
  addDoc as firestoreAddDoc,
  collection,
  doc,
  getDocs as firestoreGetDocs,
  updateDoc,
  type FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import type {
  CashEntry,
  Expense,
  Item,
  LoanAdvance,
  Party,
  Purchase,
  Sale,
} from '../../models/entities';
import {
  computeAmount,
  computeFinalAmount,
} from '../calculations/erpCalculations';
import {COLLECTIONS, db} from './db';

type CollectionName = keyof typeof COLLECTIONS;

const now = () => Date.now();

const addEntry = <T extends object>(collectionName: CollectionName, data: T) =>
  firestoreAddDoc(collection(db, COLLECTIONS[collectionName]), data);

const listEntries = async <T>(collectionName: CollectionName): Promise<T[]> => {
  const snapshot = await firestoreGetDocs(
    collection(db, COLLECTIONS[collectionName]),
  );
  return snapshot.docs.map(
    (d: FirebaseFirestoreTypes.QueryDocumentSnapshot) =>
      ({
        id: d.id,
        ...(d.data() as object),
      } as T),
  );
};

export const erpService = {
  async addPurchase(
    payload: Omit<
      Purchase,
      'id' | 'amount' | 'finalAmount' | 'createdAt' | 'updatedAt'
    >,
  ) {
    const amount = computeAmount(payload.qty, payload.rate);
    const finalAmount = computeFinalAmount(amount, payload.adjustment);
    return addEntry('purchases', {
      ...payload,
      amount,
      finalAmount,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async listPurchases() {
    return listEntries<Purchase>('purchases');
  },

  async addSale(
    payload: Omit<
      Sale,
      'id' | 'amount' | 'finalAmount' | 'createdAt' | 'updatedAt'
    >,
  ) {
    const amount = computeAmount(payload.qty, payload.rate);
    const finalAmount = computeFinalAmount(amount, payload.adjustment);
    return addEntry('sales', {
      ...payload,
      amount,
      finalAmount,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async listSales() {
    return listEntries<Sale>('sales');
  },

  async addCashEntry(
    payload: Omit<CashEntry, 'id' | 'createdAt' | 'updatedAt'>,
  ) {
    return addEntry('cashEntries', {
      ...payload,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async listCashEntries() {
    return listEntries<CashEntry>('cashEntries');
  },

  async addExpense(payload: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) {
    return addEntry('expenses', {
      ...payload,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async listExpenses() {
    return listEntries<Expense>('expenses');
  },

  async addLoanAdvance(
    payload: Omit<LoanAdvance, 'id' | 'createdAt' | 'updatedAt'>,
  ) {
    return addEntry('loanAdvances', {
      ...payload,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async listLoanAdvances() {
    return listEntries<LoanAdvance>('loanAdvances');
  },

  async addItem(payload: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) {
    return addEntry('items', {
      ...payload,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async updateMarketRate(itemId: string, marketRate: number) {
    return updateDoc(doc(db, COLLECTIONS.items, itemId), {
      marketRate,
      updatedAt: now(),
    });
  },
  async listItems() {
    return listEntries<Item>('items');
  },
  async addParty(
    payload: Omit<Party, 'id' | 'partyNo' | 'createdAt' | 'updatedAt'>,
  ) {
    const existing = await listEntries<Party>('parties');
    const partyNo = existing.length + 1;
    return addEntry('parties', {
      ...payload,
      partyNo,
      createdAt: now(),
      updatedAt: now(),
    });
  },
  async listParties() {
    return listEntries<Party>('parties');
  },
};
