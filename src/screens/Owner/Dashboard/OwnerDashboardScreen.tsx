import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
  TouchableOpacity, ActivityIndicator, Image,
} from 'react-native';
import { useInterstitialAd } from '../../../hooks/useInterstitialAd';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_NAMES, Owner, StaffMember, AttendanceRecord } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { formatCurrency, calculateSalary } from '../../../utils/helpers';
import AppIcon from '../../../components/common/AppIcon';
import { getImageUri } from '../../../utils/imageUtils';
import { OwnerDB, StaffDB, AttendanceDB } from '../../../services/local/database';

const OwnerDashboardScreen = ({ navigation }: any) => {
  const [owner, setOwner]             = useState<Owner | null>(null);
  const [staff, setStaff]             = useState<StaffMember[]>([]);
  const [weekRecords, setWeekRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading]         = useState(true);

  const { loaded: adLoaded, shown: adShown, showAd } = useInterstitialAd();

  useEffect(() => {
    if (adLoaded && !adShown) {
      showAd();
    }
  }, [adLoaded, adShown, showAd]);

  const today = DateUtils.today();

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      const o = OwnerDB.get();
      setOwner(o);
      if (!o) { setLoading(false); return; }
      const { start } = DateUtils.weekRange(today);
      setStaff(StaffDB.getByOwner(o.id));
      setWeekRecords(AttendanceDB.getByOwner(o.id, start, today));
      setLoading(false);
    }, [today]),
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const todayDisp = DateUtils.toDisplay(today);

  const previewStaff = useMemo(() => staff.slice(0, 3), [staff]);

  const presentToday = useMemo(
    () => weekRecords.filter(r =>
      r.date === today &&
      (r.status === 'present' || r.status === 'half_day' || r.status === 'holiday' || r.status === 'overtime'),
    ).length,
    [weekRecords, today],
  );

  const weekSalary = useMemo(() => {
    // Group records by staffId → count each status → calculateSalary per member
    const counts = new Map<string, { present: number; half: number; extra: number; overtime: number }>();
    weekRecords.forEach(r => {
      if (!counts.has(r.staffId)) counts.set(r.staffId, { present: 0, half: 0, extra: 0, overtime: 0 });
      const c = counts.get(r.staffId)!;
      if (r.status === 'present')  c.present  += 1;
      if (r.status === 'half_day') c.half     += 1;
      if (r.status === 'holiday')  c.extra    += 1;
      if (r.status === 'overtime') c.overtime += 1;
    });
    let total = 0;
    counts.forEach((c, staffId) => {
      const member = staff.find(s => s.id === staffId);
      if (!member) return;
      total += calculateSalary(c.present, c.half, Number(member.dailyWage), 0, c.extra, c.overtime, member.paymentType);
    });
    return total;
  }, [weekRecords, staff]);

  const quickActions = [
    { icon: 'plus' as const,           label: 'Add Member',      screen: SCREEN_NAMES.AddMember,      color: COLORS.primary  },
    { icon: 'clipboard-list' as const, label: 'Attendance',      screen: SCREEN_NAMES.MarkAttendance, color: COLORS.accent   },
    { icon: 'indian-rupee' as const,   label: 'Salary Report',   screen: SCREEN_NAMES.SalaryReport,   color: COLORS.success  },
    { icon: 'users' as const,          label: 'Teams',           screen: SCREEN_NAMES.Teams,          color: COLORS.staffMistriColor },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: COLORS.white }}>

        {/* Header */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.ownerName}>{owner?.name ?? 'Owner'}</Text>
              <Text style={styles.company}>{(owner as any)?.companyName ?? 'Contractor'}</Text>
            </View>
            {owner?.profileImage ? (
              <Image source={{ uri: getImageUri(owner.profileImage) }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(owner?.name ?? 'O').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statN}>{staff.length}</Text>
              <Text style={styles.statL}>Total Staff</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statN}>{presentToday}</Text>
              <Text style={styles.statL}>Present Today</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statN}>{formatCurrency(weekSalary)}</Text>
              <Text style={styles.statL}>This Week</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {loading ? (
            <View style={{ alignItems: 'center', paddingVertical: SPACING['3xl'] }}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : (
          <>
          {/* Date */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.base }}>
            <AppIcon name="calendar" size={14} color={COLORS.textMuted} />
            <Text style={typography.caption}>{todayDisp}</Text>
          </View>

          {/* Quick actions */}
          <Text style={[typography.h5, { marginBottom: SPACING.sm }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((a) => (
              <TouchableOpacity
                key={a.label}
                style={[styles.quickItem]}
                onPress={() => navigation.navigate(a.screen)}
                activeOpacity={0.8}
              >
                <AppIcon name={a.icon} size={28} color={a.color} />
                <Text style={styles.quickLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Team Members preview */}
          <View style={styles.sectionHeader}>
            <Text style={typography.h5}>{'Team Members'}</Text>
            <TouchableOpacity onPress={() => navigation.navigate(SCREEN_NAMES.Teams)}>
              <Text style={[typography.link, { fontSize: FONT_SIZE.sm }]}>{'View All →'}</Text>
            </TouchableOpacity>
          </View>

          {staff.length === 0 ? (
            <View style={styles.emptyBox}>
              <AppIcon name="hard-hat" size={40} color={COLORS.textMuted} />
              <Text style={typography.body}>{'No team members yet'}</Text>
              <Text style={typography.bodySmall}>{'Add your first team member'}</Text>
              <TouchableOpacity
                style={styles.addMemberBtn}
                onPress={() => navigation.navigate(SCREEN_NAMES.AddMember)}
                activeOpacity={0.8}
              >
                <Text style={styles.addMemberBtnTxt}>{'+ Add Member'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.table}>
              {/* Table header */}
              <View style={[styles.tRow, styles.tHeaderRow]}>
                <View style={[styles.tCell, styles.tcName, styles.tHeaderCell]}>
                  <Text style={styles.tTh}>{'Name'}</Text>
                </View>
                <View style={[styles.tCell, styles.tcSal, styles.tHeaderCell]}>
                  <Text style={styles.tTh}>{'₹/Day'}</Text>
                </View>
                <View style={[styles.tCell, styles.tcType, styles.tHeaderCell, styles.tLastCell]}>
                  <Text style={styles.tTh}>{'Type'}</Text>
                </View>
              </View>

              {/* Up to 3 rows */}
              {previewStaff.map((member, i) => (
                <TouchableOpacity
                  key={member.id}
                  style={[styles.tRow, i % 2 === 1 && styles.tRowAlt, i === previewStaff.length - 1 && styles.tLastRow]}
                  onPress={() => navigation.navigate(SCREEN_NAMES.MemberDetail, { memberId: member.id })}
                  activeOpacity={0.7}
                >
                  <View style={[styles.tCell, styles.tcName]}>
                    <View style={styles.tNameWrap}>
                      {member.profileImage ? (
                        <Image source={{ uri: getImageUri(member.profileImage) }} style={styles.tAvatarImg} />
                      ) : (
                        <View style={styles.tAvatar}>
                          <Text style={styles.tAvatarTxt}>{member.name.charAt(0).toUpperCase()}</Text>
                        </View>
                      )}
                      <Text style={styles.tNameTxt} numberOfLines={1}>{member.name}</Text>
                    </View>
                  </View>
                  <View style={[styles.tCell, styles.tcSal]}>
                    <Text style={styles.tSalTxt}>{'₹'}{member.dailyWage}</Text>
                  </View>
                  <View style={[styles.tCell, styles.tcType, styles.tLastCell]}>
                    <Text style={styles.tTypeTxt} numberOfLines={1}>
                      {member.staffType.charAt(0).toUpperCase() + member.staffType.slice(1)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}

              {/* View all footer if more than 3 */}
              {staff.length > 3 && (
                <TouchableOpacity
                  style={styles.tViewAll}
                  onPress={() => navigation.navigate(SCREEN_NAMES.Teams)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.tViewAllTxt}>
                    {`View all ${staff.length} members →`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.white },
  header: {
    paddingTop:       40,
    paddingBottom:    40,
    paddingHorizontal: SPACING.xl,
    gap:              SPACING.base,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  ownerName: { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite, marginTop: 2 },
  company:   { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  avatar: {
    width: 46, height: 46, borderRadius: RADIUS.full,
    backgroundColor: COLORS.avatarBg, borderWidth: 2, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  avatarImg: {
    width: 46, height: 46, borderRadius: RADIUS.full,
    borderWidth: 2, borderColor: COLORS.avatarBorder,
  },
  statsRow:  { flexDirection: 'row', gap: SPACING.sm },
  statCard: {
    flex: 1, backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: 'center', borderWidth: 0.5, borderColor: COLORS.statCardBorder,
  },
  statN:  { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  statL:  { fontSize: FONT_SIZE.xs, color: COLORS.statLabel, marginTop: 2, textAlign: 'center' },
  body:  { backgroundColor: COLORS.white, borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'], marginTop: -SPACING.lg, padding: SPACING.base, flex: 1 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  quickItem: {
    width: '47%',
    backgroundColor: COLORS.cardBg, 
    borderRadius: RADIUS['2xl'],
    padding: SPACING.base, 
    alignItems: 'center', 
    gap: SPACING.sm,
    elevation: 3,
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  quickIcon:  { fontSize: 28 },
  quickLabel: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  emptyBox: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING['2xl'] },
  addMemberBtn: { marginTop: SPACING.sm, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 10, paddingHorizontal: SPACING.xl },
  addMemberBtnTxt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textWhite },
  memberCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.md, marginBottom: SPACING.sm,
  },
  memberAvatar: {
    width: 40, height: 40, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  memberAvatarText: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  // ── Team preview table ─────────────────────────────────────
  table: { borderWidth: 1, borderColor: COLORS.tableBorder, borderRadius: RADIUS.lg, overflow: 'hidden', backgroundColor: COLORS.white, marginBottom: SPACING.base },
  tRow:       { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.tableBorder },
  tHeaderRow: { backgroundColor: COLORS.tableHeaderBg },
  tRowAlt:    { backgroundColor: COLORS.tableRowAlt },
  tLastRow:   { borderBottomWidth: 0 },
  tCell:      { borderRightWidth: 1, borderRightColor: COLORS.tableBorder, justifyContent: 'center', alignItems: 'center', paddingVertical: 9, paddingHorizontal: 6 },
  tHeaderCell:{ paddingVertical: 9 },
  tLastCell:  { borderRightWidth: 0 },
  tcName: { flex: 1, alignItems: 'flex-start' },
  tcSal:  { width: 72 },
  tcType: { width: 80 },
  tTh:       { fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.tableHeaderText, textAlign: 'center' },
  tNameWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  tAvatar:   { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  tAvatarTxt:{ fontSize: 10, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.white },
  tAvatarImg:{ width: 24, height: 24, borderRadius: 12 },
  tNameTxt:  { fontSize: 12, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.tablePrimaryText, flex: 1 },
  tSalTxt:   { fontSize: 11, color: COLORS.tablePrimaryText, textAlign: 'center' },
  tTypeTxt:  { fontSize: 11, color: COLORS.tableMutedText, textAlign: 'center', textTransform: 'capitalize' },
  tViewAll:  { paddingVertical: 10, alignItems: 'center', backgroundColor: COLORS.primarySoft },
  tViewAllTxt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.primary },
});

export default OwnerDashboardScreen;
