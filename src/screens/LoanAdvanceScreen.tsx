import React, {useCallback, useEffect, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  Card,
  ChipToggle,
  EmptyState,
  EntryItem,
  Field,
  KpiCard,
  ListSection,
  ModuleHeader,
  SaveButton,
  SectionTitle,
} from './components/Common';
import type {LoanAdvance, LoanAdvanceType} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, SPACING} from '../theme';

const TYPES: LoanAdvanceType[] = ['loan', 'advance'];
const META: Record<
  LoanAdvanceType,
  {label: string; color: string; badge: string}
> = {
  loan: {label: 'Loan (Taken)', color: COLORS.teal, badge: 'LOAN'},
  advance: {label: 'Advance (Given)', color: COLORS.purple, badge: 'ADV'},
};

export function LoanAdvanceScreen() {
  const [entries, setEntries] = useState<LoanAdvance[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [partyId, setPartyId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState<LoanAdvanceType>('loan');
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async () => setEntries(await erpService.listLoanAdvances()),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!partyId || !amount) {
      Alert.alert('Missing fields', 'Party and amount are required.');
      return;
    }
    setSaving(true);
    await erpService.addLoanAdvance({
      date: new Date().toISOString().slice(0, 10),
      partyId,
      amount: Number(amount),
      type,
      note: note || undefined,
    });
    setAmount('');
    setNote('');
    setShowForm(false);
    setSaving(false);
    await load();
  };

  const totalLoans = entries
    .filter(e => e.type === 'loan')
    .reduce((acc, e) => acc + e.amount, 0);
  const totalAdvances = entries
    .filter(e => e.type === 'advance')
    .reduce((acc, e) => acc + e.amount, 0);

  const meta = META[type];

  return (
    <View style={s.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}>
        <View style={s.stickyHeader}>
          <ModuleHeader
            title="Loans & Advances"
            subtitle={`${entries.length} entries`}
            accent={COLORS.purple}
          />
          <SaveButton
            title={showForm ? '✕  Close Form' : '＋  Add Entry'}
            onPress={() => setShowForm(v => !v)}
            color={showForm ? COLORS.textSecondary : COLORS.purple}
          />
        </View>

        <View style={s.kpiRow}>
          <KpiCard
            label="Loans Taken"
            value={`₹${totalLoans.toLocaleString('en-IN', {
              maximumFractionDigits: 0,
            })}`}
            accent={COLORS.teal}
            light={COLORS.tealLight}
          />
          <KpiCard
            label="Advances Given"
            value={`₹${totalAdvances.toLocaleString('en-IN', {
              maximumFractionDigits: 0,
            })}`}
            accent={COLORS.purple}
            light={COLORS.purpleLight}
          />
        </View>

        {showForm && (
          <Card style={s.formCard}>
            <Text style={s.formTitle}>New Loan / Advance Entry</Text>
            <Text style={s.typeLabel}>Type</Text>
            <View style={s.chips}>
              {TYPES.map(t => (
                <ChipToggle
                  key={t}
                  label={META[t].label}
                  active={type === t}
                  onPress={() => setType(t)}
                  color={META[t].color}
                />
              ))}
            </View>
            <Field
              label="Party ID"
              value={partyId}
              onChangeText={setPartyId}
              placeholder="e.g. party-01"
            />
            <Field
              label="Amount (₹)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            <Field
              label="Note (optional)"
              value={note}
              onChangeText={setNote}
            />
            <SaveButton
              title="Save Entry"
              onPress={save}
              color={meta.color}
              loading={saving}
            />
          </Card>
        )}

        <SectionTitle text={`All Entries (${entries.length})`} />
        {entries.length === 0 ? (
          <EmptyState message="No loans or advance entries yet" />
        ) : (
          <ListSection
            data={entries}
            renderItem={({item}) => {
              const m = META[item.type];
              return (
                <EntryItem
                  date={item.date}
                  line1={`Party: ${item.partyId}`}
                  line2={item.note}
                  amount={`₹${item.amount.toLocaleString('en-IN', {
                    maximumFractionDigits: 0,
                  })}`}
                  amountColor={m.color}
                  badge={m.badge}
                  badgeColor={m.color}
                />
              );
            }}
          />
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  stickyHeader: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
  },
  kpiRow: {flexDirection: 'row', paddingHorizontal: SPACING.sm},
  formCard: {marginTop: SPACING.sm},
  formTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: SPACING.sm,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.sm,
    gap: 6,
  },
});
