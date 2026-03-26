import React, {useCallback, useState} from 'react';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {PartiesStackParams} from '../navigation/PartiesNavigator';
import {
  Alert,
  Linking,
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
import type {Party} from '../models/entities';
import {erpService} from '../services/firestore/erpService';
import {COLORS, RADIUS, SHADOW, SPACING} from '../theme';
import {IconPhone, IconUsers} from './components/Icons';

const fmt = (n: number) =>
  '₹' + n.toLocaleString('en-IN', {maximumFractionDigits: 0});

type Nav = NativeStackNavigationProp<PartiesStackParams, 'PartiesList'>;

export function PartiesMasterScreen() {
  const navigation = useNavigation<Nav>();
  const [parties, setParties] = useState<Party[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [openingPayable, setOpeningPayable] = useState('0');
  const [openingReceivable, setOpeningReceivable] = useState('0');

  const load = useCallback(async () => {
    const list = await erpService.listParties();
    const sorted = [...list].sort((a, b) => a.partyNo - b.partyNo);
    setParties(sorted);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openModal = () => {
    setName('');
    setContact('');
    setOpeningPayable('0');
    setOpeningReceivable('0');
    setShowModal(true);
  };

  const saveParty = async () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Party name is required.');
      return;
    }
    setSaving(true);
    await erpService.addParty({
      name: name.trim(),
      contact: contact.trim() || undefined,
      openingPayable: Number(openingPayable || 0),
      openingReceivable: Number(openingReceivable || 0),
    });
    setSaving(false);
    setShowModal(false);
    await load();
  };

  const callParty = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() =>
      Alert.alert('Cannot open dialler', 'Unable to initiate the call.'),
    );
  };

  const totalPayable = parties.reduce((a, p) => a + p.openingPayable, 0);
  const totalReceivable = parties.reduce((a, p) => a + p.openingReceivable, 0);

  return (
    <View style={s.screen}>
      <AmbientOrbs />

      <ScreenHeader
        title="Parties"
        subtitle={`${parties.length} contacts`}
        accent={COLORS.accent}
        right={<IconUsers color={COLORS.accent + '80'} size={22} />}
      />

      {parties.length > 0 && (
        <SummaryStrip
          cells={[
            {
              label: 'Total',
              value: String(parties.length),
              color: COLORS.accent,
            },
            {
              label: 'Opening Payable',
              value: fmt(totalPayable),
              color: COLORS.danger,
            },
            {
              label: 'Opening Receivable',
              value: fmt(totalReceivable),
              color: COLORS.success,
            },
          ]}
        />
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}>

        <GlassCard style={s.infoCard} accent={COLORS.accent}>
          <View style={s.infoRow}>
            <View style={[s.infoIconBox, {backgroundColor: COLORS.accent + '18'}]}>
              <Text style={s.infoIconText}>👥</Text>
            </View>
            <View style={s.infoBody}>
              <Text style={[s.infoTitle, {color: COLORS.accent}]}>Party master</Text>
              <Text style={s.infoText}>
                Add suppliers, customers & partners here.{'\n'}
                Select them when recording trades & payments.
              </Text>
            </View>
          </View>
        </GlassCard>

        <SectionTitle text={`All Parties (${parties.length})`} />

        {parties.length === 0 ? (
          <EmptyState message="No parties yet — tap + to add your first" />
        ) : (
          parties.map(party => (
            <PartyCard
              key={party.id}
              party={party}
              onCall={callParty}
              onPress={() => navigation.navigate('PartyDetail', {party})}
            />
          ))
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>

      <FAB onPress={openModal} color={COLORS.accent} />

      <FormModal
        visible={showModal}
        title="New Party"
        onClose={() => setShowModal(false)}
        accent={COLORS.accent}>

        <Field
          label="Party Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Ramesh Traders"
        />
        <Field
          label="Contact Number"
          value={contact}
          onChangeText={setContact}
          placeholder="e.g. 9876543210"
          keyboardType="phone-pad"
        />
        <View style={s.row}>
          <View style={s.half}>
            <Field
              label="Opening Payable (₹)"
              value={openingPayable}
              onChangeText={setOpeningPayable}
              keyboardType="numeric"
            />
          </View>
          <View style={s.half}>
            <Field
              label="Opening Receivable (₹)"
              value={openingReceivable}
              onChangeText={setOpeningReceivable}
              keyboardType="numeric"
            />
          </View>
        </View>

        <PrimaryButton
          title="Add Party"
          onPress={saveParty}
          color={COLORS.accent}
          loading={saving}
        />
      </FormModal>
    </View>
  );
}

function PartyCard({
  party,
  onCall,
  onPress,
}: {
  party: Party;
  onCall: (phone: string) => void;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[s.card, SHADOW.sm]} onPress={onPress} activeOpacity={0.75}>
      <View style={s.cardHeader}>
        <View style={[s.partyNoBox, {backgroundColor: COLORS.accent + '18', borderColor: COLORS.accent + '40'}]}>
          <Text style={[s.partyNoText, {color: COLORS.accent}]}>
            #{party.partyNo}
          </Text>
        </View>
        <View style={s.cardNameWrap}>
          <Text style={s.cardName}>{party.name}</Text>
          {party.contact ? (
            <Text style={s.cardContact}>{party.contact}</Text>
          ) : (
            <Text style={s.cardNoContact}>No contact saved</Text>
          )}
        </View>
        {party.contact ? (
          <TouchableOpacity
            style={[s.callBtn, {backgroundColor: COLORS.success + '18', borderColor: COLORS.success + '40'}]}
            onPress={() => onCall(party.contact!)}
            activeOpacity={0.7}>
            <IconPhone color={COLORS.success} size={16} />
            <Text style={[s.callBtnText, {color: COLORS.success}]}>Call</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {(party.openingPayable > 0 || party.openingReceivable > 0) && (
        <View style={s.balanceRow}>
          {party.openingPayable > 0 && (
            <View style={[s.balanceChip, {backgroundColor: COLORS.danger + '12', borderColor: COLORS.danger + '30'}]}>
              <Text style={[s.balanceChipLabel, {color: COLORS.danger + 'AA'}]}>
                Payable
              </Text>
              <Text style={[s.balanceChipVal, {color: COLORS.danger}]}>
                {fmt(party.openingPayable)}
              </Text>
            </View>
          )}
          {party.openingReceivable > 0 && (
            <View style={[s.balanceChip, {backgroundColor: COLORS.success + '12', borderColor: COLORS.success + '30'}]}>
              <Text style={[s.balanceChipLabel, {color: COLORS.success + 'AA'}]}>
                Receivable
              </Text>
              <Text style={[s.balanceChipVal, {color: COLORS.success}]}>
                {fmt(party.openingReceivable)}
              </Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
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
  infoTitle: {fontSize: 13, fontWeight: '700', marginBottom: 4},
  infoText: {fontSize: 12, color: COLORS.textSecondary, lineHeight: 18},
  row: {flexDirection: 'row', gap: 8},
  half: {flex: 1},
  bottomSpacer: {height: 20},

  card: {
    backgroundColor: 'rgba(15, 25, 48, 0.9)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: 12,
  },
  partyNoBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partyNoText: {fontSize: 13, fontWeight: '800'},
  cardNameWrap: {flex: 1},
  cardName: {fontSize: 16, fontWeight: '700', color: COLORS.text},
  cardContact: {fontSize: 13, color: COLORS.textSecondary, marginTop: 2},
  cardNoContact: {fontSize: 12, color: COLORS.textMuted, marginTop: 2, fontStyle: 'italic'},
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  callBtnText: {fontSize: 13, fontWeight: '700'},
  balanceRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    paddingTop: 0,
  },
  balanceChip: {
    flex: 1,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  balanceChipLabel: {fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4},
  balanceChipVal: {fontSize: 15, fontWeight: '800', marginTop: 2},
});
