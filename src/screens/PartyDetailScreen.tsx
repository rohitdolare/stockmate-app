import React, {useCallback, useMemo, useState} from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation, useRoute, useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RouteProp} from '@react-navigation/native-stack';
import type {PartiesStackParams} from '../navigation/PartiesNavigator';
import {
  AmbientOrbs,
  EmptyState,
  EntryItem,
  GlassCard,
  SegmentControl,
  SectionTitle,
  StatRow,
  SummaryStrip,
} from './components/Common';
import type {
  CashEntry,
  CashEntryType,
  Item,
  LoanAdvance,
  LoanAdvanceType,
  Purchase,
  Sale,
} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, RADIUS, SPACING} from '../theme';
import {IconPhone} from './components/Icons';

const fmt = (n: number) =>
  '₹' + Math.abs(n).toLocaleString('en-IN', {maximumFractionDigits: 0});

type DetailTab = 'all' | 'trades' | 'cash' | 'loans';

const SEGMENTS = [
  {key: 'all', label: 'All'},
  {key: 'trades', label: '⇅ Trades'},
  {key: 'cash', label: '₹ Cash'},
  {key: 'loans', label: '⇄ Loans'},
];

const CASH_META: Record<CashEntryType, {label: string; color: string; badge: string}> = {
  paid: {label: 'Cash Paid', color: COLORS.danger, badge: 'PAID'},
  received: {label: 'Cash Received', color: COLORS.success, badge: 'RCVD'},
  outP: {label: 'Extra Out', color: COLORS.warning, badge: 'OUT'},
  outR: {label: 'Extra In', color: COLORS.teal, badge: 'IN'},
};

const LOAN_META: Record<LoanAdvanceType, {label: string; color: string; badge: string}> = {
  loan: {label: 'Loan Taken', color: COLORS.teal, badge: 'LOAN'},
  advance: {label: 'Advance Given', color: COLORS.purple, badge: 'ADV'},
};

type TxEntry = {
  id: string;
  date: string;
  badge: string;
  badgeColor: string;
  line1: string;
  line2?: string;
  amount: string;
  amountColor: string;
};

type Nav = NativeStackNavigationProp<PartiesStackParams, 'PartyDetail'>;
type Route = RouteProp<PartiesStackParams, 'PartyDetail'>;

