import {getFirestore} from '@react-native-firebase/firestore';

export const db = getFirestore();

export const COLLECTIONS = {
  purchases: 'purchases',
  sales: 'sales',
  cashEntries: 'cashEntries',
  expenses: 'expenses',
  loanAdvances: 'loanAdvances',
  parties: 'parties',
  items: 'items',
  dailySnapshots: 'dailySnapshots',
} as const;
