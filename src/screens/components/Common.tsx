import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLORS, GLOW, RADIUS, SHADOW, SPACING} from '../../theme';
import {IconPlus, IconX} from './Icons';

// ─── Ambient background orbs ─────────────────────────────────────────────────

export const AmbientOrbs = () => (
  <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
    <View style={orb.topLeft} />
    <View style={orb.topRight} />
    <View style={orb.mid} />
  </View>
);

const orb = StyleSheet.create({
  topLeft: {
    position: 'absolute',
    top: -80,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(99, 102, 241, 0.07)',
  },
  topRight: {
    position: 'absolute',
    top: 120,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(56, 189, 248, 0.05)',
  },
  mid: {
    position: 'absolute',
    top: 380,
    left: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(192, 132, 252, 0.04)',
  },
});

// ─── Screen shell ─────────────────────────────────────────────────────────────

export const ScreenShell = ({children}: {children: React.ReactNode}) => (
  <View style={s.screen}>
    <AmbientOrbs />
    {children}
  </View>
);

// ─── Screen header ────────────────────────────────────────────────────────────

export const ScreenHeader = ({
  title,
  subtitle,
  accent = COLORS.primary,
  right,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
  right?: React.ReactNode;
}) => (
  <View style={s.screenHeader}>
    <View style={[s.headerAccentBar, {backgroundColor: accent}]} />
    <View style={s.headerTextWrap}>
      <Text style={s.headerTitle}>{title}</Text>
      {subtitle ? <Text style={s.headerSubtitle}>{subtitle}</Text> : null}
    </View>
    {right ? <View>{right}</View> : null}
  </View>
);

// ─── Glass card ───────────────────────────────────────────────────────────────

export const GlassCard = ({
  children,
  style,
  accent,
}: {
  children: React.ReactNode;
  style?: object;
  accent?: string;
}) => (
  <View style={[s.glassCard, accent ? {borderLeftColor: accent, borderLeftWidth: 2} : {}, style]}>
    {children}
  </View>
);

// ─── KPI card ─────────────────────────────────────────────────────────────────

export const KpiCard = ({
  label,
  value,
  sub,
  accent = COLORS.primary,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  light?: string;
  icon?: React.ReactNode;
}) => (
  <View style={[s.kpiCard, {borderColor: COLORS.glassBorder, borderTopColor: accent, borderTopWidth: 2}]}>
    {icon ? <View style={s.kpiIcon}>{icon}</View> : <View style={[s.kpiDot, {backgroundColor: accent}]} />}
    <Text style={[s.kpiLabel, {color: COLORS.textSecondary}]}>{label}</Text>
    <Text style={[s.kpiValue, {color: accent}]}>{value}</Text>
    {sub ? <Text style={[s.kpiSub, {color: COLORS.textSecondary}]}>{sub}</Text> : null}
  </View>
);

// ─── Stat row ─────────────────────────────────────────────────────────────────

