import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, Switch, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {
  useAppDispatch, useAppSelector,
  selectStaffList, selectStaffLoading,
} from '../../../redux/hooks';
import { updateStaffRequest } from '../../../redux/slices/staffSlice';
import { StaffType } from '../../../types';
import VectorIcons from '../../../assets/VectorIcons';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import AppInput from '../../../components/common/AppInput';
import AppModal from '../../../components/common/AppModal';

const STAFF_TYPES: { key: StaffType; label: string; icon: string }[] = [
  { key: 'labour',     label: 'Labour',     icon: '👷' },
  { key: 'mistri',     label: 'Mistri',     icon: '🔨' },
  { key: 'supervisor', label: 'Supervisor', icon: '📋' },
];

const EditMemberDetails = ({ navigation, route }: any) => {
  const dispatch     = useAppDispatch();
  const staffList    = useAppSelector(selectStaffList);
  const staffLoading = useAppSelector(selectStaffLoading);

  const { memberId } = route.params ?? {};
  const member = staffList.find(s => s.id === memberId);

  // ── Form state (initialised from member) ────────────────────
  const [name,         setName]         = useState(member?.name         ?? '');
  const [phone,        setPhone]        = useState(member?.phone        ?? '');
  const [staffType,    setStaffType]    = useState<StaffType>(member?.staffType ?? 'labour');
  const [dailyWage,    setDailyWage]    = useState(String(member?.dailyWage ?? ''));
  const [isActive,     setIsActive]     = useState(member?.isActive     ?? true);

  // ── Save state ───────────────────────────────────────────────
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [nameErr, setNameErr] = useState('');
  const [wageErr, setWageErr] = useState('');

  // Detect saga completion
  useEffect(() => {
    if (saving && !staffLoading) {
      setSaving(false);
      setSuccess(true);
    }
  }, [staffLoading, saving]);

  if (!member) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centred}>
          <Text style={{ fontSize: 36 }}>🔍</Text>
          <Text style={typography.h5}>Member not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: SPACING.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textLink} />
                <Text style={typography.link}>Go back</Text>
              </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const validate = (): boolean => {
    let ok = true;
    if (!name.trim()) { setNameErr('Name is required'); ok = false; }
    else setNameErr('');
    if (!dailyWage || isNaN(Number(dailyWage)) || Number(dailyWage) <= 0) {
      setWageErr('Enter a valid daily wage'); ok = false;
    } else setWageErr('');
    return ok;
  };

  const handleSave = () => {
    if (!validate()) return;
    setSaving(true);
    dispatch(updateStaffRequest({
      memberId,
      updates: {
        name:         name.trim(),
        phone:        phone.trim(),
        staffType,
        dailyWage:    Number(dailyWage),
        isActive,
      },
    }));
  };

  const hasChanges =
    name         !== member.name              ||
    phone        !== member.phone             ||
    staffType    !== member.staffType         ||
    dailyWage    !== String(member.dailyWage) ||
    isActive     !== member.isActive;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      {/* ── Gradient Header ──────────────────────────────────── */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid]}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textWhite} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Edit Member</Text>
            <Text style={styles.headerSub}>{member.name}</Text>
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={saving || !hasChanges}
            style={[styles.saveBtn, (!hasChanges || saving) && styles.saveBtnDisabled]}
          >
            {saving
              ? <ActivityIndicator size="small" color={COLORS.textWhite} />
              : <Text style={[styles.saveTxt, !hasChanges && styles.saveTxtDisabled]}>Save</Text>
            }
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Basic Info ─────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Basic Info</Text>
        <View style={styles.card}>
          <AppInput
            label="Full Name"
            icon="👤"
            placeholder="Enter member name"
            value={name}
            onChangeText={v => { setName(v); setNameErr(''); }}
            error={nameErr}
            required
          />
          <AppInput
            label="Phone Number"
            icon="📱"
            placeholder="10-digit phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>

        {/* ── Staff Type ─────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Staff Type</Text>
        <View style={styles.chipRow}>
          {STAFF_TYPES.map(t => (
            <TouchableOpacity
              key={t.key}
              style={[styles.typeChip, staffType === t.key && styles.typeChipActive]}
              onPress={() => setStaffType(t.key)}
              activeOpacity={0.8}
            >
              <Text style={styles.typeIcon}>{t.icon}</Text>
              <Text style={[styles.typeLabel, staffType === t.key && styles.typeLabelActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Pay ────────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Pay</Text>
        <View style={styles.card}>
          <AppInput
            label="Daily Wage (₹)"
            icon="💰"
            placeholder="e.g. 600"
            value={dailyWage}
            onChangeText={v => { setDailyWage(v); setWageErr(''); }}
            keyboardType="numeric"
            error={wageErr}
            required
          />

        </View>

        {/* ── Status ─────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Status</Text>
        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>
                {isActive ? '✅  Active Member' : '⛔  Inactive Member'}
              </Text>
              <Text style={styles.toggleSub}>
                {isActive
                  ? 'Member appears in daily attendance list'
                  : 'Member is hidden from attendance list'}
              </Text>
            </View>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: COLORS.inputBorder, true: COLORS.primary }}
              thumbColor={COLORS.textWhite}
            />
          </View>
        </View>

        {/* ── Read-only info ─────────────────────────────────── */}
        <View style={styles.infoNote}>
          <Text style={styles.infoNoteIcon}>🔒</Text>
          <Text style={styles.infoNoteTxt}>
            Join code, Owner ID, and registration date are fixed and cannot be changed.
          </Text>
        </View>

        {/* ── Save button ────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.saveFab, (!hasChanges || saving) && { opacity: 0.55 }]}
          onPress={handleSave}
          disabled={saving || !hasChanges}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={hasChanges && !saving
              ? [COLORS.gradientStart, COLORS.gradientEnd]
              : [COLORS.inputBorder, COLORS.inputBorder]}
            style={styles.saveFabGrad}
          >
            {saving
              ? <ActivityIndicator color={COLORS.textWhite} />
              : <Text style={styles.saveFabTxt}>
                  {hasChanges ? '💾  Save Changes' : 'No Changes to Save'}
                </Text>
            }
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* ── Success Modal ─────────────────────────────────────── */}
      <AppModal
        visible={success}
        type="success"
        title="Member Updated!"
        message={`${name}'s details have been saved successfully.`}
        actions={[{
          label: 'Done',
          onPress: () => { setSuccess(false); navigation.goBack(); },
          variant: 'primary',
        }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: COLORS.gradientStart },
  centred: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: COLORS.screenBg },

  // ── Header ────────────────────────────────────────────────────
  header:      { paddingTop: 12, paddingBottom: 28, paddingHorizontal: SPACING.base },
  headerRow:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  backBtn:     { padding: SPACING.xs },
  headerTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  headerSub:   { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext, marginTop: 2 },

  saveBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.3)',
    minWidth: 56, alignItems: 'center',
  },
  saveBtnDisabled: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.1)' },
  saveTxt:         { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textWhite },
  saveTxtDisabled: { color: 'rgba(255,255,255,0.35)' },

  // ── Scroll ────────────────────────────────────────────────────
  scroll: {
    flex: 1, backgroundColor: COLORS.screenBg,
    borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'],
    marginTop: -RADIUS['2xl'],
  },
  scrollContent: { padding: SPACING.base, paddingBottom: 48 },

  sectionTitle: {
    fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted, marginBottom: SPACING.sm, marginTop: SPACING.lg,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },

  // ── Card ─────────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, gap: SPACING.md,
  },

  // ── Staff type chips ──────────────────────────────────────────
  chipRow:   { flexDirection: 'row', gap: SPACING.sm },
  typeChip: {
    flex: 1, alignItems: 'center', gap: SPACING.xs,
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    borderWidth: 1.5, borderColor: COLORS.cardBorder,
  },
  typeChipActive:  { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  typeIcon:        { fontSize: 20 },
  typeLabel:       { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textMuted },
  typeLabelActive: { color: COLORS.primary, fontWeight: FONT_WEIGHT.semibold as any },

  // ── Status toggle ─────────────────────────────────────────────
  toggleRow:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  toggleLabel: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  toggleSub:   { fontSize: FONT_SIZE.xs, color: COLORS.textMuted, marginTop: 3 },

  // ── Info note ─────────────────────────────────────────────────
  infoNote: {
    flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start',
    marginTop: SPACING.lg, backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md, padding: SPACING.md,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
  },
  infoNoteIcon: { fontSize: 14, marginTop: 1 },
  infoNoteTxt:  { flex: 1, fontSize: FONT_SIZE.xs, color: COLORS.textMuted },

  // ── Save FAB ──────────────────────────────────────────────────
  saveFab:    { marginTop: SPACING.xl, borderRadius: RADIUS.lg, overflow: 'hidden' },
  saveFabGrad: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  saveFabTxt:  { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
});

export default EditMemberDetails;
