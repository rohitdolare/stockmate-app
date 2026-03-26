import React, {useCallback, useEffect, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {
  Card,
  EmptyState,
  EntryItem,
  Field,
  ListSection,
  ModuleHeader,
  SaveButton,
  SectionTitle,
  SelectField,
  SelectorModal,
} from './components/Common';
import type {SelectOption} from './components/Common';
import type {Item, Purchase} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, SPACING} from '../theme';

export function PurchasesScreen() {
  const [entries, setEntries] = useState<Purchase[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [partyId, setPartyId] = useState('');
  const [selectedItem, setSelectedItem] = useState<SelectOption | null>(null);
  const [qty, setQty] = useState('');
  const [rate, setRate] = useState('');
  const [adjustment, setAdjustment] = useState('0');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [fetchedEntries, fetchedItems] = await Promise.all([
      erpService.listPurchases(),
      erpService.listItems(),
    ]);
    setEntries(fetchedEntries);
    setItems(fetchedItems);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const itemOptions: SelectOption[] = items.map(i => ({
    id: i.id!,
    label: i.name,
    sublabel: i.unit,
  }));

  const preview =
    qty && rate
      ? (Number(qty) * Number(rate) + Number(adjustment || 0)).toFixed(2)
      : null;

  const save = async () => {
    if (!partyId || !selectedItem || !qty || !rate) {
      Alert.alert('Missing fields', 'Party, item, qty and rate are required.');
      return;
    }
    setSaving(true);
    await erpService.addPurchase({
      date: new Date().toISOString().slice(0, 10),
      partyId,
      itemId: selectedItem.id,
      qty: Number(qty),
      rate: Number(rate),
      adjustment: Number(adjustment || 0),
    });
    setPartyId('');
    setSelectedItem(null);
    setQty('');
    setRate('');
    setAdjustment('0');
    setShowForm(false);
    setSaving(false);
    await load();
  };

  const resolveItemName = (itemId: string) =>
    items.find(i => i.id === itemId)?.name ?? itemId;

  const resolveItemUnit = (itemId: string) =>
    items.find(i => i.id === itemId)?.unit ?? 'units';

  const total = entries.reduce((acc, p) => acc + p.finalAmount, 0);

  return (
    <View style={s.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}>
        <View style={s.stickyHeader}>
          <ModuleHeader
            title="Purchases"
            subtitle={`${entries.length} entries · ₹${total.toLocaleString(
              'en-IN',
              {maximumFractionDigits: 0},
            )}`}
            accent={COLORS.danger}
          />
          <SaveButton
            title={showForm ? '✕  Close Form' : '＋  Add Purchase'}
            onPress={() => setShowForm(v => !v)}
            color={showForm ? COLORS.textSecondary : COLORS.danger}
          />
        </View>

        {showForm && (
          <Card style={s.formCard}>
            <Text style={s.formTitle}>New Purchase Entry</Text>
            <Field
              label="Party / Supplier"
              value={partyId}
              onChangeText={setPartyId}
              placeholder="e.g. Supplier name or ID"
            />
            <SelectField
              label="Stock Item"
              value={
                selectedItem
                  ? `${selectedItem.label}  ·  ${selectedItem.sublabel}`
                  : undefined
              }
              placeholder="Tap to select item from master…"
              onPress={() => setShowItemPicker(true)}
              accent={COLORS.danger}
            />
            <View style={s.row}>
              <View style={s.half}>
                <Field
                  label="Qty"
                  value={qty}
                  onChangeText={setQty}
                  keyboardType="numeric"
                />
              </View>
              <View style={s.half}>
                <Field
                  label="Rate (₹)"
                  value={rate}
                  onChangeText={setRate}
                  keyboardType="numeric"
                />
              </View>
            </View>
            <Field
              label="Adjustment Diff (±)"
              value={adjustment}
              onChangeText={setAdjustment}
              keyboardType="numeric"
            />
            {preview && (
              <View style={s.preview}>
                <Text style={s.previewLabel}>Final Amount</Text>
                <Text style={s.previewValue}>₹{preview}</Text>
              </View>
            )}
            <SaveButton
              title="Save Purchase"
              onPress={save}
              color={COLORS.danger}
              loading={saving}
            />
          </Card>
        )}

        <SectionTitle text={`All Entries (${entries.length})`} />
        {entries.length === 0 ? (
          <EmptyState message="No purchase entries yet" />
        ) : (
          <ListSection
            data={entries}
            renderItem={({item}) => (
              <EntryItem
                date={item.date}
                line1={`${item.partyId}  ·  ${resolveItemName(item.itemId)}`}
                line2={`${item.qty} ${resolveItemUnit(item.itemId)} × ₹${
                  item.rate
                }`}
                amount={`₹${item.finalAmount.toLocaleString('en-IN', {
                  maximumFractionDigits: 0,
                })}`}
                amountColor={COLORS.danger}
                badge="BUY"
                badgeColor={COLORS.danger}
              />
            )}
          />
        )}
      </ScrollView>

      <SelectorModal
        visible={showItemPicker}
        title="Select Stock Item"
        options={itemOptions}
        onSelect={setSelectedItem}
        onClose={() => setShowItemPicker(false)}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  stickyHeader: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
  },
  formCard: {marginTop: SPACING.sm},
  formTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: SPACING.sm,
  },
  row: {flexDirection: 'row', gap: 8},
  half: {flex: 1},
  preview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.dangerLight,
    borderRadius: 10,
    padding: 12,
    marginBottom: SPACING.xs,
  },
  previewLabel: {fontSize: 13, color: COLORS.danger, fontWeight: '600'},
  previewValue: {fontSize: 16, fontWeight: '800', color: COLORS.danger},
});