export function PartyDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const {party} = route.params;

  const [tab, setTab] = useState<DetailTab>('all');
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([]);
  const [loans, setLoans] = useState<LoanAdvance[]>([]);
  const [items, setItems] = useState<Item[]>([]);

  const load = useCallback(async () => {
    const [allPurchases, allSales, allCash, allLoans, allItems] = await Promise.all([
      erpService.listPurchases(),
      erpService.listSales(),
      erpService.listCashEntries(),
      erpService.listLoanAdvances(),
      erpService.listItems(),
    ]);
    setPurchases(allPurchases.filter(p => p.partyId === party.id));
    setSales(allSales.filter(sv => sv.partyId === party.id));
    setCashEntries(allCash.filter(c => c.partyId === party.id));
    setLoans(allLoans.filter(l => l.partyId === party.id));
    setItems(allItems);
  }, [party.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const itemName = useCallback(
    (itemId: string) => items.find(i => i.id === itemId)?.name ?? '—',
    [items],
  );

  // ── Balance calculation ───────────────────────────────────────────────────
  const totalPurchases = useMemo(
    () => purchases.reduce((a, p) => a + p.finalAmount, 0),
    [purchases],
  );
  const totalSales = useMemo(
    () => sales.reduce((a, sv) => a + sv.finalAmount, 0),
    [sales],
  );
  const cashPaid = useMemo(
    () =>
      cashEntries
        .filter(c => c.type === 'paid' || c.type === 'outP')
        .reduce((a, c) => a + c.amount, 0),
    [cashEntries],
  );
  const cashReceived = useMemo(
    () =>
      cashEntries
        .filter(c => c.type === 'received' || c.type === 'outR')
        .reduce((a, c) => a + c.amount, 0),
    [cashEntries],
  );
  const loansTaken = useMemo(
    () => loans.filter(l => l.type === 'loan').reduce((a, l) => a + l.amount, 0),
    [loans],
  );
  const advancesGiven = useMemo(
    () => loans.filter(l => l.type === 'advance').reduce((a, l) => a + l.amount, 0),
    [loans],
  );

  // netPayable  = what we owe them
  // netReceivable = what they owe us
  const netPayable =
    party.openingPayable + totalPurchases + loansTaken - cashPaid;
  const netReceivable =
    party.openingReceivable + totalSales + advancesGiven - cashReceived;
  const netBalance = netReceivable - netPayable;
  const isTheyOwe = netBalance > 0;
  const netColor = isTheyOwe ? COLORS.success : COLORS.danger;
  const netLabel = isTheyOwe ? 'They Owe' : 'You Owe';

  // ── Unified "All" tab list ────────────────────────────────────────────────
  const allEntries = useMemo((): TxEntry[] => {
    const list: TxEntry[] = [
      ...purchases.map(p => ({
        id: `p_${p.id}`,
        date: p.date,
        badge: 'BUY',
        badgeColor: COLORS.danger,
        line1: itemName(p.itemId),
        line2: `${p.qty} × ${fmt(p.rate)}`,
        amount: fmt(p.finalAmount),
        amountColor: COLORS.danger,
      })),
      ...sales.map(sv => ({
        id: `s_${sv.id}`,
        date: sv.date,
        badge: 'SELL',
        badgeColor: COLORS.success,
        line1: itemName(sv.itemId),
        line2: `${sv.qty} × ${fmt(sv.rate)}`,
        amount: fmt(sv.finalAmount),
        amountColor: COLORS.success,
      })),
      ...cashEntries.map(c => {
        const m = CASH_META[c.type];
        return {
          id: `c_${c.id}`,
          date: c.date,
          badge: m.badge,
          badgeColor: m.color,
          line1: m.label,
          line2: c.note,
          amount: fmt(c.amount),
          amountColor: m.color,
        };
      }),
      ...loans.map(l => {
        const m = LOAN_META[l.type];
        return {
          id: `l_${l.id}`,
          date: l.date,
          badge: m.badge,
          badgeColor: m.color,
          line1: m.label,
          line2: l.note,
          amount: fmt(l.amount),
          amountColor: m.color,
        };
      }),
    ];
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [purchases, sales, cashEntries, loans, itemName]);

  const callParty = () => {
    if (!party.contact) {return;}
    Linking.openURL(`tel:${party.contact}`).catch(() =>
      Alert.alert('Cannot open dialler', 'Unable to initiate the call.'),
    );
  };

  const totalCount =
    purchases.length + sales.length + cashEntries.length + loans.length;

  return (
    <View style={s.screen}>
      <AmbientOrbs />

      {/* ── Header with back button ── */}
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={[s.accentBar, {backgroundColor: COLORS.accent}]} />
        <View style={s.headerText}>
          <Text style={s.headerTitle} numberOfLines={1}>
            {party.name}
          </Text>
          <Text style={s.headerSub}>
            #{party.partyNo}
            {party.contact ? `  ·  ${party.contact}` : ''}
          </Text>
        </View>
        {party.contact ? (
          <TouchableOpacity
            style={[s.callBtn, {backgroundColor: COLORS.success + '18', borderColor: COLORS.success + '40'}]}
            onPress={callParty}
            activeOpacity={0.7}>
            <IconPhone color={COLORS.success} size={16} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* ── Summary strip ── */}
      <SummaryStrip
        cells={[
          {label: 'Purchases', value: fmt(totalPurchases), color: COLORS.danger},
          {label: 'Sales', value: fmt(totalSales), color: COLORS.success},
          {label: netLabel, value: fmt(Math.abs(netBalance)), color: netColor},
        ]}
      />

      {/* ── Balance breakdown ── */}
      <GlassCard accent={COLORS.accent}>
        {party.openingPayable > 0 && (
          <StatRow
            label="Opening Payable"
            value={fmt(party.openingPayable)}
            valueColor={COLORS.danger}
          />
        )}
        {party.openingReceivable > 0 && (
          <StatRow
            label="Opening Receivable"
            value={fmt(party.openingReceivable)}
            valueColor={COLORS.success}
          />
        )}
        <StatRow
          label="Total Purchases (you owe)"
          value={fmt(totalPurchases)}
          valueColor={totalPurchases > 0 ? COLORS.danger : COLORS.textMuted}
        />
        <StatRow
          label="Total Sales (they owe)"
          value={fmt(totalSales)}
          valueColor={totalSales > 0 ? COLORS.success : COLORS.textMuted}
        />
        {cashPaid > 0 && (
          <StatRow
            label="Cash Paid to Party"
            value={`− ${fmt(cashPaid)}`}
            valueColor={COLORS.warning}
          />
        )}
        {cashReceived > 0 && (
          <StatRow
            label="Cash Received from Party"
            value={`− ${fmt(cashReceived)}`}
            valueColor={COLORS.warning}
          />
        )}
        {loansTaken > 0 && (
          <StatRow
            label="Loans Taken"
            value={fmt(loansTaken)}
            valueColor={COLORS.teal}
          />
        )}
        {advancesGiven > 0 && (
          <StatRow
            label="Advances Given"
            value={fmt(advancesGiven)}
            valueColor={COLORS.purple}
          />
        )}
        <View style={s.netRow}>
          <Text style={s.netLabel}>{netLabel}</Text>
          <Text style={[s.netValue, {color: netColor}]}>
            {fmt(Math.abs(netBalance))}
          </Text>
        </View>
      </GlassCard>

      {/* ── Segment tabs ── */}
      <SegmentControl
        options={SEGMENTS}
        selected={tab}
        onSelect={v => setTab(v as DetailTab)}
        accentColor={COLORS.accent}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}>

        {/* ALL */}
        {tab === 'all' && (
          <>
            <SectionTitle text={`All Transactions (${totalCount})`} />
            {allEntries.length === 0 ? (
              <EmptyState message="No transactions with this party yet" />
            ) : (
              allEntries.map(entry => (
                <EntryItem
                  key={entry.id}
                  date={entry.date}
                  line1={entry.line1}
                  line2={entry.line2}
                  amount={entry.amount}
                  amountColor={entry.amountColor}
                  badge={entry.badge}
                  badgeColor={entry.badgeColor}
                />
              ))
            )}
          </>
        )}

        {/* TRADES */}
        {tab === 'trades' && (
          <>
            <SectionTitle text={`Purchases (${purchases.length})`} />
            {purchases.length === 0 ? (
              <EmptyState message="No purchases from this party" />
            ) : (
              [...purchases]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map(p => (
                  <EntryItem
                    key={p.id}
                    date={p.date}
                    line1={itemName(p.itemId)}
                    line2={`${p.qty} × ${fmt(p.rate)}`}
                    amount={fmt(p.finalAmount)}
                    amountColor={COLORS.danger}
                    badge="BUY"
                    badgeColor={COLORS.danger}
                  />
                ))
            )}
            <SectionTitle text={`Sales (${sales.length})`} />
            {sales.length === 0 ? (
              <EmptyState message="No sales to this party" />
            ) : (
              [...sales]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map(sv => (
                  <EntryItem
                    key={sv.id}
                    date={sv.date}
                    line1={itemName(sv.itemId)}
                    line2={`${sv.qty} × ${fmt(sv.rate)}`}
                    amount={fmt(sv.finalAmount)}
                    amountColor={COLORS.success}
                    badge="SELL"
                    badgeColor={COLORS.success}
                  />
                ))
            )}
          </>
        )}

        {/* CASH */}
        {tab === 'cash' && (
          <>
            <SectionTitle text={`Cash Entries (${cashEntries.length})`} />
            {cashEntries.length === 0 ? (
              <EmptyState message="No cash entries with this party" />
            ) : (
              [...cashEntries]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map(c => {
                  const m = CASH_META[c.type];
                  return (
                    <EntryItem
                      key={c.id}
                      date={c.date}
                      line1={m.label}
                      line2={c.note}
                      amount={fmt(c.amount)}
                      amountColor={m.color}
                      badge={m.badge}
                      badgeColor={m.color}
                    />
                  );
                })
            )}
          </>
        )}

        {/* LOANS */}
        {tab === 'loans' && (
          <>
            <SectionTitle text={`Loans & Advances (${loans.length})`} />
            {loans.length === 0 ? (
              <EmptyState message="No loans or advances with this party" />
            ) : (
              [...loans]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map(l => {
                  const m = LOAN_META[l.type];
                  return (
                    <EntryItem
                      key={l.id}
                      date={l.date}
                      line1={m.label}
                      line2={l.note}
                      amount={fmt(l.amount)}
                      amountColor={m.color}
                      badge={m.badge}
                      badgeColor={m.color}
                    />
                  );
                })
            )}
          </>
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingBottom: 60},

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 20,
    color: COLORS.accent,
    fontWeight: '700',
    lineHeight: 22,
    marginTop: -1,
  },
  accentBar: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  headerText: {flex: 1},
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  netRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  netLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  netValue: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  bottomSpacer: {height: 20},
});
