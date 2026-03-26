import React, {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  AmbientOrbs,
  ChipToggle,
  EmptyState,
  EntryItem,
  FAB,
  Field,
  FormModal,
  GlassCard,
  KpiCard,
  PrimaryButton,
  ScreenHeader,
  SegmentControl,
  SectionTitle,
  SelectField,
  SelectorModal,
} from './components/Common';
import type {SelectOption} from './components/Common';
import type {
  CashEntry,
  CashEntryType,
  Expense,
  LoanAdvance,
  LoanAdvanceType,
  Party,
} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, SPACING} from '../theme';
import {IconCash, IconReceipt, IconHandshake} from './components/Icons';

const fmt = (n: number) =>
  '₹' + n.toLocaleString('en-IN', {maximumFractionDigits: 0});

type FinanceTab = 'cash' | 'expenses' | 'loans';

const SEGMENTS = [
  {key: 'cash', label: '₹ Cash'},
  {key: 'expenses', label: '⊟ Expenses'},
  {key: 'loans', label: '⇄ Loans'},
];

const CASH_TYPES: CashEntryType[] = ['paid', 'received', 'outP', 'outR'];
const CASH_META: Record<CashEntryType, {label: string; color: string; badge: string}> = {
  paid: {label: 'Paid Out', color: COLORS.danger, badge: 'PAID'},
  received: {label: 'Received', color: COLORS.success, badge: 'RCVD'},
  outP: {label: 'Extra Out', color: COLORS.warning, badge: 'OUT'},
  outR: {label: 'Extra In', color: COLORS.teal, badge: 'IN'},
};

const LOAN_TYPES: LoanAdvanceType[] = ['loan', 'advance'];
const LOAN_META: Record<LoanAdvanceType, {label: string; color: string; badge: string}> = {
  loan: {label: 'Loan Taken', color: COLORS.teal, badge: 'LOAN'},
  advance: {label: 'Advance Given', color: COLORS.purple, badge: 'ADV'},
};

