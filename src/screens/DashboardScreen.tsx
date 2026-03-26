import React, {useCallback, useMemo, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {RefreshControl, ScrollView, StyleSheet, Text, View} from 'react-native';
import {AmbientOrbs, GlassCard} from './components/Common';
import type {
  CashEntry,
  Expense,
  Item,
  LoanAdvance,
  Purchase,
  Sale,
} from '../models/entities';
import {calculateSummary} from '../services/calculations/erpCalculations';
import {erpService} from '../services/firestore/erpService';
import {COLORS, RADIUS, SHADOW, SPACING} from '../theme';
import {IconGrid} from './components/Icons';

const fmt = (n: number) =>
  '₹' + Math.abs(n).toLocaleString('en-IN', {maximumFractionDigits: 0});

const today = () => {
  const d = new Date();
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

// ─── Metric card (2-column grid) ─────────────────────────────────────────────

type IndicatorKind = 'positive' | 'negative' | 'neutral';

const MetricCard = ({
  label,
  value,
  indicator = 'neutral',
  note,
}: {
  label: string;
  value: string;
  indicator?: IndicatorKind;
  note?: string;
}) => {
  const dotColor =
    indicator === 'positive'
      ? COLORS.success
      : indicator === 'negative'
      ? COLORS.danger
      : COLORS.glassBorderBright;

  return (
    <View style={mc.card}>
      <View style={mc.topRow}>
        <View style={[mc.dot, {backgroundColor: dotColor}]} />
        <Text style={mc.label} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text style={mc.value}>{value}</Text>
      {note ? <Text style={mc.note}>{note}</Text> : null}
    </View>
  );
};

const mc = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: 'rgba(15, 25, 48, 0.92)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: SPACING.md,
    margin: SPACING.xs,
    minHeight: 96,
    justifyContent: 'space-between',
    ...SHADOW.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    flex: 1,
  },
  value: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  note: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 5,
    fontWeight: '500',
  },
});

// ─── Section header ───────────────────────────────────────────────────────────

const Section = ({title}: {title: string}) => (
  <View style={sh.wrap}>
    <Text style={sh.text}>{title}</Text>
    <View style={sh.rule} />
  </View>
);

const sh = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginTop: 22,
    marginBottom: 6,
    gap: 10,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.divider,
  },
});

// ─── Balance bar ──────────────────────────────────────────────────────────────

const BalanceBar = ({
  leftValue,
  rightValue,
  leftColor,
  rightColor,
}: {
  leftValue: number;
  rightValue: number;
  leftColor: string;
  rightColor: string;
}) => {
  const total = leftValue + rightValue;
  const leftFlex = total > 0 ? leftValue / total : 0.5;
  const rightFlex = total > 0 ? 1 - leftFlex : 0.5;
  return (
    <View style={barS.wrap}>
      <View style={[barS.seg, {flex: leftFlex, backgroundColor: leftColor}]} />
      <View style={[barS.seg, {flex: rightFlex, backgroundColor: rightColor}]} />
    </View>
  );
};

const barS = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
    marginHorizontal: SPACING.md + SPACING.xs,
    marginTop: -2,
    marginBottom: SPACING.xs,
  },
  seg: {},
});

// ─── Dashboard screen ─────────────────────────────────────────────────────────

