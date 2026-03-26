import React, {useCallback, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {
  AmbientOrbs,
  ChipToggle,
  EmptyState,
  EntryItem,
  FAB,
  Field,
  FormModal,
  GlassCard,
  PrimaryButton,
  ScreenHeader,
  SegmentControl,
  SelectField,
  SelectorModal,
  SectionTitle,
} from './components/Common';
import type {SelectOption} from './components/Common';
import type {Item, Party, Purchase, Sale} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, SPACING} from '../theme';
import {IconArrowDown, IconArrowUp} from './components/Icons';

const fmt = (n: number) =>
  '₹' + n.toLocaleString('en-IN', {maximumFractionDigits: 0});

type TradeTab = 'buy' | 'sell';

const SEGMENTS = [
  {key: 'buy', label: '⬇  Buy'},
  {key: 'sell', label: '⬆  Sell'},
];

type Nav = BottomTabNavigationProp<{Inventory: undefined; Trade: undefined}>;

export function TradeScreen() {
  const navigation = useNavigation<Nav>();
  const [tab, setTab] = useState<TradeTab>('buy');
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [showPartyPicker, setShowPartyPicker] = useState(false);

  // form state
  const [selectedParty, setSelectedParty] = useState<SelectOption | null>(null);
  const [selectedItem, setSelectedItem] = useState<SelectOption | null>(null);
  const [qty, setQty] = useState('');
  const [rate, setRate] = useState('');
  const [adjustment, setAdjustment] = useState('0');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [p, s, i, pt] = await Promise.all([
      erpService.listPurchases(),
      erpService.listSales(),
      erpService.listItems(),
      erpService.listParties(),
    ]);
    setPurchases(p);
    setSales(s);
    setItems(i);
    setParties([...pt].sort((a, b) => a.partyNo - b.partyNo));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const itemOptions: SelectOption[] = items.map(i => ({
    id: i.id!,
    label: i.name,
    sublabel: i.unit,
  }));

  const partyOptions: SelectOption[] = parties.map(p => ({
    id: p.id!,
    label: p.name,
    sublabel: p.contact ? `#${p.partyNo}  ·  ${p.contact}` : `#${p.partyNo}`,
  }));

  const preview =
    qty && rate
      ? (Number(qty) * Number(rate) + Number(adjustment || 0)).toFixed(2)
      : null;

  const resetForm = () => {
    setSelectedParty(null);
    setSelectedItem(null);
    setQty('');
    setRate('');
    setAdjustment('0');
  };

  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const save = async () => {
    if (!selectedParty || !selectedItem || !qty || !rate) {
      Alert.alert(
        'Missing fields',
        'Party, item, qty and rate are required.',
      );
      return;
    }
    setSaving(true);
    if (tab === 'buy') {
      await erpService.addPurchase({
        date: new Date().toISOString().slice(0, 10),
        partyId: selectedParty.id,
        itemId: selectedItem.id,
        qty: Number(qty),
        rate: Number(rate),
        adjustment: Number(adjustment || 0),
      });
    } else {
      await erpService.addSale({
        date: new Date().toISOString().slice(0, 10),
        partyId: selectedParty.id,
        itemId: selectedItem.id,
        qty: Number(qty),
        rate: Number(rate),
        adjustment: Number(adjustment || 0),
      });
    }
    setSaving(false);
    setShowModal(false);
    await load();
  };

  const resolveItemName = (itemId: string) =>
    items.find(i => i.id === itemId)?.name ?? itemId;

  const resolveItemUnit = (itemId: string) =>
    items.find(i => i.id === itemId)?.unit ?? 'units';

  const resolvePartyName = (pid: string) =>
    parties.find(p => p.id === pid)?.name ?? pid;

  const isBuy = tab === 'buy';
  const accent = isBuy ? COLORS.danger : COLORS.success;
  const entries = isBuy ? purchases : sales;
  const total = entries.reduce((acc, e) => acc + e.finalAmount, 0);

  const buyTotal = purchases.reduce((a, p) => a + p.finalAmount, 0);
  const sellTotal = sales.reduce((a, s) => a + s.finalAmount, 0);

  return (
    <View style={s.screen}>
      <AmbientOrbs />

      <ScreenHeader
        title="Trade"
        subtitle="Manage purchases & sales"
        accent={accent}
        right={
          <View style={s.headerStats}>
            <View style={s.headerStat}>
              <IconArrowDown color={COLORS.danger} size={12} />
              <Text style={[s.headerStatVal, {color: COLORS.danger}]}>
                {fmt(buyTotal)}
              </Text>
            </View>
            <View style={s.headerStat}>
              <IconArrowUp color={COLORS.success} size={12} />
              <Text style={[s.headerStatVal, {color: COLORS.success}]}>
                {fmt(sellTotal)}
              </Text>
            </View>
          </View>
        }
      />

      <SegmentControl
        options={SEGMENTS}
        selected={tab}
        onSelect={v => setTab(v as TradeTab)}
        accentColor={accent}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}>

        {/* Summary strip */}
        <GlassCard style={s.summaryCard} accent={accent}>
          <View style={s.summaryRow}>
            <View style={s.summaryItem}>
              <Text style={s.summaryLabel}>
                {isBuy ? 'Total Bought' : 'Total Sold'}
              </Text>
              <Text style={[s.summaryValue, {color: accent}]}>
                {fmt(total)}
              </Text>
            </View>
            <View style={s.summaryDivider} />
            <View style={s.summaryItem}>
              <Text style={s.summaryLabel}>Entries</Text>
              <Text style={[s.summaryValue, {color: COLORS.textSecondary}]}>
                {entries.length}
              </Text>
            </View>
            <View style={s.summaryDivider} />
            <View style={s.summaryItem}>
              <Text style={s.summaryLabel}>
                {isBuy ? 'Trade Balance' : 'Profit Indicator'}
              </Text>
              <Text
                style={[
                  s.summaryValue,
                  {
                    color:
                      sellTotal >= buyTotal ? COLORS.success : COLORS.danger,
                  },
                ]}>
                {sellTotal >= buyTotal ? '+' : '−'}
                {fmt(Math.abs(sellTotal - buyTotal))}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* Entry list */}
        <SectionTitle text={`${isBuy ? 'Purchase' : 'Sale'} Entries (${entries.length})`} />

        {entries.length === 0 ? (
          <EmptyState
            message={
              isBuy ? 'No purchase entries yet' : 'No sale entries yet'
            }
          />
        ) : (
          entries.map(item => (
            <EntryItem
              key={item.id}
              date={item.date}
              line1={`${resolvePartyName(item.partyId)}  ·  ${resolveItemName(item.itemId)}`}
              line2={`${item.qty} ${resolveItemUnit(item.itemId)} × ₹${item.rate}`}
              amount={fmt(item.finalAmount)}
              amountColor={accent}
              badge={isBuy ? 'BUY' : 'SELL'}
              badgeColor={accent}
            />
          ))
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>

      {/* Floating action button */}
      <FAB onPress={openModal} color={accent} />

      {/* Entry form modal */}
      <FormModal
        visible={showModal}
        title={isBuy ? 'New Purchase' : 'New Sale'}
        onClose={() => setShowModal(false)}
        accent={accent}>

        <View style={s.tabsInModal}>
          <ChipToggle
            label="Purchase"
            active={tab === 'buy'}
            onPress={() => setTab('buy')}
            color={COLORS.danger}
          />
          <ChipToggle
            label="Sale"
            active={tab === 'sell'}
            onPress={() => setTab('sell')}
            color={COLORS.success}
          />
        </View>

        <SelectField
          label={isBuy ? 'Supplier / Party' : 'Customer / Party'}
          value={
            selectedParty
              ? `${selectedParty.label}  ·  ${selectedParty.sublabel}`
              : undefined
          }
          placeholder="Tap to select party…"
          onPress={() => setShowPartyPicker(true)}
          accent={accent}
        />
        <SelectField
          label="Stock Item"
          value={
            selectedItem
              ? `${selectedItem.label}  ·  ${selectedItem.sublabel}`
              : undefined
          }
          placeholder="Tap to select item…"
          onPress={() => setShowItemPicker(true)}
          accent={accent}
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
          <View style={[s.previewBox, {backgroundColor: accent + '12', borderColor: accent + '30'}]}>
            <Text style={[s.previewLabel, {color: accent}]}>Final Amount</Text>
            <Text style={[s.previewValue, {color: accent}]}>₹{preview}</Text>
          </View>
        )}

        <PrimaryButton
          title={isBuy ? 'Save Purchase' : 'Save Sale'}
          onPress={save}
          color={accent}
          loading={saving}
        />
      </FormModal>

      {/* Item picker */}
      <SelectorModal
        visible={showItemPicker}
        title="Select Stock Item"
        options={itemOptions}
        onSelect={setSelectedItem}
        onClose={() => setShowItemPicker(false)}
        emptyMessage="No stock items yet. Add your first item in Inventory."
        emptyActionLabel="Go to Inventory →"
        onEmptyAction={() => {
          setShowModal(false);
          navigation.navigate('Inventory');
        }}
      />

      {/* Party picker */}
      <SelectorModal
        visible={showPartyPicker}
        title="Select Party"
        options={partyOptions}
        onSelect={setSelectedParty}
        onClose={() => setShowPartyPicker(false)}
        emptyMessage="No parties found. Add parties in the Parties tab first."
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingBottom: 100},
  headerStats: {
    gap: 4,
  },
  headerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerStatVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  summaryCard: {
    marginTop: SPACING.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.divider,
  },
  summaryLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  bottomSpacer: {height: 20},
  tabsInModal: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  row: {flexDirection: 'row', gap: 8},
  half: {flex: 1},
  previewBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  previewLabel: {fontSize: 13, fontWeight: '600'},
  previewValue: {fontSize: 17, fontWeight: '800'},
});
