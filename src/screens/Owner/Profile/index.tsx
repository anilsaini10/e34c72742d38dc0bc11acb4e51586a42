import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, Share, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {
  useAppDispatch, useAppSelector,
  selectCurrentUser, selectStaffList, selectAuthLoading, selectAuthError,
} from '../../../redux/hooks';
import {
  logoutRequest, updateProfileRequest, clearError,
} from '../../../redux/slices/authSlice';
import { Owner } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../../theme';
import AppModal from '../../../components/common/AppModal';
import GradientButton from '../../../components/common/GradientButton';
import VectorIcons from '../../../assets/VectorIcons';

// ── Types ─────────────────────────────────────────────────────
interface ProfileForm {
  name:        string;
  phone:       string;
  email:       string;
  companyName: string;
  address:     string;
}

// ── Helpers ───────────────────────────────────────────────────
const formatDate = (iso: string): string => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
};

const isValidPhone = (p: string) => /^\d{10}$/.test(p.trim());

// ── Inline edit field ─────────────────────────────────────────
interface FieldProps {
  label:         string;
  value:         string;
  onChangeText:  (v: string) => void;
  placeholder?:  string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  maxLength?:    number;
  multiline?:    boolean;
  warning?:      string;
  error?:        string;
  note?:         string;
}

const EditField = ({ label, value, onChangeText, placeholder, keyboardType = 'default',
  maxLength, multiline, warning, error, note }: FieldProps) => (
  <View style={fieldStyles.wrap}>
    <Text style={fieldStyles.label}>{label}</Text>
    <TextInput
      style={[
        fieldStyles.input,
        multiline && { height: 72, textAlignVertical: 'top', paddingTop: 10 },
        !!error   && { borderColor: COLORS.error },
        !!warning && { borderColor: COLORS.accent },
      ]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder ?? label}
      placeholderTextColor={COLORS.inputPlaceholder}
      keyboardType={keyboardType}
      maxLength={maxLength}
      multiline={multiline}
      autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
    />
    {!!warning && (
      <View style={fieldStyles.warningRow}>
        <Text style={fieldStyles.warningIcon}>{'⚠️'}</Text>
        <Text style={fieldStyles.warningTxt}>{warning}</Text>
      </View>
    )}
    {!!error && <Text style={fieldStyles.errorTxt}>{error}</Text>}
    {!!note && !warning && !error && <Text style={fieldStyles.noteTxt}>{note}</Text>}
  </View>
);

const fieldStyles = StyleSheet.create({
  wrap:       { marginBottom: SPACING.md },
  label:      { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textMuted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: COLORS.inputBg, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.inputBorder,
    paddingHorizontal: SPACING.md, height: 46,
    fontSize: FONT_SIZE.sm, color: COLORS.textPrimary,
  },
  warningRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 5 },
  warningIcon: { fontSize: 11, marginTop: 1 },
  warningTxt: { flex: 1, fontSize: FONT_SIZE.xs, color: COLORS.accent, lineHeight: 16 },
  errorTxt:   { fontSize: FONT_SIZE.xs, color: COLORS.error, marginTop: 4 },
  noteTxt:    { fontSize: FONT_SIZE.xs, color: COLORS.textMuted, marginTop: 4 },
});

