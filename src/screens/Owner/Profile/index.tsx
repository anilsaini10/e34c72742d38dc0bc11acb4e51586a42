import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar, Image,
  TouchableOpacity, Share, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  useAppDispatch, useAppSelector,
  selectCurrentUser, selectAuthLoading, selectAuthError,
} from '../../../redux/hooks';
import {
  logoutRequest, updateProfileRequest, clearError,
} from '../../../redux/slices/authSlice';
import { Owner, StaffMember } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../../theme';
import AppModal from '../../../components/common/AppModal';
import GradientButton from '../../../components/common/GradientButton';
import VectorIcons from '../../../assets/VectorIcons';
import { useToast } from '../../../components/common/Toast';
import { pickImage, getImageUri } from '../../../utils/imageUtils';
import AppIcon from '../../../components/common/AppIcon';
import { resetAllExceptOwner, OwnerDB, StaffDB } from '../../../services/local/database';

interface ProfileForm {
  name:        string;
  phone:       string;
  email:       string;
  companyName: string;
  address:     string;
}

const formatDate = (iso: string): string => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
};

interface FieldProps {
  label: string; value: string; onChangeText: (v: string) => void;
  placeholder?: string; keyboardType?: 'default' | 'phone-pad' | 'email-address';
  maxLength?: number; multiline?: boolean; error?: string;
}

const EditField = ({ label, value, onChangeText, placeholder, keyboardType = 'default',
  maxLength, multiline, error }: FieldProps) => (
  <View style={fieldStyles.wrap}>
    <Text style={fieldStyles.label}>{label}</Text>
    <TextInput
      style={[fieldStyles.input, multiline && { height: 72, textAlignVertical: 'top', paddingTop: 10 }, !!error && { borderColor: COLORS.error }]}
      value={value} onChangeText={onChangeText} placeholder={placeholder ?? label}
      placeholderTextColor={COLORS.inputPlaceholder} keyboardType={keyboardType}
      maxLength={maxLength} multiline={multiline}
      autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
    />
    {!!error && <Text style={fieldStyles.errorTxt}>{error}</Text>}
  </View>
);

