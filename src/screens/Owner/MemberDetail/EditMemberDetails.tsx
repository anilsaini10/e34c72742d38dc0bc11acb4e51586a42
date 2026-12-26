import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar, Image, Alert,
  TouchableOpacity, Switch, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { MemberType, PaymentType, StaffMember } from '../../../types';
import { OwnerDB, StaffDB, MemberTypeDB } from '../../../services/local/database';
import { pickImage, getImageUri } from '../../../utils/imageUtils';
import VectorIcons from '../../../assets/VectorIcons';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import AppInput from '../../../components/common/AppInput';
import { useToast } from '../../../components/common/Toast';
import AppIcon from '../../../components/common/AppIcon';

const EditMemberDetails = ({ navigation, route }: any) => {
  const { memberId } = route.params ?? {};

  const [member, setMember] = useState<StaffMember | null>(null);
  const [loading, setLoading] = useState(true);

  const [name,         setName]         = useState('');
  const [phone,        setPhone]        = useState('');
  const [memberTypes,  setMemberTypes]  = useState<MemberType[]>([]);
  const [staffType,    setStaffType]    = useState('labour');
  const [paymentType,  setPaymentType]  = useState<PaymentType>('daily');
  const [profileImage, setProfileImage] = useState('');
  const [dailyWage,    setDailyWage]    = useState('');
  const [isActive,     setIsActive]     = useState(true);

  const { showToast } = useToast();
  const [saving,  setSaving]  = useState(false);
  const [nameErr, setNameErr] = useState('');
  const [wageErr, setWageErr] = useState('');
  const [imgError, setImgError] = useState(false);

  useFocusEffect(useCallback(() => {
    const o = OwnerDB.get();
    if (!o) { setLoading(false); return; }
    const allStaff = StaffDB.getByOwner(o.id);
    const m = allStaff.find(s => s.id === memberId) ?? null;
    setMember(m);
    if (m) {
      setName(m.name);
      setPhone(m.phone ?? '');
      setStaffType(m.staffType ?? 'labour');
      setPaymentType(m.paymentType ?? 'daily');
      setProfileImage(m.profileImage ?? '');
      setDailyWage(String(m.dailyWage));
      setIsActive(m.isActive);
    }
    setMemberTypes(MemberTypeDB.getAll());
    setLoading(false);
  }, [memberId]));

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centred}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!member) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centred}>
          <AppIcon name="search" size={36} color={COLORS.textMuted} />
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
    try {
      StaffDB.update(memberId, {
        name:         name.trim(),
        phone:        phone.trim(),
        staffType,
        dailyWage:    Number(dailyWage),
        paymentType,
        isActive,
        profileImage: profileImage || undefined,
      });
      showToast(`${name}'s details updated`, 'success');
      navigation.goBack();
    } catch {
      showToast('Failed to update member', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePickImage = () => {
    Alert.alert('Profile Photo', 'Choose source', [
      { text: 'Camera',  onPress: async () => { const b = await pickImage('camera');  if (b) setProfileImage(b); } },
      { text: 'Gallery', onPress: async () => { const b = await pickImage('gallery'); if (b) setProfileImage(b); } },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const wageLabel = paymentType === 'weekly' ? 'Weekly Wage (₹)' : paymentType === 'monthly' ? 'Monthly Salary (₹)' : 'Daily Wage (₹)';

  const hasChanges =
    name         !== member.name              ||
    phone        !== member.phone             ||
    staffType    !== member.staffType         ||
    dailyWage    !== String(member.dailyWage) ||
    paymentType  !== (member.paymentType ?? 'daily') ||
    profileImage !== (member.profileImage ?? '') ||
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

          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8} style={styles.avatarWrap}>
            {profileImage && !imgError ? (
              <Image source={{ uri: getImageUri(profileImage) }} style={styles.avatarImg} onError={() => setImgError(true)} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>{member.name.charAt(0).toUpperCase()}</Text>
              </View>
            )}
            <View style={styles.avatarCameraBadge}>
              <VectorIcons.Feather name="camera" size={10} color={COLORS.textWhite} />
            </View>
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
            icon="user"
            placeholder="Enter member name"
            value={name}
            onChangeText={v => { setName(v); setNameErr(''); }}
            error={nameErr}
            required
          />
          <AppInput
            label="Phone Number"
            icon="smartphone"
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
          {memberTypes.map(t => (
            <TouchableOpacity
              key={t.id}
              style={[styles.typeChip, staffType === t.name && styles.typeChipActive]}
              onPress={() => setStaffType(t.name)}
              activeOpacity={0.8}
            >
              <AppIcon name={(t.icon || 'hard-hat') as any} size={20} color={staffType === t.name ? COLORS.primary : COLORS.textMuted} />
              <Text style={[styles.typeLabel, staffType === t.name && styles.typeLabelActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Pay ────────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Pay</Text>
        <View style={styles.card}>
          <View style={styles.payTypeRow}>
            {(['daily', 'weekly', 'monthly'] as PaymentType[]).map(pt => (
              <TouchableOpacity
                key={pt}
                style={[styles.payTypeChip, paymentType === pt && styles.payTypeChipActive]}
                onPress={() => setPaymentType(pt)}
                activeOpacity={0.8}
              >
                <Text style={[styles.payTypeLabel, paymentType === pt && styles.payTypeLabelActive]}>
                  {pt.charAt(0).toUpperCase() + pt.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <AppInput
            label={wageLabel}
            icon="indian-rupee"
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
                {isActive ? 'Active Member' : 'Inactive Member'}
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
          <AppIcon name="lock" size={14} color={COLORS.textMuted} />
          <Text style={styles.infoNoteTxt}>
            Registration date is fixed and cannot be changed.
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
                  {hasChanges ? 'Save Changes' : 'No Changes to Save'}
                </Text>
            }
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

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

  // ── Avatar ────────────────────────────────────────────────────
  avatarWrap:     { width: 44, height: 44 },
  avatarImg:      { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)' },
  avatarFallback: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  avatarInitial:  { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  avatarCameraBadge: {
    position: 'absolute', bottom: -2, right: -2,
    backgroundColor: COLORS.primary, borderRadius: 10, width: 18, height: 18,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.gradientStart,
  },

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

  // ── Payment type chips ─────────────────────────────────────────
  payTypeRow:   { flexDirection: 'row', gap: SPACING.sm },
  payTypeChip: {
    flex: 1, alignItems: 'center', paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.screenBg,
  },
  payTypeChipActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  payTypeLabel:       { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textMuted },
  payTypeLabelActive: { color: COLORS.primary, fontWeight: FONT_WEIGHT.semibold as any },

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