// ── Main Component ────────────────────────────────────────────
const OwnerProfileScreen = () => {
  const dispatch  = useAppDispatch();
  const owner     = useAppSelector(selectCurrentUser) as Owner;
  const staffList = useAppSelector(selectStaffList);
  const loading   = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);

  const activeStaff = staffList.filter(s => s.isActive).length;
  const totalStaff  = staffList.length;
  const initials    = owner?.name
    ? owner.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // ── Edit mode state ──────────────────────────────────────────
  const [isEditing,      setIsEditing]      = useState(false);
  const [form,           setForm]           = useState<ProfileForm>({ name: '', phone: '', email: '', companyName: '', address: '' });
  const [nameErr,        setNameErr]        = useState('');
  const [phoneErr,       setPhoneErr]       = useState('');
  const [password,       setPassword]       = useState('');
  const [passErr,        setPassErr]        = useState('');
  const [saving,         setSaving]         = useState(false);
  const [showLogout,     setShowLogout]     = useState(false);

  const phoneChanged = form.phone.trim() !== (owner?.phone ?? '');

  // Detect saga completion
  useEffect(() => {
    if (saving && !loading) {
      setSaving(false);
      if (!authError) {
        // Success — exit edit mode
        setIsEditing(false);
        setPassword('');
      }
      // If authError, stay in edit mode and show error modal
    }
  }, [loading, saving, authError]);

  const startEditing = () => {
    setForm({
      name:        owner?.name        ?? '',
      phone:       owner?.phone       ?? '',
      email:       owner?.email       ?? '',
      companyName: owner?.companyName ?? '',
      address:     owner?.address     ?? '',
    });
    setNameErr('');
    setPhoneErr('');
    setPassErr('');
    setPassword('');
    dispatch(clearError());
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setPassword('');
    dispatch(clearError());
  };

  const validate = (): boolean => {
    let ok = true;
    if (!form.name.trim())        { setNameErr('Name is required');               ok = false; }
    else                            setNameErr('');
    if (!isValidPhone(form.phone)) { setPhoneErr('Enter a valid 10-digit number'); ok = false; }
    else                            setPhoneErr('');
    if (phoneChanged && !password.trim()) { setPassErr('Enter your current password to change phone'); ok = false; }
    else if (phoneChanged && password.length < 6)  { setPassErr('Password must be at least 6 characters'); ok = false; }
    else                            setPassErr('');
    return ok;
  };

  const handleSave = () => {
    if (!validate()) return;
    setSaving(true);
    dispatch(updateProfileRequest({
      updates: {
        name:        form.name.trim(),
        phone:       form.phone.trim(),
        email:       form.email.trim()       || undefined,
        companyName: form.companyName.trim() || undefined,
        address:     form.address.trim()     || undefined,
      },
      oldPhone: owner.phone,
      newPhone:  phoneChanged ? form.phone.trim() : undefined,
      password:  phoneChanged ? password          : undefined,
    }));
  };

  const set = (key: keyof ProfileForm) => (v: string) =>
    setForm(f => ({ ...f, [key]: v }));

  const hasChanges =
    form.name        !== (owner?.name        ?? '') ||
    form.phone       !== (owner?.phone       ?? '') ||
    form.email       !== (owner?.email       ?? '') ||
    form.companyName !== (owner?.companyName ?? '') ||
    form.address     !== (owner?.address     ?? '');

  // ── Render ───────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* ── Gradient Header ──────────────────────────────────── */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          style={styles.header}
        >
          {/* Top row: title or edit/cancel button */}
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>{isEditing ? 'Edit Profile' : 'My Profile'}</Text>
            {isEditing ? (
              <TouchableOpacity onPress={cancelEditing} style={styles.cancelBtn}>
                <Text style={styles.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
            ) : (
                  <TouchableOpacity onPress={startEditing} style={styles.editHeaderBtn}>
                    <Text style={styles.editHeaderIcon}>✏️</Text>
                    <Text style={styles.editHeaderTxt}>Edit</Text>
                  </TouchableOpacity>
            )}
          </View>

          {/* Avatar + name */}
          <View style={styles.avatarWrap}>
            <Text style={styles.avatarTxt}>{initials}</Text>
          </View>
          <Text style={styles.ownerName}>{owner?.name ?? 'Owner'}</Text>

          <View style={styles.tagRow}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleTxt}>{'👷 Owner / Contractor'}</Text>
            </View>
            {!!owner?.companyName && (
              <View style={styles.companyBadge}>
                <Text style={styles.companyTxt}>{'🏢 '}{owner.companyName}</Text>
              </View>
            )}
          </View>

          {/* Stats strip — only in view mode */}
          {!isEditing && (
            <View style={styles.statsStrip}>
              <View style={styles.statItem}>
                <Text style={styles.statN}>{totalStaff}</Text>
                <Text style={styles.statL}>Total Staff</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statN, { color: COLORS.attendancePresent }]}>{activeStaff}</Text>
                <Text style={styles.statL}>Active</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statN, { color: COLORS.attendanceAbsent }]}>{totalStaff - activeStaff}</Text>
                <Text style={styles.statL}>Inactive</Text>
              </View>
            </View>
          )}
        </LinearGradient>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {isEditing ? (
            /* ── Edit Form ─────────────────────────────────── */
            <View>
              <Text style={styles.sectionTitle}>Account Details</Text>
              <View style={styles.card}>
                <EditField
                  label="Full Name"
                  value={form.name}
                  onChangeText={v => { set('name')(v); setNameErr(''); }}
                  placeholder="Your full name"
                  error={nameErr}
                />
                <EditField
                  label="Phone Number  (Login Number)"
                  value={form.phone}
                  onChangeText={v => { set('phone')(v); setPhoneErr(''); setPassErr(''); }}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholder="10-digit phone"
                  error={phoneErr}
                  warning={phoneChanged
                    ? 'This is your login number. Changing it will update your Firebase account.'
                    : undefined}
                />

                {/* Password field — only shown when phone is being changed */}
                {phoneChanged && (
                  <View style={fieldStyles.wrap}>
                    <Text style={fieldStyles.label}>Current Password  (required to change phone)</Text>
                    <TextInput
                      style={[fieldStyles.input, !!passErr && { borderColor: COLORS.error }]}
                      value={password}
                      onChangeText={v => { setPassword(v); setPassErr(''); }}
                      placeholder="Your current password"
                      placeholderTextColor={COLORS.inputPlaceholder}
                      secureTextEntry
                      autoCapitalize="none"
                    />
                    {!!passErr && <Text style={fieldStyles.errorTxt}>{passErr}</Text>}
                    <Text style={fieldStyles.noteTxt}>
                      {'Required to verify your identity before the login number is changed.'}
                    </Text>
                  </View>
                )}

                <EditField
                  label="Email"
                  value={form.email}
                  onChangeText={set('email')}
                  keyboardType="email-address"
                  placeholder="contact@example.com (optional)"
                  note="Used for contact only, not for login."
                />
                <EditField
                  label="Company / Firm Name"
                  value={form.companyName}
                  onChangeText={set('companyName')}
                  placeholder="Optional"
                />
                <EditField
                  label="Address"
                  value={form.address}
                  onChangeText={set('address')}
                  placeholder="Your address (optional)"
                  multiline
                />
              </View>

              <GradientButton
                label="Save Changes"
                onPress={handleSave}
                loading={saving}
                disabled={!hasChanges}
                icon="💾"
                style={{ marginTop: SPACING.base }}
              />

              <TouchableOpacity style={styles.cancelBlock} onPress={cancelEditing}>
                <Text style={styles.cancelBlockTxt}>Discard Changes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* ── View Mode ─────────────────────────────────── */
            <View>
              <Text style={styles.sectionTitle}>Account Info</Text>
              <View style={styles.card}>
                {[
                  { icon: '📱', label: 'Phone',         value: owner?.phone        ?? '—' },
                  { icon: '📧', label: 'Email',         value: owner?.email        ?? 'Not set' },
                  { icon: '🏢', label: 'Company',       value: owner?.companyName  ?? 'Not set' },
                  { icon: '📍', label: 'Address',       value: owner?.address      ?? 'Not set' },
                  { icon: '📅', label: 'Member Since',  value: formatDate(owner?.createdAt) },
                ].map((row, idx, arr) => (
                  <View
                    key={row.label}
                    style={[styles.infoRow, idx < arr.length - 1 && styles.infoRowBorder]}
                  >
                    <Text style={styles.infoIcon}>{row.icon}</Text>
                    <Text style={styles.infoLabel}>{row.label}</Text>
                    <Text
                      style={[
                        styles.infoValue,
                        row.value === 'Not set' && { color: COLORS.textMuted, fontStyle: 'italic' },
                      ]}
                      numberOfLines={1}
                    >
                      {row.value}
                    </Text>
                  </View>
                ))}
              </View>

              {/* ── App Section ──────────────────────────────── */}
              <Text style={styles.sectionTitle}>App</Text>
              <View style={styles.card}>
                {[
                  {
                    icon: '📲', label: 'Share App', value: undefined,
                    onPress: () => Share.share({
                      message: 'Join me on FieldBook — attendance & salary manager for contractors.\n\nDownload: https://play.google.com/store/apps/details?id=com.fieldbook',
                    }),
                  },
                  { icon: 'ℹ️', label: 'App Version', value: '1.0.0', onPress: undefined },
                ].map((item, idx, arr) => (
                  <TouchableOpacity
                    key={item.label}
                    style={[styles.actionRow, idx < arr.length - 1 && styles.infoRowBorder]}
                    onPress={item.onPress}
                    activeOpacity={item.onPress ? 0.7 : 1}
                  >
                    <Text style={styles.infoIcon}>{item.icon}</Text>
                    <Text style={[styles.infoLabel, { flex: 1, color: COLORS.textPrimary }]}>{item.label}</Text>
                    {item.value
                      ? <Text style={styles.infoValue}>{item.value}</Text>
                      : <Text style={styles.chevron}>{'›'}</Text>
                    }
                  </TouchableOpacity>
                ))}
              </View>


              {/* <Text style={styles.footerTxt}>{'FieldBook · Built for contractors'}</Text> */}
            </View>
          )}
        </ScrollView>

        {/* ── Logout ───────────────────────────────────── */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => setShowLogout(true)}
          activeOpacity={0.8}
        >
          <VectorIcons.AntDesignIcon name='logout' color={COLORS.red} size={20} />
          <Text style={styles.logoutTxt}>Logout</Text>
        </TouchableOpacity>

      </KeyboardAvoidingView>

      {/* ── Logout Confirmation ───────────────────────────────── */}
      <AppModal
        visible={showLogout}
        type="warning"
        title="Logout?"
        message="You will need to login again to access your account."
        actions={[
          { label: 'Cancel', onPress: () => setShowLogout(false), variant: 'ghost' },
          { label: 'Logout', onPress: () => { setShowLogout(false); dispatch(logoutRequest()); }, variant: 'danger' },
        ]}
      />

      {/* ── Profile Save Error ────────────────────────────────── */}
      <AppModal
        visible={!!authError && isEditing}
        type="error"
        title="Update Failed"
        message={authError ?? ''}
        actions={[{ label: 'OK', onPress: () => dispatch(clearError()), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gradientStart },

  // ── Header ────────────────────────────────────────────────────
  header: {
    paddingTop: 16, paddingBottom: 28,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center', gap: SPACING.sm,
  },
  headerTop: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', width: '100%', marginBottom: SPACING.xs,
  },
  headerTitle: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textWhite },

  editHeaderBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.25)' },
  editHeaderIcon: { fontSize: 13 },
  editHeaderTxt:  { fontSize: FONT_SIZE.xs, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.medium as any },

  cancelBtn: { paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  cancelTxt: { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },

  avatarWrap: {
    width: 72, height: 72, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2.5, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  avatarTxt:   { fontSize: FONT_SIZE['4xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  ownerName:   { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite },

  tagRow:      { flexDirection: 'row', gap: SPACING.xs, flexWrap: 'wrap', justifyContent: 'center' },
  roleBadge:   { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  roleTxt:     { fontSize: FONT_SIZE.xs, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.medium as any },
  companyBadge:{ backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.2)' },
  companyTxt:  { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext },

  // ── Stats ─────────────────────────────────────────────────────
  statsStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)',
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.xl,
    marginTop: SPACING.xs, gap: SPACING.xl,
  },
  statItem:    { alignItems: 'center', gap: 2 },
  statN:       { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  statL:       { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext },
  statDivider: { width: 0.5, height: 32, backgroundColor: 'rgba(255,255,255,0.2)' },

  // ── Scroll body ───────────────────────────────────────────────
  scroll:        { 
    flex: 1, backgroundColor: COLORS.screenBg,
     borderTopLeftRadius: RADIUS['2xl'], 
    borderTopRightRadius: RADIUS['2xl'],
    marginTop: -RADIUS['2xl'] ,
  
  },
  scrollContent: { padding: SPACING.base, paddingBottom: 40 },

  sectionTitle: {
    fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted, marginBottom: SPACING.sm, marginTop: SPACING.lg,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },

  // ── Card ──────────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder, overflow: 'hidden',
    padding: SPACING.base,
  },

  // ── Info rows (view mode) ─────────────────────────────────────
  infoRow:       { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: 12 },
  infoRowBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.divider },
  infoIcon:      { fontSize: 16, width: 24, textAlign: 'center' },
  infoLabel:     { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, width: 96 },
  infoValue:     { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textPrimary, textAlign: 'right' },

  // ── Action rows ───────────────────────────────────────────────
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: 12 },
  chevron:   { fontSize: FONT_SIZE.xl, color: COLORS.textMuted },

  // ── Edit form bottom actions ──────────────────────────────────
  cancelBlock:    { alignItems: 'center', marginTop: SPACING.base },
  cancelBlockTxt: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },

  // ── Logout ───────────────────────────────────────────────────
  logoutBtn: {
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    gap: SPACING.sm, 
    marginTop: SPACING.xl,
    backgroundColor: COLORS.errorBg, 
    borderRadius: RADIUS.lg,
    borderWidth: 1, 
    borderColor: '#F5C6C8', 
    paddingVertical: 7,
    position:'absolute',
    bottom:10,
    alignSelf:'center',
    width:150
  },
  logoutIcon: { fontSize: 18 },
  logoutTxt:  { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.error },

  footerTxt: { textAlign: 'center', marginTop: SPACING.xl, fontSize: FONT_SIZE.xs, color: COLORS.textMuted },
});

export default OwnerProfileScreen;