const fieldStyles = StyleSheet.create({
  wrap:     { marginBottom: SPACING.md },
  label:    { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textMuted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input:    { backgroundColor: COLORS.inputBg, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.inputBorder, paddingHorizontal: SPACING.md, height: 46, fontSize: FONT_SIZE.sm, color: COLORS.textPrimary },
  errorTxt: { fontSize: FONT_SIZE.xs, color: COLORS.error, marginTop: 4 },
});

const OwnerProfileScreen = () => {
  const dispatch  = useAppDispatch();
  const { showToast } = useToast();
  const owner     = useAppSelector(selectCurrentUser) as Owner;
  const loading   = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);

  const [staffList, setStaffList] = useState<StaffMember[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (owner?.id) setStaffList(StaffDB.getByOwner(owner.id));
    }, [owner?.id]),
  );

  const activeStaff = staffList.filter(s => s.isActive).length;
  const totalStaff  = staffList.length;
  const initials    = owner?.name
    ? owner.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const [isEditing,  setIsEditing]  = useState(false);
  const [form,       setForm]       = useState<ProfileForm>({ name: '', phone: '', email: '', companyName: '', address: '' });
  const [nameErr,    setNameErr]    = useState('');
  const [saving,     setSaving]     = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [imgError, setImgError]  = useState(false);

  useEffect(() => {
    if (saving && !loading) {
      setSaving(false);
      if (!authError) {
        setIsEditing(false);
        showToast('Profile updated successfully', 'success');
      }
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
    dispatch(clearError());
    setIsEditing(true);
  };

  const cancelEditing = () => { setIsEditing(false); dispatch(clearError()); };

  const handleSave = () => {
    if (!form.name.trim()) { setNameErr('Name is required'); return; }
    setNameErr('');
    setSaving(true);
    dispatch(updateProfileRequest({
      updates: {
        name:        form.name.trim(),
        phone:       form.phone.trim(),
        email:       form.email.trim()       || undefined,
        companyName: form.companyName.trim() || undefined,
        address:     form.address.trim()     || undefined,
      },
    }));
  };

  const set = (key: keyof ProfileForm) => (v: string) => setForm(f => ({ ...f, [key]: v }));

  const hasChanges =
    form.name !== (owner?.name ?? '') || form.phone !== (owner?.phone ?? '') ||
    form.email !== (owner?.email ?? '') || form.companyName !== (owner?.companyName ?? '') ||
    form.address !== (owner?.address ?? '');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>{isEditing ? 'Edit Profile' : 'My Profile'}</Text>
            {isEditing ? (
              <TouchableOpacity onPress={cancelEditing} style={styles.cancelBtn}>
                <Text style={styles.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={startEditing} style={styles.editHeaderBtn}>
                <AppIcon name="pencil" size={13} color={COLORS.textWhite} />
                <Text style={styles.editHeaderTxt}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.avatarWrap}
            onPress={async () => {
              Alert.alert('Profile Photo', 'Choose source', [
                { text: 'Camera', onPress: async () => {
                  const base64 = await pickImage('camera');
                  if (base64) {
                    setSaving(true);
                    dispatch(updateProfileRequest({ updates: { profileImage: base64 } }));
                  }
                }},
                { text: 'Gallery', onPress: async () => {
                  const base64 = await pickImage('gallery');
                  if (base64) {
                    setSaving(true);
                    dispatch(updateProfileRequest({ updates: { profileImage: base64 } }));
                  }
                }},
                { text: 'Cancel', style: 'cancel' },
              ]);
            }}
            activeOpacity={0.7}
          >
            {owner?.profileImage && !imgError ? (
              <Image source={{ uri: getImageUri(owner.profileImage) }} style={styles.avatarImg} onError={() => setImgError(true)} />
            ) : (
              <Text style={styles.avatarTxt}>{initials}</Text>
            )}
            <View style={styles.avatarCameraBadge}>
              <AppIcon name="camera" size={12} color={COLORS.textWhite} />
            </View>
          </TouchableOpacity>
          <Text style={styles.ownerName}>{owner?.name ?? 'Owner'}</Text>

          <View style={styles.tagRow}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleTxt}>{'Owner / Contractor'}</Text>
            </View>
            {!!owner?.companyName && (
              <View style={styles.companyBadge}>
                <Text style={styles.companyTxt}>{owner.companyName}</Text>
              </View>
            )}
          </View>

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

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {isEditing ? (
            <View>
              <Text style={styles.sectionTitle}>Account Details</Text>
              <View style={styles.card}>
                <EditField label="Full Name" value={form.name} onChangeText={v => { set('name')(v); setNameErr(''); }} placeholder="Your full name" error={nameErr} />
                <EditField label="Phone Number" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" maxLength={10} placeholder="10-digit phone (optional)" />
                <EditField label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" placeholder="contact@example.com (optional)" />
                <EditField label="Company / Firm Name" value={form.companyName} onChangeText={set('companyName')} placeholder="Optional" />
                <EditField label="Address" value={form.address} onChangeText={set('address')} placeholder="Your address (optional)" multiline />
              </View>
              <GradientButton label="Save Changes" onPress={handleSave} loading={saving} disabled={!hasChanges} icon="save" style={{ marginTop: SPACING.base }} />
              <TouchableOpacity style={styles.cancelBlock} onPress={cancelEditing}>
                <Text style={styles.cancelBlockTxt}>Discard Changes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={styles.sectionTitle}>Account Info</Text>
              <View style={styles.card}>
                {[
                  { icon: 'smartphone' as const, label: 'Phone',        value: owner?.phone       ?? '—' },
                  { icon: 'mail' as const,       label: 'Email',        value: owner?.email       ?? 'Not set' },
                  { icon: 'building' as const,   label: 'Company',      value: owner?.companyName ?? 'Not set' },
                  { icon: 'map-pin' as const,    label: 'Address',      value: owner?.address     ?? 'Not set' },
                  { icon: 'calendar' as const,   label: 'Member Since', value: formatDate(owner?.createdAt) },
                ].map((row, idx, arr) => (
                  <View key={row.label} style={[styles.infoRow, idx < arr.length - 1 && styles.infoRowBorder]}>
                    <AppIcon name={row.icon} size={16} color={COLORS.textMuted} />
                    <Text style={styles.infoLabel}>{row.label}</Text>
                    <Text style={[styles.infoValue, row.value === 'Not set' && { color: COLORS.textMuted, fontStyle: 'italic' }]} numberOfLines={1}>{row.value}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.sectionTitle}>App</Text>
              <View style={styles.card}>
                {[
                  { icon: 'share' as const,  label: 'Share App', value: undefined, onPress: () => Share.share({ message: 'Join me on FieldBook — attendance & salary manager for contractors.' }) },
                  { icon: 'save' as const,   label: 'Storage',   value: 'Local (Offline)', onPress: undefined },
                  { icon: 'info' as const,   label: 'Version',   value: '1.0.0', onPress: undefined },
                ].map((item, idx, arr) => (
                  <TouchableOpacity key={item.label} style={[styles.actionRow, idx < arr.length - 1 && styles.infoRowBorder]} onPress={item.onPress} activeOpacity={item.onPress ? 0.7 : 1}>
                    <AppIcon name={item.icon} size={16} color={COLORS.textMuted} />
                    <Text style={[styles.infoLabel, { flex: 1, color: COLORS.textPrimary }]}>{item.label}</Text>
                    {item.value ? <Text style={styles.infoValue}>{item.value}</Text> : <Text style={styles.chevron}>{'›'}</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Reset App button */}
          {!isEditing && (
            <TouchableOpacity style={styles.resetBtn} onPress={() => setShowReset(true)} activeOpacity={0.8}>
              <VectorIcons.AntDesignIcon name="warning" color={COLORS.error} size={18} />
              <Text style={styles.resetTxt}>Reset App</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <AppModal visible={showReset} type="warning" title="Reset App Data?"
        message={"All staff members, attendance records, advance payments and custom roles will be permanently deleted from this device.\n\nYour profile information will be kept.\n\nThis action cannot be undone."}
        actions={[
          { label: 'Cancel', onPress: () => setShowReset(false), variant: 'ghost' },
          { label: 'Yes, Reset All Data', onPress: () => {
            setShowReset(false);
            resetAllExceptOwner();
            showToast('All data has been reset', 'success');
            dispatch(logoutRequest());
          }, variant: 'danger' },
        ]}
      />

      <AppModal visible={!!authError && isEditing} type="error" title="Update Failed" message={authError ?? ''}
        actions={[{ label: 'OK', onPress: () => dispatch(clearError()), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: { paddingTop: 16, paddingBottom: 28, paddingHorizontal: SPACING.xl, alignItems: 'center', gap: SPACING.sm },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: SPACING.xs },
  headerTitle: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textWhite },
  editHeaderBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.25)' },
  editHeaderIcon: { fontSize: 13 },
  editHeaderTxt:  { fontSize: FONT_SIZE.xs, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.medium as any },
  cancelBtn: { paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  cancelTxt: { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  avatarWrap: { width: 72, height: 72, borderRadius: RADIUS.full, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 2.5, borderColor: COLORS.avatarBorder, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xs },
  avatarTxt:   { fontSize: FONT_SIZE['4xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  avatarImg:   { width: 72, height: 72, borderRadius: RADIUS.full },
  avatarCameraBadge: { position: 'absolute' as const, bottom: 0, right: 0, backgroundColor: COLORS.primary, borderRadius: RADIUS.full, width: 22, height: 22, alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 1.5, borderColor: COLORS.textWhite },
  ownerName:   { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite },
  tagRow:      { flexDirection: 'row', gap: SPACING.xs, flexWrap: 'wrap', justifyContent: 'center' },
  roleBadge:   { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4 },
  roleTxt:     { fontSize: FONT_SIZE.xs, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.medium as any },
  companyBadge:{ backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.2)' },
  companyTxt:  { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext },
  statsStrip:  { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: RADIUS.xl, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)', paddingVertical: SPACING.sm, paddingHorizontal: SPACING.xl, marginTop: SPACING.xs, gap: SPACING.xl },
  statItem:    { alignItems: 'center', gap: 2 },
  statN:       { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  statL:       { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext },
  statDivider: { width: 0.5, height: 32, backgroundColor: 'rgba(255,255,255,0.2)' },
  scroll:        { flex: 1, backgroundColor: COLORS.screenBg, borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'], marginTop: -RADIUS['2xl'] },
  scrollContent: { padding: SPACING.base, paddingBottom: 40 },
  sectionTitle:  { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textMuted, marginBottom: SPACING.sm, marginTop: SPACING.lg, textTransform: 'uppercase', letterSpacing: 0.8 },
  card:          { backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg, borderWidth: 0.5, borderColor: COLORS.cardBorder, overflow: 'hidden', padding: SPACING.base },
  infoRow:       { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: 12 },
  infoRowBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.divider },
  infoIcon:      { fontSize: 16, width: 24, textAlign: 'center' },
  infoLabel:     { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, width: 96 },
  infoValue:     { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textPrimary, textAlign: 'right' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: 12 },
  chevron:   { fontSize: FONT_SIZE.xl, color: COLORS.textMuted },
  cancelBlock:    { alignItems: 'center', marginTop: SPACING.base },
  cancelBlockTxt: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: COLORS.errorBg, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.error, paddingVertical: 12, marginTop: SPACING['2xl'], marginBottom: SPACING.base },
  resetTxt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.error },
});

export default OwnerProfileScreen;
