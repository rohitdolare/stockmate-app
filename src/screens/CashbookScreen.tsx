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
import type {CashEntry, CashEntryType} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, SPACING} from '../theme';

const TYPE_META: Record<
  CashEntryType,
  {label: string; color: string; badge: string}
> = {
  paid: {label: 'Paid Out', color: COLORS.danger, badge: 'PAID'},
  received: {label: 'Received', color: COLORS.success, badge: 'RCVD'},
  outP: {label: 'Extra Out', color: COLORS.warning, badge: 'OUT'},
  outR: {label: 'Extra In', color: COLORS.teal, badge: 'IN'},
};

const ALL_TYPES: CashEntryType[] = ['paid', 'received', 'outP', 'outR'];

export function CashbookScreen() {
  const [entries, setEntries] = useState<CashEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [partyId, setPartyId] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState<CashEntryType>('paid');
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async () => setEntries(await erpService.listCashEntries()),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!amount) {
      Alert.alert('Missing amount', 'Please enter an amount.');
      return;
    }
    setSaving(true);
    await erpService.addCashEntry({
      type,
      date: new Date().toISOString().slice(0, 10),
      amount: Number(amount),
      partyId: partyId || undefined,
      note: note || undefined,
    });
    setAmount('');
    setNote('');
    setShowForm(false);
    setSaving(false);
    await load();
  };

  const totals = entries.reduce((acc, e) => {
    acc[e.type] = (acc[e.type] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const meta = TYPE_META[type];

  return (
    <View style={s.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}>
        <View style={s.stickyHeader}>
          <ModuleHeader
            title="Cashbook"
            subtitle={`${entries.length} entries`}
            accent={COLORS.accent}
          />
          <SaveButton
            title={showForm ? '✕  Close Form' : '＋  Add Entry'}
            onPress={() => setShowForm(v => !v)}
            color={showForm ? COLORS.textSecondary : COLORS.accent}
          />
        </View>

        {/* KPI row */}
        <View style={s.kpiRow}>
          <KpiCard
            label="Paid"
            value={`₹${(totals.paid ?? 0).toLocaleString('en-IN', {
              maximumFractionDigits: 0,
            })}`}
            accent={COLORS.danger}
            light={COLORS.dangerLight}
          />
          <KpiCard
            label="Received"
            value={`₹${(totals.received ?? 0).toLocaleString('en-IN', {
              maximumFractionDigits: 0,
            })}`}
            accent={COLORS.success}
            light={COLORS.successLight}
          />
        </View>

        {showForm && (
          <Card style={s.formCard}>
            <Text style={s.formTitle}>New Cash Entry</Text>
            <Text style={s.typeLabel}>Entry Type</Text>
            <View style={s.chips}>
              {ALL_TYPES.map(t => (
                <ChipToggle
                  key={t}
                  label={TYPE_META[t].label}
                  active={type === t}
                  onPress={() => setType(t)}
                  color={TYPE_META[t].color}
                />
              ))}
            </View>
            <Field
              label="Amount (₹)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            <Field
              label="Party ID (optional)"
              value={partyId}
              onChangeText={setPartyId}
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
          <EmptyState message="No cash entries yet" />
        ) : (
          <ListSection
            data={entries}
            renderItem={({item}) => {
              const m = TYPE_META[item.type];
              return (
                <EntryItem
                  date={item.date}
                  line1={item.partyId ? `Party: ${item.partyId}` : m.label}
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
