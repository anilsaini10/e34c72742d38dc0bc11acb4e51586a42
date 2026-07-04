import React, { useCallback, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
  TouchableOpacity, Share,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector, useAppDispatch, selectCurrentUser, selectStaffList, selectAttendanceRecords } from '../../../redux/hooks';
import { fetchStaffRequest } from '../../../redux/slices/staffSlice';
import { fetchAttendanceRequest } from '../../../redux/slices/attendanceSlice';
import { SCREEN_NAMES, Owner } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { formatCurrency, calculateSalary } from '../../../utils/helpers';
import VectorIcons from '../../../assets/VectorIcons';

const OwnerDashboardScreen = ({ navigation }: any) => {
  const dispatch     = useAppDispatch();
  const owner        = useAppSelector(selectCurrentUser) as Owner;
  const staff        = useAppSelector(selectStaffList);
  const weekRecords  = useAppSelector(selectAttendanceRecords);

  const today = DateUtils.today();

  useFocusEffect(
    useCallback(() => {
      if (!owner?.id) return;
      const { start } = DateUtils.weekRange(today);
      dispatch(fetchStaffRequest(owner.id));
      dispatch(fetchAttendanceRequest({ ownerId: owner.id, startDate: start, endDate: today }));
    }, [owner?.id, today]),
  );

  const todayDisp = DateUtils.toDisplay(today);

  const previewStaff = useMemo(() => staff.slice(0, 3), [staff]);

  const shareCode = (name: string, code: string) =>
    Share.share({ message: `Join my team on FieldBook!\n${name}'s join code: ${code}` });

  const presentToday = useMemo(
    () => weekRecords.filter(r =>
      r.date === today &&
      (r.status === 'present' || r.status === 'half_day' || r.status === 'holiday'),
    ).length,
    [weekRecords, today],
  );

  const weekSalary = useMemo(() => {
    // Group records by staffId → count each status → calculateSalary per member
    const counts = new Map<string, { present: number; half: number; extra: number }>();
    weekRecords.forEach(r => {
      if (!counts.has(r.staffId)) counts.set(r.staffId, { present: 0, half: 0, extra: 0 });
      const c = counts.get(r.staffId)!;
      if (r.status === 'present')  c.present += 1;
      if (r.status === 'half_day') c.half    += 1;
      if (r.status === 'holiday')  c.extra   += 1;
    });
    let total = 0;
    counts.forEach((c, staffId) => {
      const member = staff.find(s => s.id === staffId);
      if (!member) return;
      total += calculateSalary(c.present, c.half, Number(member.dailyWage), 0, c.extra);
    });
    return total;
  }, [weekRecords, staff]);

  const quickActions = [
    { icon: '➕', label: 'Add Member',      screen: SCREEN_NAMES.AddMember,      color: COLORS.primary  },
    { icon: '📋', label: 'Attendance',      screen: SCREEN_NAMES.MarkAttendance, color: COLORS.accent   },
    { icon: '💰', label: 'Salary Report',   screen: SCREEN_NAMES.SalaryReport,   color: COLORS.success  },
    { icon: '👥', label: 'Teams',           screen: SCREEN_NAMES.Teams,          color: COLORS.staffMistriColor },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Good morning 👋</Text>
              <Text style={styles.ownerName}>{owner?.name ?? 'Owner'}</Text>
              <Text style={styles.company}>{(owner as any)?.companyName ?? 'Contractor'}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(owner?.name ?? 'O').charAt(0).toUpperCase()}
              </Text>
            </View>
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
          {/* Date */}
          <Text style={[typography.caption, { marginBottom: SPACING.base }]}>
            📅 {todayDisp}
          </Text>

          {/* Quick actions */}
          <Text style={[typography.h5, { marginBottom: SPACING.sm }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((a) => (
              <TouchableOpacity
                key={a.label}
                style={[styles.quickItem, { borderTopColor: a.color }]}
                onPress={() => navigation.navigate(a.screen)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickIcon}>{a.icon}</Text>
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
              <Text style={{ fontSize: 40 }}>{'👷'}</Text>
              <Text style={typography.body}>{'No team members yet'}</Text>
              <Text style={typography.bodySmall}>{'Add your first labour or mistri'}</Text>
            </View>
          ) : (
            <View style={styles.table}>
              {/* Table header */}
              <View style={[styles.tRow, styles.tHeaderRow]}>
                <View style={[styles.tCell, styles.tcName, styles.tHeaderCell]}>
                  <Text style={styles.tTh}>{'Name'}</Text>
                </View>
                <View style={[styles.tCell, styles.tcCode, styles.tHeaderCell]}>
                  <Text style={styles.tTh}>{'Code'}</Text>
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
                      <View style={styles.tAvatar}>
                        <Text style={styles.tAvatarTxt}>{member.name.charAt(0).toUpperCase()}</Text>
                      </View>
                      <Text style={styles.tNameTxt} numberOfLines={1}>{member.name}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.tCell, styles.tcCode, styles.tCodeCell]}
                    onPress={() => shareCode(member.name, member.joinCode)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.tCodeTxt}>{member.joinCode}</Text>
                    <VectorIcons.FA name="share" size={10} color={COLORS.primary} style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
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
  statsRow:  { flexDirection: 'row', gap: SPACING.sm },
  statCard: {
    flex: 1, backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: 'center', borderWidth: 0.5, borderColor: COLORS.statCardBorder,
  },
  statN:  { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  statL:  { fontSize: FONT_SIZE.xs, color: COLORS.statLabel, marginTop: 2, textAlign: 'center' },
  body:  { backgroundColor: COLORS.screenBg, borderRadius: RADIUS['2xl'], marginTop: -SPACING.lg, padding: SPACING.base },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  quickItem: {
    width: '47%', backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderTopWidth: 3, padding: SPACING.md, alignItems: 'center', gap: SPACING.xs,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
  },
  quickIcon:  { fontSize: 28 },
  quickLabel: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textPrimary, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  emptyBox: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING['2xl'] },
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
  codeBox: { alignItems: 'center', backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.md, padding: SPACING.sm },
  codeLabel: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },
  codeValue: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.primary },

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
  tcCode: { width: 72 },
  tcSal:  { width: 56 },
  tcType: { width: 62 },
  tTh:       { fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.tableHeaderText, textAlign: 'center' },
  tNameWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  tAvatar:   { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  tAvatarTxt:{ fontSize: 10, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.white },
  tNameTxt:  { fontSize: 12, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.tablePrimaryText, flex: 1 },
  tCodeCell:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  tCodeTxt:   { fontSize: 11, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.primary, textAlign: 'center' },
  tSalTxt:   { fontSize: 11, color: COLORS.tablePrimaryText, textAlign: 'center' },
  tTypeTxt:  { fontSize: 11, color: COLORS.tableMutedText, textAlign: 'center', textTransform: 'capitalize' },
  tViewAll:  { paddingVertical: 10, alignItems: 'center', backgroundColor: COLORS.primarySoft },
  tViewAllTxt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.primary },
});

export default OwnerDashboardScreen;
