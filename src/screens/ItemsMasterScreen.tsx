import React, {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AmbientOrbs,
  EmptyState,
  FAB,
  Field,
  FormModal,
  GlassCard,
  PrimaryButton,
  ScreenHeader,
  SectionTitle,
  SummaryStrip,
} from './components/Common';
import type {Item, Purchase, Sale} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, RADIUS, SHADOW, SPACING} from '../theme';
import {IconEdit, IconCheck, IconX, IconTrendUp, IconPackage} from './components/Icons';

const fmt = (n: number) =>
  '₹' + n.toLocaleString('en-IN', {maximumFractionDigits: 0});

type ItemWithStock = Item & {
  purchasedQty: number;
  soldQty: number;
  currentStock: number;
  currentStockValue: number;
  currentMarketValue: number;
};

function enrichItems(
  items: Item[],
  purchases: Purchase[],
  sales: Sale[],
): ItemWithStock[] {
  return items.map(item => {
    const purchasedQty = purchases
      .filter(p => p.itemId === item.id)
      .reduce((acc, p) => acc + p.qty, 0);
    const soldQty = sales
      .filter(s => s.itemId === item.id)
      .reduce((acc, s) => acc + s.qty, 0);
    const currentStock = item.openingQty + purchasedQty - soldQty;
    const avgRate =
      purchasedQty + item.openingQty > 0
        ? (item.openingQty * item.openingRate +
            purchases
              .filter(p => p.itemId === item.id)
              .reduce((acc, p) => acc + p.qty * p.rate, 0)) /
          (item.openingQty + purchasedQty)
        : item.openingRate;
    return {
      ...item,
      purchasedQty,
      soldQty,
      currentStock,
      currentStockValue: currentStock * avgRate,
      currentMarketValue: currentStock * item.marketRate,
    };
  });
}