export function FinanceScreen() {
  const [tab, setTab] = useState<FinanceTab>('cash');

  // Cash state
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([]);
  const [cashAmount, setCashAmount] = useState('');
  const [selectedCashParty, setSelectedCashParty] = useState<SelectOption | null>(null);
  const [cashNote, setCashNote] = useState('');
  const [cashType, setCashType] = useState<CashEntryType>('paid');

  // Expense state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [expCategory, setExpCategory] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');

  // Loan state
  const [loans, setLoans] = useState<LoanAdvance[]>([]);
  const [selectedLoanParty, setSelectedLoanParty] = useState<SelectOption | null>(null);
  const [loanAmount, setLoanAmount] = useState('');
  const [loanNote, setLoanNote] = useState('');
  const [loanType, setLoanType] = useState<LoanAdvanceType>('loan');

  // Parties
  const [parties, setParties] = useState<Party[]>([]);
  const [showPartyPickerFor, setShowPartyPickerFor] = useState<'cash' | 'loan' | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [c, e, l, pt] = await Promise.all([
      erpService.listCashEntries(),
      erpService.listExpenses(),
      erpService.listLoanAdvances(),
      erpService.listParties(),
    ]);
    setCashEntries(c);
    setExpenses(e);
    setLoans(l);
    setParties([...pt].sort((a, b) => a.partyNo - b.partyNo));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openModal = () => {
    // reset active tab form
    if (tab === 'cash') {
      setCashAmount('');
      setSelectedCashParty(null);
      setCashNote('');
      setCashType('paid');
    } else if (tab === 'expenses') {
      setExpCategory('');
      setExpAmount('');
      setExpNote('');
    } else {
      setSelectedLoanParty(null);
      setLoanAmount('');
      setLoanNote('');
      setLoanType('loan');
    }
    setShowModal(true);
  };

  const saveCash = async () => {
    if (!cashAmount) {
      Alert.alert('Missing amount', 'Please enter an amount.');
      return;
    }
    setSaving(true);
    await erpService.addCashEntry({
      type: cashType,
      date: new Date().toISOString().slice(0, 10),
      amount: Number(cashAmount),
      ...(selectedCashParty?.id ? {partyId: selectedCashParty.id} : {}),
      ...(cashNote ? {note: cashNote} : {}),
    });
    setSaving(false);
    setShowModal(false);
    await load();
  };

  const saveExpense = async () => {
    if (!expCategory || !expAmount) {
      Alert.alert('Missing fields', 'Category and amount are required.');
      return;
    }
    setSaving(true);
    await erpService.addExpense({
      date: new Date().toISOString().slice(0, 10),
      category: expCategory,
      amount: Number(expAmount),
      ...(expNote ? {note: expNote} : {}),
    });
    setSaving(false);
    setShowModal(false);
    await load();
  };

  const saveLoan = async () => {
    if (!selectedLoanParty || !loanAmount) {
      Alert.alert('Missing fields', 'Party and amount are required.');
      return;
    }
    setSaving(true);
    await erpService.addLoanAdvance({
      date: new Date().toISOString().slice(0, 10),
      partyId: selectedLoanParty.id,
      amount: Number(loanAmount),
      type: loanType,
      ...(loanNote ? {note: loanNote} : {}),
    });
    setSaving(false);
    setShowModal(false);
    await load();
  };

  const handleSave = () => {
    if (tab === 'cash') {saveCash();}
    else if (tab === 'expenses') {saveExpense();}
    else {saveLoan();}
  };

  const partyOptions: SelectOption[] = parties.map(p => ({
    id: p.id!,
    label: p.name,
    sublabel: p.contact ? `#${p.partyNo}  ·  ${p.contact}` : `#${p.partyNo}`,
  }));

  const resolvePartyName = (pid: string) =>
    parties.find(p => p.id === pid)?.name ?? pid;

  // Derived values
  const cashTotals = cashEntries.reduce((acc, e) => {
    acc[e.type] = (acc[e.type] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const expTotal = expenses.reduce((a, e) => a + e.amount, 0);
  const loanTotal = loans.filter(l => l.type === 'loan').reduce((a, l) => a + l.amount, 0);
  const advTotal = loans.filter(l => l.type === 'advance').reduce((a, l) => a + l.amount, 0);

  // Accent color per tab
  const tabAccent =
    tab === 'cash' ? COLORS.accent
    : tab === 'expenses' ? COLORS.warning
    : COLORS.purple;

  // Modal title
  const modalTitle =
    tab === 'cash' ? 'New Cash Entry'
    : tab === 'expenses' ? 'New Expense'
    : 'New Loan / Advance';

  return (
    <View style={s.screen}>
      <AmbientOrbs />

      <ScreenHeader
        title="Finance"
        subtitle="Cash · Expenses · Loans"
        accent={tabAccent}
        right={
          <View style={s.headerIcons}>
            <IconCash color={COLORS.accent + '80'} size={14} />
            <IconReceipt color={COLORS.warning + '80'} size={14} />
            <IconHandshake color={COLORS.purple + '80'} size={14} />
          </View>
        }
      />

      <SegmentControl
        options={SEGMENTS}
        selected={tab}
        onSelect={v => setTab(v as FinanceTab)}
        accentColor={tabAccent}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}>

        {/* ── CASH TAB ── */}
        {tab === 'cash' && (
          <>
            <View style={s.kpiRow}>
              <KpiCard
                label="Paid Out"
                value={fmt(cashTotals.paid ?? 0)}
                accent={COLORS.danger}
                light={COLORS.dangerLight}
              />
              <KpiCard
                label="Received"
                value={fmt(cashTotals.received ?? 0)}
                accent={COLORS.success}
                light={COLORS.successLight}
              />
            </View>
            <View style={s.kpiRow}>
              <KpiCard
                label="Extra Out"
                value={fmt(cashTotals.outP ?? 0)}
                accent={COLORS.warning}
                light={COLORS.warningLight}
              />
              <KpiCard
                label="Extra In"
                value={fmt(cashTotals.outR ?? 0)}
                accent={COLORS.teal}
                light={COLORS.tealLight}
              />
            </View>
            <SectionTitle text={`Cash Entries (${cashEntries.length})`} />
            {cashEntries.length === 0 ? (
              <EmptyState message="No cash entries yet" />
            ) : (
              cashEntries.map(entry => {
                const m = CASH_META[entry.type];
                return (
                  <EntryItem
                    key={entry.id}
                    date={entry.date}
                    line1={entry.partyId ? resolvePartyName(entry.partyId) : m.label}
                    line2={entry.note}
                    amount={fmt(entry.amount)}
                    amountColor={m.color}
                    badge={m.badge}
                    badgeColor={m.color}
                  />
                );
              })
            )}
          </>
        )}

        {/* ── EXPENSES TAB ── */}
        {tab === 'expenses' && (
          <>
            <View style={s.kpiRow}>
              <KpiCard
                label="Total Spent"
                value={fmt(expTotal)}
                sub={`${expenses.length} entries`}
                accent={COLORS.warning}
                light={COLORS.warningLight}
              />
              <KpiCard
                label="Avg per Entry"
                value={expenses.length ? fmt(expTotal / expenses.length) : '₹0'}
                accent={COLORS.primary}
                light={COLORS.primaryLight}
              />
            </View>
            <SectionTitle text={`Expenses (${expenses.length})`} />
            {expenses.length === 0 ? (
              <EmptyState message="No expense entries yet" />
            ) : (
              expenses.map(entry => (
                <EntryItem
                  key={entry.id}
                  date={entry.date}
                  line1={entry.category}
                  line2={entry.note}
                  amount={fmt(entry.amount)}
                  amountColor={COLORS.warning}
                  badge="EXP"
                  badgeColor={COLORS.warning}
                />
              ))
            )}
          </>
        )}

        {/* ── LOANS TAB ── */}
        {tab === 'loans' && (
          <>
            <View style={s.kpiRow}>
              <KpiCard
                label="Loans Taken"
                value={fmt(loanTotal)}
                accent={COLORS.teal}
                light={COLORS.tealLight}
              />
              <KpiCard
                label="Advances Given"
                value={fmt(advTotal)}
                accent={COLORS.purple}
                light={COLORS.purpleLight}
              />
            </View>
            <SectionTitle text={`Loans & Advances (${loans.length})`} />
            {loans.length === 0 ? (
              <EmptyState message="No loan or advance entries yet" />
            ) : (
              loans.map(entry => {
                const m = LOAN_META[entry.type];
                return (
                  <EntryItem
                    key={entry.id}
                    date={entry.date}
                    line1={resolvePartyName(entry.partyId)}
                    line2={entry.note}
                    amount={fmt(entry.amount)}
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

      <FAB onPress={openModal} color={tabAccent} />

      {/* ── Form modal ── */}
      <FormModal
        visible={showModal}
        title={modalTitle}
        onClose={() => setShowModal(false)}
        accent={tabAccent}>

        {/* CASH FORM */}
        {tab === 'cash' && (
          <>
            <Text style={s.formSectionLabel}>Entry Type</Text>
            <View style={s.chips}>
              {CASH_TYPES.map(t => (
                <ChipToggle
                  key={t}
                  label={CASH_META[t].label}
                  active={cashType === t}
                  onPress={() => setCashType(t)}
                  color={CASH_META[t].color}
                />
              ))}
            </View>
            <Field
              label="Amount (₹)"
              value={cashAmount}
              onChangeText={setCashAmount}
              keyboardType="numeric"
            />
            <SelectField
              label="Party (optional)"
              value={
                selectedCashParty
                  ? `${selectedCashParty.label}  ·  ${selectedCashParty.sublabel}`
                  : undefined
              }
              placeholder="Tap to select party…"
              onPress={() => setShowPartyPickerFor('cash')}
              accent={COLORS.accent}
            />
            <Field
              label="Note (optional)"
              value={cashNote}
              onChangeText={setCashNote}
            />
          </>
        )}

        {/* EXPENSE FORM */}
        {tab === 'expenses' && (
          <>
            <Field
              label="Category"
              value={expCategory}
              onChangeText={setExpCategory}
              placeholder="e.g. Transport, Office"
            />
            <Field
              label="Amount (₹)"
              value={expAmount}
              onChangeText={setExpAmount}
              keyboardType="numeric"
            />
            <Field
              label="Note (optional)"
              value={expNote}
              onChangeText={setExpNote}
            />
          </>
        )}

        {/* LOAN FORM */}
        {tab === 'loans' && (
          <>
            <Text style={s.formSectionLabel}>Type</Text>
            <View style={s.chips}>
              {LOAN_TYPES.map(t => (
                <ChipToggle
                  key={t}
                  label={LOAN_META[t].label}
                  active={loanType === t}
                  onPress={() => setLoanType(t)}
                  color={LOAN_META[t].color}
                />
              ))}
            </View>
            <SelectField
              label="Party"
              value={
                selectedLoanParty
                  ? `${selectedLoanParty.label}  ·  ${selectedLoanParty.sublabel}`
                  : undefined
              }
              placeholder="Tap to select party…"
              onPress={() => setShowPartyPickerFor('loan')}
              accent={COLORS.purple}
            />
            <Field
              label="Amount (₹)"
              value={loanAmount}
              onChangeText={setLoanAmount}
              keyboardType="numeric"
            />
            <Field
              label="Note (optional)"
              value={loanNote}
              onChangeText={setLoanNote}
            />
          </>
        )}

        <GlassCard style={s.formHint}>
          <Text style={[s.formHintText, {color: tabAccent}]}>
            {tab === 'cash'
              ? '₹ Adding a cash flow entry for your books'
              : tab === 'expenses'
              ? '⊟ Recording a business expense'
              : '⇄ Recording a loan taken or advance given'}
          </Text>
        </GlassCard>

        <PrimaryButton
          title={
            tab === 'cash'
              ? 'Save Cash Entry'
              : tab === 'expenses'
              ? 'Save Expense'
              : 'Save Loan / Advance'
          }
          onPress={handleSave}
          color={tabAccent}
          loading={saving}
        />
      </FormModal>

      <SelectorModal
        visible={showPartyPickerFor !== null}
        title="Select Party"
        options={partyOptions}
        onSelect={opt => {
          if (showPartyPickerFor === 'cash') {setSelectedCashParty(opt);}
          else if (showPartyPickerFor === 'loan') {setSelectedLoanParty(opt);}
        }}
        onClose={() => setShowPartyPickerFor(null)}
        emptyMessage="No parties found. Add parties in the Parties tab first."
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingBottom: 100},
  headerIcons: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.sm,
  },
  bottomSpacer: {height: 20},
  formSectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SPACING.md,
  },
  formHint: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
    marginHorizontal: 0,
  },
  formHintText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