export const StatRow = ({
  label,
  value,
  valueColor = COLORS.text,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) => (
  <View style={s.statRow}>
    <Text style={s.statLabel}>{label}</Text>
    <Text style={[s.statValue, {color: valueColor}]}>{value}</Text>
  </View>
);

// ─── Segment control ──────────────────────────────────────────────────────────

export const SegmentControl = ({
  options,
  selected,
  onSelect,
  accentColor = COLORS.primary,
}: {
  options: {key: string; label: string}[];
  selected: string;
  onSelect: (key: string) => void;
  accentColor?: string;
}) => (
  <View style={s.segment}>
    {options.map(opt => {
      const active = opt.key === selected;
      return (
        <TouchableOpacity
          key={opt.key}
          onPress={() => onSelect(opt.key)}
          style={[
            s.segmentItem,
            active && {backgroundColor: accentColor + '22', borderColor: accentColor + '60'},
          ]}
          activeOpacity={0.7}>
          <Text
            style={[
              s.segmentLabel,
              {color: active ? accentColor : COLORS.textMuted},
            ]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

// ─── Form field ───────────────────────────────────────────────────────────────

export const Field = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'numeric';
  placeholder?: string;
}) => (
  <View style={s.fieldWrap}>
    {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
    <TextInput
      style={s.fieldInput}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      placeholder={placeholder ?? label}
      placeholderTextColor={COLORS.textMuted}
    />
  </View>
);

// ─── Primary button ───────────────────────────────────────────────────────────

export const SaveButton = ({
  title,
  onPress,
  color = COLORS.primary,
  loading = false,
}: {
  title: string;
  onPress: () => void;
  color?: string;
  loading?: boolean;
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[s.btn, {backgroundColor: color + '22', borderColor: color + '60'}]}
    activeOpacity={0.75}>
    {loading ? (
      <ActivityIndicator color={color} size="small" />
    ) : (
      <Text style={[s.btnText, {color}]}>{title}</Text>
    )}
  </TouchableOpacity>
);

// ─── Primary solid button ─────────────────────────────────────────────────────

export const PrimaryButton = ({
  title,
  onPress,
  color = COLORS.primary,
  loading = false,
}: {
  title: string;
  onPress: () => void;
  color?: string;
  loading?: boolean;
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[s.primaryBtn, {backgroundColor: color}]}
    activeOpacity={0.8}>
    {loading ? (
      <ActivityIndicator color={COLORS.white} size="small" />
    ) : (
      <Text style={s.primaryBtnText}>{title}</Text>
    )}
  </TouchableOpacity>
);

// ─── Chip toggle ──────────────────────────────────────────────────────────────

export const ChipToggle = ({
  label,
  active,
  onPress,
  color = COLORS.primary,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  color?: string;
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      s.chip,
      active && {backgroundColor: color + '22', borderColor: color + '70'},
    ]}
    activeOpacity={0.7}>
    <Text style={[s.chipText, {color: active ? color : COLORS.textMuted}]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// ─── Entry item ───────────────────────────────────────────────────────────────

export const EntryItem = ({
  date,
  line1,
  line2,
  amount,
  amountColor = COLORS.text,
  badge,
  badgeColor = COLORS.primary,
}: {
  date: string;
  line1: string;
  line2?: string;
  amount: string;
  amountColor?: string;
  badge?: string;
  badgeColor?: string;
}) => (
  <View style={s.entryItem}>
    <View style={[s.entryAccent, {backgroundColor: badgeColor}]} />
    <View style={s.entryBody}>
      <View style={s.entryTop}>
        <Text style={s.entryLine1} numberOfLines={1}>
          {line1}
        </Text>
        <Text style={[s.entryAmount, {color: amountColor}]}>{amount}</Text>
      </View>
      {line2 ? <Text style={s.entryLine2}>{line2}</Text> : null}
      <View style={s.entryBottom}>
        <Text style={s.entryDate}>{date}</Text>
        {badge ? (
          <View style={[s.badge, {backgroundColor: badgeColor + '20', borderColor: badgeColor + '40'}]}>
            <Text style={[s.badgeText, {color: badgeColor}]}>{badge}</Text>
          </View>
        ) : null}
      </View>
    </View>
  </View>
);

// ─── Generic list ─────────────────────────────────────────────────────────────

export const ListSection = <T extends {id?: string}>({
  data,
  renderItem,
}: {
  data: T[];
  renderItem: ({item}: {item: T}) => React.ReactElement;
}) => (
  <FlatList
    data={data}
    keyExtractor={(item, index) => item.id ?? `${index}`}
    renderItem={renderItem}
    contentContainerStyle={s.listContent}
    showsVerticalScrollIndicator={false}
    scrollEnabled={false}
  />
);

// ─── Empty state ──────────────────────────────────────────────────────────────

export const EmptyState = ({message}: {message: string}) => (
  <View style={s.empty}>
    <Text style={s.emptyIcon}>✦</Text>
    <Text style={s.emptyText}>{message}</Text>
  </View>
);

// ─── Section title ────────────────────────────────────────────────────────────

export const SectionTitle = ({text}: {text: string}) => (
  <Text style={s.sectionTitle}>{text}</Text>
);

// ─── Card (legacy alias for GlassCard) ───────────────────────────────────────

export const Card = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
}) => <GlassCard style={style}>{children}</GlassCard>;

// ─── Module header (legacy compat) ───────────────────────────────────────────

export const ModuleHeader = ({
  title,
  subtitle,
  accent = COLORS.primary,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
}) => <ScreenHeader title={title} subtitle={subtitle} accent={accent} />;

// ─── Select option type ───────────────────────────────────────────────────────

export type SelectOption = {
  id: string;
  label: string;
  sublabel?: string;
};

// ─── Selector modal ───────────────────────────────────────────────────────────

export const SelectorModal = ({
  visible,
  title = 'Select',
  options,
  onSelect,
  onClose,
  emptyMessage,
  emptyActionLabel,
  onEmptyAction,
}: {
  visible: boolean;
  title?: string;
  options: SelectOption[];
  onSelect: (opt: SelectOption) => void;
  onClose: () => void;
  emptyMessage?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <TouchableOpacity
      style={s.modalBackdrop}
      onPress={onClose}
      activeOpacity={1}>
      <View style={s.modalSheet}>
        <View style={s.modalHandle} />
        <View style={s.modalTitleRow}>
          <Text style={s.modalTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={s.modalCloseBtn} activeOpacity={0.7}>
            <IconX color={COLORS.textMuted} size={18} />
          </TouchableOpacity>
        </View>
        {options.length === 0 ? (
          <View style={s.modalEmptyWrap}>
            <Text style={s.modalEmpty}>
              {emptyMessage ?? 'No items found. Add items in Inventory first.'}
            </Text>
            {onEmptyAction && emptyActionLabel ? (
              <TouchableOpacity
                style={s.modalEmptyAction}
                onPress={() => {
                  onClose();
                  onEmptyAction();
                }}
                activeOpacity={0.75}>
                <Text style={s.modalEmptyActionText}>{emptyActionLabel}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <ScrollView bounces={false}>
            {options.map(opt => (
              <TouchableOpacity
                key={opt.id}
                style={s.modalOption}
                onPress={() => {
                  onSelect(opt);
                  onClose();
                }}
                activeOpacity={0.7}>
                <View style={s.modalOptionInner}>
                  <View>
                    <Text style={s.modalOptionLabel}>{opt.label}</Text>
                    {opt.sublabel ? (
                      <Text style={s.modalOptionSub}>{opt.sublabel}</Text>
                    ) : null}
                  </View>
                  <View style={s.modalOptionDot} />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    </TouchableOpacity>
  </Modal>
);

// ─── Select trigger field ─────────────────────────────────────────────────────

export const SelectField = ({
  label,
  value,
  placeholder = 'Tap to select…',
  onPress,
  accent = COLORS.primary,
}: {
  label: string;
  value?: string;
  placeholder?: string;
  onPress: () => void;
  accent?: string;
}) => (
  <View style={s.fieldWrap}>
    {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
    <TouchableOpacity
      style={[s.selectField, value ? {borderColor: accent + '60'} : {}]}
      onPress={onPress}
      activeOpacity={0.7}>
      <Text
        style={value ? [s.selectValue, {color: accent}] : s.selectPlaceholder}
        numberOfLines={1}>
        {value || placeholder}
      </Text>
      <Text style={[s.selectChevron, value ? {color: accent} : {}]}>›</Text>
    </TouchableOpacity>
  </View>
);

// ─── Bottom sheet form modal ──────────────────────────────────────────────────

export const FormModal = ({
  visible,
  title,
  onClose,
  children,
  accent = COLORS.primary,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  accent?: string;
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <KeyboardAvoidingView
      style={s.modalBackdrop}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity
        style={StyleSheet.absoluteFillObject}
        onPress={onClose}
        activeOpacity={1}
      />
      <View style={s.formSheet}>
        <View style={s.modalHandle} />
        <View style={[s.formSheetTitleRow, {borderBottomColor: accent + '30'}]}>
          <View style={[s.formAccentDot, {backgroundColor: accent}]} />
          <Text style={s.formSheetTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={s.modalCloseBtn} activeOpacity={0.7}>
            <IconX color={COLORS.textMuted} size={18} />
          </TouchableOpacity>
        </View>
        <ScrollView
          style={s.formSheetScroll}
          contentContainerStyle={s.formSheetContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  </Modal>
);

// ─── FAB ─────────────────────────────────────────────────────────────────────

export const FAB = ({
  onPress,
  color = COLORS.primary,
}: {
  onPress: () => void;
  color?: string;
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[s.fab, {backgroundColor: color, shadowColor: color}]}
    activeOpacity={0.85}>
    <IconPlus color={COLORS.white} size={26} />
  </TouchableOpacity>
);

// ─── Summary strip ────────────────────────────────────────────────────────────

export const SummaryStrip = ({
  cells,
}: {
  cells: {label: string; value: string; color: string}[];
}) => (
  <View style={s.summaryStrip}>
    {cells.map((cell, i) => (
      <React.Fragment key={cell.label}>
        {i > 0 && <View style={s.summaryDivider} />}
        <View style={s.summaryCell}>
          <Text style={[s.summaryCellValue, {color: cell.color}]}>{cell.value}</Text>
          <Text style={s.summaryCellLabel}>{cell.label}</Text>
        </View>
      </React.Fragment>
    ))}
  </View>
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerAccentBar: {
    width: 4,
    height: 36,
    borderRadius: 2,
    marginRight: 12,
  },
  headerTextWrap: {flex: 1},
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  glassCard: {
    backgroundColor: 'rgba(15, 25, 48, 0.9)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: 'rgba(15, 25, 48, 0.9)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    margin: SPACING.xs,
    minHeight: 88,
    ...SHADOW.sm,
  },
  kpiIcon: {marginBottom: SPACING.xs},
  kpiDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: SPACING.xs,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  kpiSub: {
    fontSize: 11,
    marginTop: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  segment: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    backgroundColor: 'rgba(15, 25, 48, 0.95)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  fieldWrap: {
    marginBottom: SPACING.sm,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 5,
  },
  fieldInput: {
    backgroundColor: 'rgba(10, 18, 36, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  btn: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    marginTop: SPACING.xs,
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  primaryBtn: {
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: SPACING.xs,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.surface,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  entryItem: {
    backgroundColor: 'rgba(15, 25, 48, 0.9)',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  entryAccent: {
    width: 3,
  },
  entryBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  entryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  entryLine1: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  entryAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
  entryLine2: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  entryBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  entryDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  badge: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  listContent: {
    paddingBottom: 8,
    paddingTop: SPACING.xs,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 32,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    letterSpacing: 0.2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.backgroundAlt,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderTopWidth: 1,
    borderColor: COLORS.glassBorderBright,
    paddingTop: 12,
    paddingBottom: 36,
    maxHeight: '65%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.glassBorderBright,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalEmptyWrap: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  modalEmpty: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingVertical: 28,
    paddingHorizontal: SPACING.md,
  },
  modalEmptyAction: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  modalEmptyActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
  modalOption: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  modalOptionInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
  },
  modalOptionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalOptionSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  modalOptionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.glassBorderBright,
  },
  formSheet: {
    backgroundColor: COLORS.backgroundAlt,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderTopWidth: 1,
    borderColor: COLORS.glassBorderBright,
    paddingTop: 12,
    maxHeight: '90%',
  },
  formSheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    borderBottomWidth: 1,
    marginBottom: 4,
    gap: 10,
  },
  formAccentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  formSheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  formSheetScroll: {},
  formSheetContent: {
    padding: SPACING.md,
    paddingBottom: 40,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  summaryCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 8,
  },
  summaryCellLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 3,
  },
  summaryCellValue: {
    fontSize: 17,
    fontWeight: '800',
  },
  // select field
  selectField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: COLORS.surfaceAlt,
  },
  selectValue: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  selectPlaceholder: {
    fontSize: 14,
    color: COLORS.textMuted,
    flex: 1,
  },
  selectChevron: {
    fontSize: 22,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
});
