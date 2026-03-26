import React, {useCallback, useEffect, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  Card,
  EmptyState,
  EntryItem,
  Field,
  KpiCard,
  ListSection,
  ModuleHeader,
  SaveButton,
  SectionTitle,
} from './components/Common';
import type {Expense} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, SPACING} from '../theme';

export function ExpensesScreen() {
  const [entries, setEntries] = useState<Expense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async () => setEntries(await erpService.listExpenses()),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!category || !amount) {
      Alert.alert('Missing fields', 'Category and amount are required.');
      return;
    }
    setSaving(true);
    await erpService.addExpense({
      date: new Date().toISOString().slice(0, 10),
      category,
      amount: Number(amount),
      note: note || undefined,
    });
    setCategory('');
    setAmount('');
    setNote('');
    setShowForm(false);
    setSaving(false);
    await load();
  };

  const total = entries.reduce((acc, e) => acc + e.amount, 0);

  return (
    <View style={s.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}>
        <View style={s.stickyHeader}>
          <ModuleHeader
            title="Expenses"
            subtitle={`${entries.length} entries`}
            accent={COLORS.warning}
          />
          <SaveButton
            title={showForm ? '✕  Close Form' : '＋  Add Expense'}
            onPress={() => setShowForm(v => !v)}
            color={showForm ? COLORS.textSecondary : COLORS.warning}
          />
        </View>

        <View style={s.kpiRow}>
          <KpiCard
            label="Total Spent"
            value={`₹${total.toLocaleString('en-IN', {
              maximumFractionDigits: 0,
            })}`}
            sub={`${entries.length} entries`}
            accent={COLORS.warning}
            light={COLORS.warningLight}
          />
          <KpiCard
            label="Avg per Entry"
            value={
              entries.length
                ? `₹${(total / entries.length).toLocaleString('en-IN', {
                    maximumFractionDigits: 0,
                  })}`
                : '₹0'
            }
            accent={COLORS.primary}
            light={COLORS.primaryLight}
          />
        </View>

        {showForm && (
          <Card style={s.formCard}>
            <Text style={s.formTitle}>New Expense Entry</Text>
            <Field
              label="Category"
              value={category}
              onChangeText={setCategory}
              placeholder="e.g. Transport, Office"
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
              title="Save Expense"
              onPress={save}
              color={COLORS.warning}
              loading={saving}
            />
          </Card>
        )}

        <SectionTitle text={`All Entries (${entries.length})`} />
        {entries.length === 0 ? (
          <EmptyState message="No expense entries yet" />
        ) : (
          <ListSection
            data={entries}
            renderItem={({item}) => (
              <EntryItem
                date={item.date}
                line1={item.category}
                line2={item.note}
                amount={`₹${item.amount.toLocaleString('en-IN', {
                  maximumFractionDigits: 0,
                })}`}
                amountColor={COLORS.warning}
                badge="EXP"
                badgeColor={COLORS.warning}
              />
            )}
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
});
