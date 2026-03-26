import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {
  AmbientOrbs,
  GlassCard,
  ScreenHeader,
  SectionTitle,
  StatRow,
} from './components/Common';
import {COLORS, RADIUS, SPACING} from '../theme';
import {
  IconBarChart,
  IconFilter,
  IconTrade,
  IconWallet,
  IconReceipt,
  IconBox,
} from './components/Icons';

// ─── Calendar date picker ─────────────────────────────────────────────────────

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function CalendarPicker({
  visible,
  value,
  title,
  accent,
  onConfirm,
  onClear,
  onClose,
}: {
  visible: boolean;
  value: string;
  title: string;
  accent: string;
  onConfirm: (date: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const [pending, setPending] = useState(value);

  useEffect(() => {
    if (visible) {
      const base = value ? new Date(value + 'T00:00:00') : new Date();
      setViewYear(base.getFullYear());
      setViewMonth(base.getMonth());
      setPending(value);
    }
  }, [visible, value]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleConfirm = () => {
    if (pending) {onConfirm(pending);}
    onClose();
  };

  const handleClear = () => {
    onClear();
    onClose();
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const cells: (number | null)[] = Array(firstDow).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {cells.push(d);}
  while (cells.length % 7 !== 0) {cells.push(null);}

  const today = new Date().toISOString().slice(0, 10);

  const pendingDisplay = pending
    ? new Date(pending + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={cal.backdrop}>
        <View style={cal.sheet}>
          {/* Top bar */}
          <View style={cal.topBar}>
            <TouchableOpacity onPress={handleClear} activeOpacity={0.7} style={cal.topAction}>
              <Text style={[cal.topActionText, {color: COLORS.danger}]}>Clear</Text>
            </TouchableOpacity>
            <Text style={cal.topTitle}>{title}</Text>
            <TouchableOpacity
              onPress={handleConfirm}
              activeOpacity={0.7}
              style={cal.topAction}
              disabled={!pending}>
              <Text style={[cal.topActionText, {color: pending ? accent : COLORS.textMuted}]}>
                Done
              </Text>
            </TouchableOpacity>
          </View>

          {/* Month nav */}
          <View style={cal.nav}>
            <TouchableOpacity onPress={prevMonth} style={cal.navBtn} activeOpacity={0.7}>
              <Text style={[cal.navArrow, {color: accent}]}>‹</Text>
            </TouchableOpacity>
            <Text style={cal.navLabel}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity onPress={nextMonth} style={cal.navBtn} activeOpacity={0.7}>
              <Text style={[cal.navArrow, {color: accent}]}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Day-of-week headers */}
          <View style={cal.dayHeaders}>
            {DAY_LABELS.map(d => (
              <Text key={d} style={cal.dayHeader}>{d}</Text>
            ))}
          </View>

          {/* Grid */}
          <View style={cal.grid}>
            {cells.map((day, i) => {
              if (!day) {
                return <View key={`empty-${i}`} style={cal.cell} />;
              }
              const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = dateStr === pending;
              const isToday = dateStr === today;
              return (
                <TouchableOpacity
                  key={dateStr}
                  style={[
                    cal.cell,
                    isSelected && [cal.selectedCell, {backgroundColor: accent}],
                    !isSelected && isToday && cal.todayCell,
                  ]}
                  onPress={() => setPending(dateStr)}
                  activeOpacity={0.7}>
                  <Text
                    style={[
                      cal.dayText,
                      isSelected && cal.selectedDayText,
                      !isSelected && isToday && {color: accent, fontWeight: '700'},
                    ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Selected label */}
          {pendingDisplay && (
            <View style={[cal.selectedBadge, {borderColor: accent + '40', backgroundColor: accent + '12'}]}>
              <Text style={[cal.selectedBadgeText, {color: accent}]}>
                {pendingDisplay}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

function DatePickerField({
  label,
  value,
  onChange,
  accent = COLORS.purple,
}: {
  label: string;
  value: string;
  onChange: (date: string) => void;
  accent?: string;
}) {
  const [open, setOpen] = useState(false);

  const displayValue = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Any date';

  return (
    <>
      <View style={dp.wrap}>
        <Text style={dp.label}>{label}</Text>
        <TouchableOpacity
          style={[dp.field, value ? {borderColor: accent + '60'} : {}]}
          onPress={() => setOpen(true)}
          activeOpacity={0.75}>
          <Text style={[dp.value, !value && {color: COLORS.textMuted}]}>
            {displayValue}
          </Text>
          <Text style={[dp.calIcon, {color: value ? accent : COLORS.textMuted}]}>
            📅
          </Text>
        </TouchableOpacity>
      </View>

      <CalendarPicker
        visible={open}
        value={value}
        title={`${label} Date`}
        accent={accent}
        onConfirm={date => { onChange(date); }}
        onClear={() => { onChange(''); }}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

// ─── Report modules ───────────────────────────────────────────────────────────

const REPORT_MODULES = [
  {
    key: 'purchases',
    title: 'Purchase Report',
    desc: 'All purchase entries for the selected period',
    icon: <IconTrade color={COLORS.danger} size={20} />,
    accent: COLORS.danger,
  },
  {
    key: 'sales',
    title: 'Sales Report',
    desc: 'All sale entries for the selected period',
    icon: <IconTrade color={COLORS.success} size={20} />,
    accent: COLORS.success,
  },
  {
    key: 'cash',
    title: 'Cash Flow Report',
    desc: 'Paid, received and net cash movement',
    icon: <IconWallet color={COLORS.accent} size={20} />,
    accent: COLORS.accent,
  },
  {
    key: 'expenses',
    title: 'Expense Report',
    desc: 'Business expenses categorised by type',
    icon: <IconReceipt color={COLORS.warning} size={20} />,
    accent: COLORS.warning,
  },
  {
    key: 'inventory',
    title: 'Inventory Report',
    desc: 'Stock levels, valuations and movements',
    icon: <IconBox color={COLORS.teal} size={20} />,
    accent: COLORS.teal,
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function ReportsScreen() {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  useFocusEffect(useCallback(() => {}, []));

  const filters = useMemo(
    () => ({
      fromDate: fromDate
        ? new Date(fromDate + 'T00:00:00').toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
          })
        : 'Any',
      toDate: toDate
        ? new Date(toDate + 'T00:00:00').toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
          })
        : 'Any',
    }),
    [fromDate, toDate],
  );

  const toggleModule = (key: string) => {
    setSelectedModules(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key],
    );
  };

  const hasFilter = fromDate || toDate;

  return (
    <View style={s.screen}>
      <AmbientOrbs />

      <ScreenHeader
        title="Reports"
        subtitle="Filter and analyse your data"
        accent={COLORS.purple}
        right={<IconBarChart color={COLORS.purple + '80'} size={22} />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}>

        {/* Date range filter card */}
        <GlassCard accent={COLORS.purple}>
          <View style={s.filterHeader}>
            <IconFilter color={COLORS.purple} size={16} />
            <Text style={s.filterTitle}>Date Range</Text>
            {hasFilter && (
              <TouchableOpacity
                onPress={() => { setFromDate(''); setToDate(''); }}
                style={s.clearBtn}
                activeOpacity={0.7}>
                <Text style={s.clearBtnText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={s.row}>
            <View style={s.half}>
              <DatePickerField
                label="From"
                value={fromDate}
                onChange={setFromDate}
                accent={COLORS.purple}
              />
            </View>
            <View style={s.half}>
              <DatePickerField
                label="To"
                value={toDate}
                onChange={setToDate}
                accent={COLORS.purple}
              />
            </View>
          </View>
        </GlassCard>

        {/* Active filter summary */}
        {hasFilter && (
          <>
            <SectionTitle text="Active Filters" />
            <GlassCard>
              <StatRow label="From" value={filters.fromDate} valueColor={COLORS.purple} />
              <StatRow label="To" value={filters.toDate} valueColor={COLORS.purple} />
            </GlassCard>
          </>
        )}

        {/* Report modules */}
        <SectionTitle text="Report Modules" />
        <Text style={s.moduleHint}>Select the modules you want to generate</Text>

        {REPORT_MODULES.map(module => {
          const isSelected = selectedModules.includes(module.key);
          return (
            <TouchableOpacity
              key={module.key}
              style={[
                s.moduleCard,
                isSelected && {
                  borderColor: module.accent + '50',
                  backgroundColor: module.accent + '08',
                },
              ]}
              onPress={() => toggleModule(module.key)}
              activeOpacity={0.7}>
              <View
                style={[
                  s.moduleIconBox,
                  {backgroundColor: module.accent + '15', borderColor: module.accent + '30'},
                ]}>
                {module.icon}
              </View>
              <View style={s.moduleBody}>
                <Text style={s.moduleTitle}>{module.title}</Text>
                <Text style={s.moduleDesc}>{module.desc}</Text>
              </View>
              <View
                style={[
                  s.moduleCheckbox,
                  isSelected && {backgroundColor: module.accent, borderColor: module.accent},
                ]}>
                {isSelected && <Text style={s.moduleCheckmark}>✓</Text>}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Generate button */}
        {selectedModules.length > 0 && (
          <>
            <View style={s.generateWrap}>
              <TouchableOpacity
                style={[s.generateBtn, {backgroundColor: COLORS.purple}]}
                activeOpacity={0.8}>
                <IconBarChart color={COLORS.white} size={18} />
                <Text style={s.generateBtnText}>
                  Generate {selectedModules.length} Report
                  {selectedModules.length > 1 ? 's' : ''}
                </Text>
              </TouchableOpacity>
            </View>

            <GlassCard style={s.comingSoon}>
              <Text style={s.comingSoonText}>
                📊 Full report export coming soon. Filters and module selection are ready.
              </Text>
            </GlassCard>
          </>
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

// ─── Calendar styles ──────────────────────────────────────────────────────────

const CELL_SIZE = 40;

const cal = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.backgroundAlt,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingBottom: 36,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  topTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  topAction: {paddingHorizontal: 4},
  topActionText: {fontSize: 15, fontWeight: '700'},
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  navBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  navArrow: {fontSize: 22, fontWeight: '700', lineHeight: 26},
  navLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 0.2,
  },
  dayHeaders: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.sm,
    marginBottom: 4,
  },
  dayHeader: {
    width: CELL_SIZE,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  cell: {
    width: `${100 / 7}%`,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCell: {
    borderRadius: CELL_SIZE / 2,
  },
  todayCell: {
    borderRadius: CELL_SIZE / 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  dayText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  selectedDayText: {
    color: COLORS.white,
    fontWeight: '800',
  },
  selectedBadge: {
    marginHorizontal: SPACING.md,
    marginTop: 4,
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
  },
  selectedBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

// ─── DatePickerField styles ───────────────────────────────────────────────────

const dp = StyleSheet.create({
  wrap: {marginBottom: SPACING.sm},
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 5,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 18, 36, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 6,
  },
  value: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  calIcon: {fontSize: 15},
});

// ─── Screen styles ────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingBottom: 100},
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.danger + '18',
    borderWidth: 1,
    borderColor: COLORS.danger + '40',
  },
  clearBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.danger,
  },
  row: {flexDirection: 'row', gap: 8},
  half: {flex: 1},
  moduleHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.lg,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    gap: 12,
  },
  moduleIconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleBody: {flex: 1},
  moduleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 3,
  },
  moduleDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  moduleCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.glassBorderBright,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleCheckmark: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 16,
  },
  generateWrap: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    gap: 8,
  },
  generateBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  comingSoon: {
    marginTop: SPACING.sm,
  },
  comingSoonText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  bottomSpacer: {height: 40},
});