export function ItemsMasterScreen() {
  const [items, setItems] = useState<ItemWithStock[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Add form
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [openingQty, setOpeningQty] = useState('');
  const [openingRate, setOpeningRate] = useState('');
  const [marketRate, setMarketRate] = useState('');

  // Inline market rate edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRate, setEditRate] = useState('');

  const load = useCallback(async () => {
    const [rawItems, purchases, sales] = await Promise.all([
      erpService.listItems(),
      erpService.listPurchases(),
      erpService.listSales(),
    ]);
    setItems(enrichItems(rawItems, purchases, sales));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openModal = () => {
    setName('');
    setUnit('');
    setOpeningQty('');
    setOpeningRate('');
    setMarketRate('');
    setShowModal(true);
  };

  const saveItem = async () => {
    if (!name || !unit || !marketRate) {
      Alert.alert('Missing fields', 'Item name, unit and market rate are required.');
      return;
    }
    setSaving(true);
    await erpService.addItem({
      name,
      unit,
      openingQty: openingQty ? Number(openingQty) : 0,
      openingRate: openingRate ? Number(openingRate) : 0,
      marketRate: Number(marketRate),
    });
    setSaving(false);
    setShowModal(false);
    await load();
  };

  const saveMarketRate = async (itemId: string) => {
    if (!editRate) {return;}
    await erpService.updateMarketRate(itemId, Number(editRate));
    setEditingId(null);
    setEditRate('');
    await load();
  };

  const totalMarketValue = items.reduce((acc, i) => acc + i.currentMarketValue, 0);
  const totalBookValue = items.reduce((acc, i) => acc + i.currentStockValue, 0);

  return (
    <View style={s.screen}>
      <AmbientOrbs />

      <ScreenHeader
        title="Inventory"
        subtitle={`${items.length} stock types`}
        accent={COLORS.teal}
        right={<IconPackage color={COLORS.teal + '80'} size={22} />}
      />

      {items.length > 0 && (
        <SummaryStrip
          cells={[
            {label: 'Types', value: String(items.length), color: COLORS.teal},
            {label: 'Book Value', value: fmt(totalBookValue), color: COLORS.primary},
            {label: 'Market Value', value: fmt(totalMarketValue), color: COLORS.purple},
          ]}
        />
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}>

        {/* Info hint */}
        <GlassCard style={s.infoCard} accent={COLORS.primary}>
          <View style={s.infoRow}>
            <View style={[s.infoIconBox, {backgroundColor: COLORS.primaryGlow}]}>
              <Text style={s.infoIconText}>💡</Text>
            </View>
            <View style={s.infoBody}>
              <Text style={s.infoTitle}>Stock balance formula</Text>
              <Text style={s.infoText}>
                Current = Opening + Bought − Sold{'\n'}
                Market Value = Current × Market Rate
              </Text>
            </View>
          </View>
        </GlassCard>

        <SectionTitle
          text={`Stock Types (${items.length})`}
        />

        {items.length === 0 ? (
          <EmptyState message="No stock types yet — tap + to add your first" />
        ) : (
          items.map(item => (
            <ItemCard
              key={item.id}
              item={item}
              editingId={editingId}
              editRate={editRate}
              setEditRate={setEditRate}
              setEditingId={setEditingId}
              saveMarketRate={saveMarketRate}
            />
          ))
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>

      <FAB onPress={openModal} color={COLORS.teal} />

      {/* Add item modal */}
      <FormModal
        visible={showModal}
        title="New Stock Type"
        onClose={() => setShowModal(false)}
        accent={COLORS.teal}>

        <Field
          label="Item Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Cotton Fabric"
        />
        <Field
          label="Unit"
          value={unit}
          onChangeText={setUnit}
          placeholder="e.g. KG, Metre, Piece"
        />
        <View style={s.openingSection}>
          <Text style={s.openingSectionTitle}>Opening Balance (optional)</Text>
          <Text style={s.openingSectionHint}>
            Only fill this if you already have stock on hand before using the app. Leave blank if starting fresh — purchases will build up your stock.
          </Text>
          <View style={s.row}>
            <View style={s.half}>
              <Field
                label="Existing Qty"
                value={openingQty}
                onChangeText={setOpeningQty}
                keyboardType="numeric"
                placeholder="0"
              />
            </View>
            <View style={s.half}>
              <Field
                label="Cost Rate (₹)"
                value={openingRate}
                onChangeText={setOpeningRate}
                keyboardType="numeric"
                placeholder="0"
              />
            </View>
          </View>
        </View>
        <View style={[s.marketRateBox, {backgroundColor: COLORS.tealGlow, borderColor: COLORS.teal + '30'}]}>
          <View style={s.marketRateHeader}>
            <IconTrendUp color={COLORS.teal} size={16} />
            <Text style={[s.marketRateTitle, {color: COLORS.teal}]}>
              Current Market Rate (₹)
            </Text>
          </View>
          <Field
            label=""
            value={marketRate}
            onChangeText={setMarketRate}
            keyboardType="numeric"
            placeholder="Enter today's market price"
          />
        </View>

        <PrimaryButton
          title="Add Stock Type"
          onPress={saveItem}
          color={COLORS.teal}
          loading={saving}
        />
      </FormModal>
    </View>
  );
}

function ItemCard({
  item,
  editingId,
  editRate,
  setEditRate,
  setEditingId,
  saveMarketRate,
}: {
  item: ItemWithStock;
  editingId: string | null;
  editRate: string;
  setEditRate: (v: string) => void;
  setEditingId: (id: string | null) => void;
  saveMarketRate: (id: string) => void;
}) {
  const inStock = item.currentStock > 0;
  const stockColor = inStock ? COLORS.teal : COLORS.danger;
  const isEditing = editingId === item.id;

  return (
    <View style={[s.itemCard, SHADOW.sm]}>
      {/* Header */}
      <View style={s.itemHeader}>
        <View style={s.itemNameWrap}>
          <Text style={s.itemName}>{item.name}</Text>
          <View style={s.itemUnitBadge}>
            <Text style={s.itemUnitText}>{item.unit}</Text>
          </View>
        </View>
        <View style={[s.stockBadge, {backgroundColor: stockColor + '18', borderColor: stockColor + '40'}]}>
          <Text style={[s.stockBadgeVal, {color: stockColor}]}>
            {item.currentStock.toLocaleString('en-IN')}
          </Text>
          <Text style={[s.stockBadgeUnit, {color: stockColor + 'AA'}]}>
            {item.unit}
          </Text>
          <Text style={[s.stockBadgeLabel, {color: stockColor + '88'}]}>
            IN STOCK
          </Text>
        </View>
      </View>

      {/* Movement row */}
      <View style={s.movementRow}>
        <MovCell label="Opening" value={item.openingQty.toLocaleString('en-IN')} color={COLORS.textSecondary} />
        <Text style={s.movOp}>＋</Text>
        <MovCell label="Bought" value={item.purchasedQty.toLocaleString('en-IN')} color={COLORS.danger} />
        <Text style={s.movOp}>－</Text>
        <MovCell label="Sold" value={item.soldQty.toLocaleString('en-IN')} color={COLORS.success} />
        <Text style={s.movOp}>=</Text>
        <MovCell label="Stock" value={item.currentStock.toLocaleString('en-IN')} color={COLORS.teal} bold />
      </View>

      {/* Value row */}
      <View style={s.valueRow}>
        <View style={s.valueCell}>
          <Text style={s.valueCellLabel}>Opening Rate</Text>
          <Text style={s.valueCellVal}>
            ₹{item.openingRate.toLocaleString('en-IN')}
          </Text>
        </View>
        <View style={s.valueDivider} />
        <View style={s.valueCell}>
          <Text style={s.valueCellLabel}>Book Value</Text>
          <Text style={[s.valueCellVal, {color: COLORS.primary}]}>
            {fmt(item.currentStockValue)}
          </Text>
        </View>
      </View>

      {/* Market rate row */}
      <View style={s.marketRow}>
        {isEditing ? (
          <View style={s.editingWrap}>
            <Field
              label="New Market Rate (₹)"
              value={editRate}
              onChangeText={setEditRate}
              keyboardType="numeric"
              placeholder="Updated price"
            />
            <View style={s.editBtns}>
              <TouchableOpacity
                style={[s.editBtn, {backgroundColor: COLORS.teal + '20', borderColor: COLORS.teal + '50'}]}
                onPress={() => saveMarketRate(item.id!)}
                activeOpacity={0.7}>
                <IconCheck color={COLORS.teal} size={16} />
                <Text style={[s.editBtnText, {color: COLORS.teal}]}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.editBtn, {backgroundColor: COLORS.surface, borderColor: COLORS.glassBorder}]}
                onPress={() => setEditingId(null)}
                activeOpacity={0.7}>
                <IconX color={COLORS.textMuted} size={16} />
                <Text style={[s.editBtnText, {color: COLORS.textMuted}]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={s.marketRateRow}
            onPress={() => {
              setEditingId(item.id!);
              setEditRate(String(item.marketRate));
            }}
            activeOpacity={0.7}>
            <View style={s.marketRateLeft}>
              <IconTrendUp color={COLORS.purple} size={16} />
              <View style={s.marketRateText}>
                <Text style={s.marketRateLbl}>Market Rate</Text>
                <Text style={[s.marketRateVal, {color: COLORS.purple}]}>
                  ₹{item.marketRate.toLocaleString('en-IN')} / {item.unit}
                </Text>
              </View>
            </View>
            <View style={[s.editTag, {backgroundColor: COLORS.purpleLight, borderColor: COLORS.purple + '30'}]}>
              <IconEdit color={COLORS.purple} size={12} />
              <Text style={[s.editTagText, {color: COLORS.purple}]}>Update</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Market value footer */}
      <View style={[s.mktValueFooter, {backgroundColor: COLORS.purpleLight}]}>
        <Text style={s.mktValueLabel}>Market Value of Current Stock</Text>
        <Text style={[s.mktValueAmt, {color: COLORS.purple}]}>
          {fmt(item.currentMarketValue)}
        </Text>
      </View>
    </View>
  );
}

function MovCell({
  label,
  value,
  color,
  bold,
}: {
  label: string;
  value: string;
  color: string;
  bold?: boolean;
}) {
  return (
    <View style={s.movCell}>
      <Text style={[s.movVal, {color}, bold && s.movValBold]}>{value}</Text>
      <Text style={[s.movLabel, bold && {color}]}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingBottom: 100},
  infoCard: {marginTop: SPACING.xs},
  infoRow: {flexDirection: 'row', alignItems: 'flex-start'},
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoIconText: {fontSize: 18},
  infoBody: {flex: 1},
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  row: {flexDirection: 'row', gap: 8},
  half: {flex: 1},
  openingSection: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: 'rgba(8, 14, 26, 0.4)',
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  openingSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  openingSectionHint: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: SPACING.xs,
  },
  marketRateBox: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  marketRateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  marketRateTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  itemCard: {
    backgroundColor: 'rgba(15, 25, 48, 0.9)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  itemNameWrap: {flex: 1},
  itemName: {fontSize: 16, fontWeight: '700', color: COLORS.text},
  itemUnitBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.glassBorder,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 3,
  },
  itemUnitText: {fontSize: 11, color: COLORS.textMuted, fontWeight: '600'},
  stockBadge: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 72,
  },
  stockBadgeVal: {fontSize: 18, fontWeight: '800'},
  stockBadgeUnit: {fontSize: 10, fontWeight: '600'},
  stockBadgeLabel: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 1,
  },
  movementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    backgroundColor: 'rgba(8, 14, 26, 0.5)',
  },
  movCell: {alignItems: 'center', minWidth: 44},
  movVal: {fontSize: 14, fontWeight: '700'},
  movValBold: {fontWeight: '800', fontSize: 15},
  movLabel: {
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  movOp: {fontSize: 14, color: COLORS.textMuted + '80', fontWeight: '700'},
  valueRow: {
    flexDirection: 'row',
    padding: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  valueCell: {flex: 1, alignItems: 'center', paddingVertical: 4},
  valueDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
  valueCellLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  valueCellVal: {fontSize: 14, fontWeight: '700', color: COLORS.text},
  marketRow: {borderBottomWidth: 1, borderBottomColor: COLORS.divider},
  marketRateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  marketRateLeft: {flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1},
  marketRateText: {},
  marketRateLbl: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  marketRateVal: {fontSize: 15, fontWeight: '700'},
  editTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editTagText: {fontSize: 12, fontWeight: '700'},
  editingWrap: {padding: SPACING.md},
  editBtns: {flexDirection: 'row', gap: 8, marginTop: 4},
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 10,
  },
  editBtnText: {fontSize: 14, fontWeight: '700'},
  mktValueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  mktValueLabel: {fontSize: 11, color: COLORS.purple, fontWeight: '500'},
  mktValueAmt: {fontSize: 15, fontWeight: '800'},
  bottomSpacer: {height: 20},
});
