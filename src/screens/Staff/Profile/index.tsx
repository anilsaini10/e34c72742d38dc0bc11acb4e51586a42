import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, Share, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useAppDispatch, useAppSelector, selectCurrentUser } from '../../../redux/hooks';
import { logoutRequest } from '../../../redux/slices/authSlice';
import { Owner, StaffMember } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../../theme';
import { getUserByUid } from '../../../services/firebase/firestoreService';
import AppModal from '../../../components/common/AppModal';
import VectorIcons from '../../../assets/VectorIcons';

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const STAFF_TYPE_ICON: Record<string, string> = {
  labour:     '👷',
  mistri:     '🔨',
  supervisor: '📋',
};

const formatDate = (iso: string): string => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch { return iso; }
};

// ─────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────
const StaffProfileScreen = () => {
  const dispatch = useAppDispatch();
  const staff    = useAppSelector(selectCurrentUser) as StaffMember;

  const [showLogout, setShowLogout] = useState(false);
  const [owner,      setOwner]      = useState<Owner | null>(null);

  useEffect(() => {
    if (!staff?.ownerId) return;
    getUserByUid(staff.ownerId)
      .then(user => { if (user?.role === 'owner') setOwner(user as Owner); })
      .catch(() => {});
  }, [staff?.ownerId]);

  const initials = staff?.name
    ? staff.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'S';

  const weeklyOffName = DAY_NAMES[staff?.weeklyOffDay ?? 0] ?? 'Sunday';
  const typeIcon      = STAFF_TYPE_ICON[staff?.staffType ?? 'labour'] ?? '👷';

  const handleShareCode = () => {
    Share.share({
      message: `Hi! My FieldBook join code is: *${staff?.joinCode}*\n\nOwner can use this code to add me in the app.`,
    });
  };

  const handleShareApp = () => {
    Share.share({
      message: 'Join me on FieldBook — attendance & salary manager for contractors.\n\nDownload: https://play.google.com/store/apps/details?id=com.fieldbook',
    });
  };

  const handleCallOwner = () => {
    if (!owner?.phone) return;
    Linking.openURL(`tel:${owner.phone}`);
  };

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      {/* ══ Gradient Header ════════════════════════════════════ */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
        style={styles.header}
      >
        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarTxt}>{initials}</Text>
        </View>

        {/* Name + role badges */}
        <Text style={styles.staffName}>{staff?.name ?? 'Staff'}</Text>

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeTxt}>{typeIcon}{'  '}{(staff?.staffType ?? 'labour')}</Text>
          </View>
          <View style={[
            styles.badge,
            staff?.isActive
              ? { backgroundColor: COLORS.attendancePresentBg }
              : { backgroundColor: COLORS.attendanceAbsentBg },
          ]}>
            <Text style={[
              styles.badgeTxt,
              { color: staff?.isActive ? COLORS.attendancePresent : COLORS.attendanceAbsent },
            ]}>
              {staff?.isActive ? '● Active' : '● Inactive'}
            </Text>
          </View>
        </View>

        {/* Join code — tap to share */}
        <TouchableOpacity style={styles.joinCodeCard} onPress={handleShareCode} activeOpacity={0.8}>
          <View style={{ flex: 1 }}>
            <Text style={styles.joinCodeLabel}>{'JOIN CODE'}</Text>
            <Text style={styles.joinCodeValue}>{staff?.joinCode ?? '------'}</Text>
            <Text style={styles.joinCodeSub}>{'Tap to share  →'}</Text>
          </View>
          <Text style={{ fontSize: 28 }}>{'📤'}</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* ══ Scroll Body ════════════════════════════════════════ */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Work Details ──────────────────────────────────── */}
        <Text style={styles.sectionTitle}>{'Work Details'}</Text>
        <View style={styles.card}>
          {([
            { icon: '📱', label: 'Phone',       value: staff?.phone ?? '—' },
            { icon: '💼', label: 'Role',         value: `${(staff?.staffType ?? '').replace('_', ' ')}` },
            { icon: '💰', label: 'Daily Wage',   value: `₹${staff?.dailyWage ?? 0} per day` },
            // { icon: '📅', label: 'Weekly Off',   value: weeklyOffName },
            { icon: '🏗️', label: 'Site',        value: staff?.siteId ?? 'Not assigned' },
            { icon: '🗓️', label: 'Member Since', value: formatDate(staff?.createdAt ?? '') },
          ] as const).map((row, idx, arr) => (
            <View
              key={row.label}
              style={[
                styles.detailRow,
                idx < arr.length - 1 && styles.detailRowBorder,
              ]}
            >
              <Text style={styles.detailIcon}>{row.icon}</Text>
              <Text style={styles.detailLabel}>{row.label}</Text>
              <Text
                style={[
                  styles.detailValue,
                  row.value === 'Not assigned' && styles.mutedItalic,
                ]}
                numberOfLines={1}
              >
                {row.value}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Owner / Contractor ───────────────────────────── */}
        <Text style={styles.sectionTitle}>{'Your Contractor'}</Text>
        <View style={styles.card}>
          {/* Owner identity row */}
          <View style={styles.ownerRow}>
            <View style={styles.ownerAvatar}>
              <Text style={styles.ownerAvatarTxt}>
                {owner?.name ? owner.name.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ownerName}>{owner?.name ?? 'Loading…'}</Text>
              {!!owner?.companyName && (
                <Text style={styles.ownerCompany}>{'🏢  '}{owner.companyName}</Text>
              )}
            </View>
            {/* Call button */}
            {!!owner?.phone && (
              <TouchableOpacity
                style={styles.callBtn}
                onPress={handleCallOwner}
                activeOpacity={0.8}
              >
                <Text style={styles.callBtnIcon}>{'📞'}</Text>
                <Text style={styles.callBtnTxt}>{'Call'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Phone row */}
          {!!owner?.phone && (
            <View style={[styles.detailRow, styles.detailRowBorder, { borderTopWidth: 0.5, borderTopColor: COLORS.divider }]}>
              <Text style={styles.detailIcon}>{'📱'}</Text>
              <Text style={styles.detailLabel}>{'Phone'}</Text>
              <TouchableOpacity onPress={handleCallOwner} activeOpacity={0.7}>
                <Text style={[styles.detailValue, { color: COLORS.primary, textDecorationLine: 'underline' }]}>
                  {owner.phone}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ── Read-only notice ─────────────────────────────── */}
        <View style={styles.noticeCard}>
          <Text style={{ fontSize: 20 }}>{'ℹ️'}</Text>
          <Text style={styles.noticeTxt}>
            {'Profile details are managed by your owner / contractor. Contact them to update your information.'}
          </Text>
        </View>

        {/* ── App ──────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>{'App'}</Text>
        <View style={styles.card}>
          {([
            { icon: '📲', label: 'Share App',   value: undefined,  onPress: handleShareApp },
            { icon: 'ℹ️', label: 'App Version', value: '1.0.0',    onPress: undefined },
          ] as const).map((item, idx, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.actionRow, idx < arr.length - 1 && styles.detailRowBorder]}
              onPress={item.onPress}
              activeOpacity={item.onPress ? 0.7 : 1}
            >
              <Text style={styles.detailIcon}>{item.icon}</Text>
              <Text style={[styles.detailLabel, { flex: 1, color: COLORS.textPrimary, width: 'auto' }]}>
                {item.label}
              </Text>
              {item.value
                ? <Text style={styles.detailValue}>{item.value}</Text>
                : <Text style={styles.chevron}>{'›'}</Text>
              }
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* ══ Logout Button (fixed bottom) ════════════════════════ */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => setShowLogout(true)}
        activeOpacity={0.8}
      >
        <VectorIcons.AntDesignIcon name="logout" color={COLORS.error} size={18} />
        <Text style={styles.logoutTxt}>{'Logout'}</Text>
      </TouchableOpacity>

      {/* ── Logout Confirmation ─────────────────────────────── */}
      <AppModal
        visible={showLogout}
        type="warning"
        title="Logout?"
        message="You will need to login again to access your account."
        actions={[
          { label: 'Cancel', onPress: () => setShowLogout(false), variant: 'ghost'  },
          { label: 'Logout', onPress: () => { setShowLogout(false); dispatch(logoutRequest()); }, variant: 'danger' },
        ]}
      />
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gradientStart },

  // ── Header ──────────────────────────────────────────────────
  header: {
    paddingTop: 20, paddingBottom: 32,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center', gap: SPACING.sm,
  },

  avatarWrap: {
    width: 80, height: 80, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 3, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  avatarTxt: { fontSize: 32, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  staffName: { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite },

  badgeRow: { flexDirection: 'row', gap: SPACING.xs, flexWrap: 'wrap', justifyContent: 'center' },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: 4,
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.22)',
  },
  badgeTxt: {
    fontSize: FONT_SIZE.xs, color: COLORS.textWhite,
    fontWeight: FONT_WEIGHT.medium as any, textTransform: 'capitalize',
  },

  joinCodeCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    marginTop: SPACING.sm, width: '100%',
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.statCardBorder,
    padding: SPACING.md,
  },
  joinCodeLabel: { fontSize: 9, color: COLORS.headerSubtext, letterSpacing: 1.5, marginBottom: 4 },
  joinCodeValue: { fontSize: 30, fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite, letterSpacing: 7 },
  joinCodeSub:   { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext, marginTop: 4 },

  // ── Scroll body ──────────────────────────────────────────────
  scroll: {
    flex: 1, backgroundColor: COLORS.screenBg,
    borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'],
    marginTop: -SPACING.lg,
  },
  scrollContent: { padding: SPACING.base, paddingBottom: 40 },

  sectionTitle: {
    fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.9,
    marginBottom: SPACING.sm, marginTop: SPACING.lg,
  },

  // ── Card ────────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder, overflow: 'hidden',
  },

  detailRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: 14, paddingHorizontal: SPACING.base,
  },
  detailRowBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.divider },
  detailIcon:      { fontSize: 16, width: 24, textAlign: 'center' },
  detailLabel:     { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, width: 96 },
  detailValue:     {
    flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium as any,
    color: COLORS.textPrimary, textAlign: 'right', textTransform: 'capitalize',
  },
  mutedItalic:     { color: COLORS.textMuted, fontStyle: 'italic' },

  // ── Notice card ──────────────────────────────────────────────
  noticeCard: {
    flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start',
    backgroundColor: COLORS.infoBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.primarySoft,
    padding: SPACING.md, marginTop: SPACING.md,
  },
  noticeTxt: {
    flex: 1, fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, lineHeight: 18,
  },

  // ── Action rows ───────────────────────────────────────────────
  actionRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: 14, paddingHorizontal: SPACING.base,
  },
  chevron: { fontSize: FONT_SIZE.xl, color: COLORS.textMuted },

  // ── Owner card ───────────────────────────────────────────────
  ownerRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: 14, paddingHorizontal: SPACING.base,
  },
  ownerAvatar: {
    width: 44, height: 44, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  ownerAvatarTxt: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  ownerName:    { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  ownerCompany: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted, marginTop: 2 },
  callBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: 7,
    borderWidth: 0.5, borderColor: COLORS.primary,
  },
  callBtnIcon: { fontSize: 13 },
  callBtnTxt:  { fontSize: FONT_SIZE.xs, color: COLORS.primary, fontWeight: FONT_WEIGHT.semibold as any },

  // ── Logout ───────────────────────────────────────────────────
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SPACING.sm, backgroundColor: COLORS.errorBg,
    borderRadius: RADIUS.lg, borderWidth: 1, borderColor: '#F5C6C8',
    paddingVertical: 10,
    position: 'absolute', bottom: 14, alignSelf: 'center', width: 150,
  },
  logoutTxt: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.error },
});

export default StaffProfileScreen;