export function DashboardScreen() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loanAdvances, setLoanAdvances] = useState<LoanAdvance[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [p, s, c, e, l, i] = await Promise.all([
      erpService.listPurchases(),
      erpService.listSales(),
      erpService.listCashEntries(),
      erpService.listExpenses(),
      erpService.listLoanAdvances(),
      erpService.listItems(),
    ]);
    setPurchases(p);
    setSales(s);
    setCashEntries(c);
    setExpenses(e);
    setLoanAdvances(l);
    setItems(i);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const summary = useMemo(
    () =>
      calculateSummary({
        purchases,
        sales,
        cashEntries,
        expenses,
        loanAdvances,
        items,
      }),
    [purchases, sales, cashEntries, expenses, loanAdvances, items],
  );

  const netIsPositive = summary.netPosition >= 0;
  const netColor = netIsPositive ? COLORS.success : COLORS.danger;
  const marketAboveBook = summary.marketStockValue >= summary.currentStockValue;

  return (
    <View style={s.screen}>
      <AmbientOrbs />
      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }>

        {/* ── Header ── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <View style={s.logoWrap}>
              <IconGrid color={COLORS.primary} size={18} />
            </View>
            <View>
              <Text style={s.appName}>Stockmate</Text>
              <Text style={s.appDate}>{today()}</Text>
            </View>
          </View>
          <View
            style={[
              s.netBadge,
              {
                backgroundColor: netColor + '14',
                borderColor: netColor + '35',
              },
            ]}>
            <View style={[s.netBadgeDot, {backgroundColor: netColor}]} />
            <Text style={[s.netBadgeText, {color: netColor}]}>
              {netIsPositive ? '↑' : '↓'} NET
            </Text>
          </View>
        </View>

        {/* ── Hero: Net Position ── */}
        <View style={[s.hero, {borderColor: netColor + '22'}]}>
          <Text style={s.heroEyebrow}>Current Net Position</Text>
          <Text style={[s.heroValue, {color: netColor}]}>
            {netIsPositive ? '+' : '−'}
            {fmt(summary.netPosition)}
          </Text>

          <View style={s.heroDivider} />

          <View style={s.heroFooter}>
            <View style={s.heroCell}>
              <Text style={s.heroCellLabel}>Revenue</Text>
              <Text style={[s.heroCellValue, {color: COLORS.success}]}>
                {fmt(summary.totalSalesValue)}
              </Text>
            </View>
            <View style={s.heroCellSep} />
            <View style={s.heroCell}>
              <Text style={s.heroCellLabel}>Purchases</Text>
              <Text style={s.heroCellValue}>
                {fmt(summary.totalPurchaseValue)}
              </Text>
            </View>
            <View style={s.heroCellSep} />
            <View style={s.heroCell}>
              <Text style={s.heroCellLabel}>Expenses</Text>
              <Text style={s.heroCellValue}>{fmt(summary.totalExpenses)}</Text>
            </View>
          </View>
        </View>

        {/* ── Trade ── */}
        <Section title="Trade" />
        <View style={s.grid}>
          <MetricCard
            label="Payable"
            value={fmt(summary.payable)}
            indicator="negative"
            note="Amount owed"
          />
          <MetricCard
            label="Receivable"
            value={fmt(summary.receivable)}
            indicator="positive"
            note="To collect"
          />
        </View>
        <BalanceBar
          leftValue={summary.payable}
          rightValue={summary.receivable}
          leftColor={COLORS.danger + '55'}
          rightColor={COLORS.success + '55'}
        />

        {/* ── Inventory ── */}
        <Section title="Inventory" />
        <GlassCard>
          <View style={s.inventoryRow}>
            <View style={s.inventoryCell}>
              <Text style={s.inventoryCellLabel}>Stock Qty</Text>
              <Text style={s.inventoryCellValue}>
                {summary.stockQty.toFixed(1)}
              </Text>
              <Text style={s.inventoryCellUnit}>units</Text>
            </View>
            <View style={s.inventorySep} />
            <View style={s.inventoryCell}>
              <Text style={s.inventoryCellLabel}>Book Value</Text>
              <Text style={s.inventoryCellValue}>
                {fmt(summary.currentStockValue)}
              </Text>
            </View>
            <View style={s.inventorySep} />
            <View style={s.inventoryCell}>
              <Text style={s.inventoryCellLabel}>Market Value</Text>
              <Text
                style={[
                  s.inventoryCellValue,
                  {color: marketAboveBook ? COLORS.success : COLORS.danger},
                ]}>
                {fmt(summary.marketStockValue)}
              </Text>
              <Text style={s.inventoryCellUnit}>
                {marketAboveBook ? '↑ above book' : '↓ below book'}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* ── Cash Flow ── */}
        <Section title="Cash Flow" />
        <View style={s.grid}>
          <MetricCard
            label="Cash In"
            value={fmt(summary.netCashIn)}
            indicator="positive"
          />
          <MetricCard
            label="Cash Out"
            value={fmt(summary.netCashOut)}
            indicator="negative"
          />
        </View>
        <BalanceBar
          leftValue={summary.netCashOut}
          rightValue={summary.netCashIn}
          leftColor={COLORS.danger + '55'}
          rightColor={COLORS.success + '55'}
        />

        {/* ── Breakdown ── */}
        <Section title="Breakdown" />
        <GlassCard>
          {(
            [
              {label: 'Total Sales', value: fmt(summary.totalSalesValue), dot: COLORS.success},
              {label: 'Total Purchases', value: fmt(summary.totalPurchaseValue), dot: COLORS.danger},
              {label: 'Total Expenses', value: fmt(summary.totalExpenses), dot: COLORS.warning},
              {label: 'Advances', value: fmt(summary.totalAdvances), dot: COLORS.glassBorderBright},
              {label: 'Loans', value: fmt(summary.totalLoans), dot: COLORS.glassBorderBright},
            ] as {label: string; value: string; dot: string}[]
          ).map(row => (
            <View key={row.label} style={s.bRow}>
              <View style={[s.bDot, {backgroundColor: row.dot}]} />
              <Text style={s.bLabel}>{row.label}</Text>
              <Text style={s.bValue}>{row.value}</Text>
            </View>
          ))}
          <View style={s.bNetRow}>
            <Text style={s.bNetLabel}>Net Position</Text>
            <Text style={[s.bNetValue, {color: netColor}]}>
              {netIsPositive ? '+' : ''}
              {fmt(summary.netPosition)}
            </Text>
          </View>
        </GlassCard>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 100,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg + 4,
    paddingBottom: SPACING.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary + '50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  appDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  netBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  netBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  netBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Hero
  hero: {
    backgroundColor: 'rgba(13, 21, 40, 0.97)',
    borderWidth: 1,
    borderRadius: RADIUS.xl,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    padding: SPACING.md,
    ...SHADOW.md,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  heroValue: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.5,
    marginBottom: SPACING.sm,
  },
  heroDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginBottom: SPACING.sm,
  },
  heroFooter: {
    flexDirection: 'row',
  },
  heroCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  heroCellSep: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
  heroCellLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  heroCellValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.sm,
  },

  // Inventory panel
  inventoryRow: {
    flexDirection: 'row',
  },
  inventoryCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  inventorySep: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
  inventoryCellLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  inventoryCellValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  inventoryCellUnit: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 4,
    fontWeight: '500',
  },

  // Breakdown
  bRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    gap: 10,
  },
  bDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  bLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  bValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  bNetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    marginTop: 4,
  },
  bNetLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  bNetValue: {
    fontSize: 19,
    fontWeight: '800',
  },
});
