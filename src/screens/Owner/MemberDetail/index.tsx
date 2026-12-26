import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar, Image,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { AttendanceStatus, Owner, StaffMember, AttendanceRecord, SCREEN_NAMES } from '../../../types';
import { OwnerDB, StaffDB, AttendanceDB } from '../../../services/local/database';
import AppModal from '../../../components/common/AppModal';
import VectorIcons from '../../../assets/VectorIcons';
import { useToast } from '../../../components/common/Toast';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { calculateSalary, formatCurrencyFull, wageLabel, getEffectiveDailyWage } from '../../../utils/helpers';
import { getImageUri } from '../../../utils/imageUtils';
import AppIcon from '../../../components/common/AppIcon';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const STATUSES: { key: AttendanceStatus; short: string; color: string; bg: string; border: string }[] = [
  { key: 'present',  short: 'P',   color: COLORS.attendancePresent,  bg: COLORS.attendancePresentBg,  border: COLORS.attendancePresent  },
  { key: 'absent',   short: 'A',   color: COLORS.attendanceAbsent,   bg: COLORS.attendanceAbsentBg,   border: COLORS.attendanceAbsent   },
  { key: 'half_day', short: 'Hf.', color: COLORS.attendanceHalfDay,  bg: COLORS.attendanceHalfDayBg,  border: COLORS.attendanceHalfDay  },
  { key: 'holiday',  short: 'Ho.', color: COLORS.attendanceHoliday,  bg: COLORS.attendanceHolidayBg,  border: COLORS.attendanceHoliday  },
  { key: 'overtime', short: 'OT',  color: '#F97316',                bg: '#FFF7ED',                   border: '#F97316'                 },
];

const MemberDetailScreen = ({ navigation, route }: any) => {
  const { showToast } = useToast();

  const { memberId } = route.params ?? {};

  const [owner, setOwner]     = useState<Owner | null>(null);
  const [member, setMember]   = useState<StaffMember | null>(null);
  const [loading, setLoading] = useState(true);

  const today    = DateUtils.today();
  const { start: weekStart, end: weekEnd } = DateUtils.weekRange(today);
  const weekDays = DateUtils.weekDays(weekStart);

  const [localAttendance, setLocalAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [stagedAttendance, setStagedAttendance] = useState<Record<string, AttendanceStatus>>({});

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting,        setDeleting]        = useState(false);
  const [imgError, setImgError]              = useState(false);

  useFocusEffect(
    useCallback(() => {
      const o = OwnerDB.get();
      setOwner(o);
      if (!o) { setLoading(false); return; }

      const allStaff = StaffDB.getByOwner(o.id);
      const m = allStaff.find(s => s.id === memberId) ?? null;
      setMember(m);

      if (m) {
        const records = AttendanceDB.getByStaff(m.id, weekStart, weekEnd);
        const map: Record<string, AttendanceStatus> = {};
        records.forEach(r => { map[r.date] = r.status as AttendanceStatus; });
        setLocalAttendance(map);
      }
      setLoading(false);
    }, [memberId, weekStart]),
  );

  // Tap a chip → stage the selection (doesn't save yet)
  const handleChipPress = useCallback((date: string, status: AttendanceStatus) => {
    setStagedAttendance(prev => {
      // If user taps the already-saved status while nothing is staged → no-op
      if (status === localAttendance[date] && prev[date] === undefined) return prev;
      // If user re-taps the staged chip (same as what's staged) → clear staging
      if (prev[date] === status) {
        const next = { ...prev };
        delete next[date];
        return next;
      }
      return { ...prev, [date]: status };
    });
  }, [localAttendance]);

  const handleSave = useCallback((date: string) => {
    if (!member || !owner) return;
    const status = stagedAttendance[date];
    if (!status) return;

    AttendanceDB.markBatch([{
      staffId:  member.id,
      ownerId:  owner.id,
      date,
      status,
      markedBy: owner.id,
    }]);

    setLocalAttendance(prev => ({ ...prev, [date]: status }));
    setStagedAttendance(prev => {
      const next = { ...prev };
      delete next[date];
      return next;
    });
    showToast('Attendance saved', 'success');
  }, [member?.id, owner?.id, stagedAttendance]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.errorBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!member) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.errorBox}>
          <AppIcon name="search" size={40} color={COLORS.textMuted} />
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

  // Stats reflect staged selections (preview of what will be saved)
  const effectiveStatus = (day: string) => stagedAttendance[day] ?? localAttendance[day];
  const presentDays  = weekDays.filter(d => effectiveStatus(d) === 'present').length;
  const halfDays     = weekDays.filter(d => effectiveStatus(d) === 'half_day').length;
  const absentDays   = weekDays.filter(d => effectiveStatus(d) === 'absent').length;
  const extraDays    = weekDays.filter(d => effectiveStatus(d) === 'holiday').length;
  const overtimeDays = weekDays.filter(d => effectiveStatus(d) === 'overtime').length;
  const dailyRate    = getEffectiveDailyWage(member.dailyWage, member.paymentType);
  const weekSalary   = calculateSalary(presentDays, halfDays, member.dailyWage, 0, extraDays, overtimeDays, member.paymentType);
  const weeklyOffName = DAY_NAMES[member.weeklyOffDay] ?? 'Sunday';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      {/* ── Gradient Header ──────────────────────────────────── */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid]}
        style={styles.header}
      >
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
            <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textWhite} />
            <Text style={styles.backTxt}>Team Members</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate(SCREEN_NAMES.EditMember, { memberId: member.id })}
            style={styles.editBtn}
          >
            <AppIcon name="pencil" size={13} color={COLORS.textWhite} />
            <Text style={styles.editTxt}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileRow}>
          {member.profileImage && !imgError ? (
            <Image source={{ uri: getImageUri(member.profileImage) }} style={styles.avatarImg} onError={() => setImgError(true)} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarTxt}>{member.name.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.memberName}>{member.name}</Text>
            <View style={styles.tagRow}>
              <View style={styles.tag}>
                <Text style={styles.tagTxt}>{member.staffType}</Text>
              </View>
              <View style={[
                styles.tag,
                { backgroundColor: member.isActive ? COLORS.attendancePresentBg : COLORS.attendanceAbsentBg },
              ]}>
                <Text style={[
                  styles.tagTxt,
                  { color: member.isActive ? COLORS.attendancePresent : COLORS.attendanceAbsent },
                ]}>
                  {member.isActive ? '● Active' : '● Inactive'}
                </Text>
              </View>
            </View>
          </View>
        </View>

      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Work Details ──────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Work Details</Text>
        <View style={styles.card}>
          {[
            { icon: 'smartphone' as const, label: 'Phone',      value: member.phone },
            { icon: 'indian-rupee' as const, label: 'Wage', value: wageLabel(member.dailyWage, member.paymentType) },
            { icon: 'calendar' as const, label: 'Weekly Off', value: weeklyOffName },
            { icon: 'building-2' as const, label: 'Site',      value: member.siteId ?? 'Not assigned' },
          ].map((item, idx, arr) => (
            <View
              key={item.label}
              style={[styles.detailRow, idx < arr.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: COLORS.divider }]}
            >
              <AppIcon name={item.icon} size={16} color={COLORS.textMuted} />
              <Text style={styles.detailLabel}>{item.label}</Text>
              <Text style={styles.detailValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        {/* ── This Week Stats ───────────────────────────────── */}
        <Text style={styles.sectionTitle}>
          {'This Week  ·  '}
          {DateUtils.weekLabel(weekStart, weekEnd)}
        </Text>
        <View style={styles.statsRow}>
          {[
            { n: presentDays, l: 'Present',  color: COLORS.attendancePresent },
            { n: halfDays,    l: 'Half Day', color: COLORS.attendanceHalfDay },
            { n: absentDays,  l: 'Absent',   color: COLORS.attendanceAbsent },
          ].map(item => (
            <View key={item.l} style={[styles.statCard, { borderTopColor: item.color }]}>
              <Text style={[styles.statN, { color: item.color }]}>{item.n}</Text>
              <Text style={styles.statL}>{item.l}</Text>
            </View>
          ))}
        </View>

        {/* ── Day-by-Day ────────────────────────────────────── */}
        <View style={styles.dayHeader}>
          <Text style={styles.sectionTitle}>{'Day-by-Day'}</Text>
          {loading && (
            <ActivityIndicator size="small" color={COLORS.primary} style={{ marginBottom: SPACING.sm }} />
          )}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {STATUSES.map(s => (
            <View key={s.key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: s.color }]} />
              <Text style={styles.legendLabel}>
                {s.short === 'P' ? 'Present' : s.short === 'A' ? 'Absent' : s.short === 'Hf.' ? 'Half Day' : 'Holiday'}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          {weekDays.map((day, idx) => {
            const isWeeklyOff  = idx === member.weeklyOffDay;
            const isFuture     = day > today;
            const isToday      = day === today;
            const savedStatus  = localAttendance[day];
            const stagedStatus = stagedAttendance[day];
            // What to highlight: staged takes priority, then saved
            const displayStatus = stagedStatus ?? savedStatus;
            const hasUnsaved = stagedStatus !== undefined;

            return (
              <View
                key={day}
                style={[
                  styles.dayRow,
                  isToday && styles.todayRow,
                  hasUnsaved && styles.dayRowStaged,
                  idx < weekDays.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: COLORS.divider },
                ]}
              >
                {/* Today accent bar */}
                {isToday && <View style={styles.todayAccent} />}

                {/* Day label */}
                <View style={styles.dayInfo}>
                  <Text style={[styles.dayName, isToday && { color: COLORS.primary }]}>
                    {DateUtils.toShort(day).split(',')[0]}
                  </Text>
                  <Text style={styles.dayDate}>
                    {DateUtils.toShort(day).split(',')[1]?.trim() ?? ''}
                  </Text>
                  {isWeeklyOff && (
                    <Text style={styles.offTag}>Off</Text>
                  )}
                </View>

                {isFuture ? (
                  <Text style={styles.futureDash}>{'—'}</Text>
                ) : (
                  <View style={styles.dayRight}>
                    {/* Status chips */}
                    <View style={styles.chipsRow}>
                      {STATUSES.map(s => {
                        const isActive = displayStatus === s.key;
                        return (
                          <TouchableOpacity
                            key={s.key}
                            style={[
                              styles.chip,
                              isActive
                                ? { backgroundColor: s.bg, borderColor: s.border }
                                : styles.chipInactive,
                            ]}
                            onPress={() => handleChipPress(day, s.key)}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.chipTxt, { color: isActive ? s.color : COLORS.textMuted }]}>
                              {s.short}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {/* Save button — only visible when a change is staged */}
                    {hasUnsaved && (
                      <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={() => handleSave(day)}
                        activeOpacity={0.75}
                      >
                        <Text style={styles.saveBtnTxt}>{'Save'}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* ── Salary Formula ────────────────────────────────── */}
        <View style={styles.formulaCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <AppIcon name="indian-rupee" size={14} color={COLORS.textSecondary} />
            <Text style={styles.formulaTitle}>{'Week Salary Calculation'}</Text>
          </View>
          <Text style={styles.formulaExpr}>
            {'('}
            {presentDays}
            {' × ₹'}
            {dailyRate}
            {')  +  ('}
            {halfDays}
            {' × ₹'}
            {Math.round(dailyRate / 2)}
            {')'}
            {overtimeDays > 0 ? `  +  (${overtimeDays} × ₹${dailyRate * 2})` : ''}
            {extraDays > 0 ? `  +  (${extraDays} × ₹${Math.round(dailyRate * 1.5)})` : ''}
          </Text>
          <View style={styles.divider} />
          <View style={styles.formulaResultRow}>
            <Text style={styles.formulaResultLabel}>Total Earned This Week</Text>
            <Text style={styles.formulaResultValue}>{formatCurrencyFull(weekSalary)}</Text>
          </View>
        </View>

        {/* ── Danger Zone ───────────────────────────────────── */}
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setShowDeleteModal(true)}
          activeOpacity={0.8}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppIcon name="trash" size={16} color={COLORS.error} />
            <Text style={styles.deleteBtnTxt}>{'Remove Member'}</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* ── Delete Confirmation Modal ──────────────────────── */}
      <AppModal
        visible={showDeleteModal}
        type="warning"
        title={`Remove ${member.name}?`}
        message={
          `This will permanently delete ${member.name}'s profile and all attendance records. This cannot be undone.`
        }
        closeOnBg={!deleting}
        onClose={() => { if (!deleting) setShowDeleteModal(false); }}
        actions={[
          {
            label:   'Cancel',
            variant: 'ghost',
            onPress: () => { if (!deleting) setShowDeleteModal(false); },
          },
          {
            label:   deleting ? 'Removing…' : 'Remove',
            variant: 'danger',
            onPress: () => {
              if (deleting) return;
              setDeleting(true);
              try {
                StaffDB.delete(member.id);
                showToast('Member removed successfully', 'success');
                navigation.goBack();
              } catch {
                setDeleting(false);
                showToast('Failed to remove member', 'error');
              }
            },
          },
        ]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:     { flex: 1, backgroundColor: COLORS.gradientStart },
  errorBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: COLORS.screenBg },

  // ── Header ────────────────────────────────────────────────────
  header: { paddingTop: 12, paddingBottom: 28, paddingHorizontal: SPACING.xl, gap: SPACING.md },

  navRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backRow:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  backTxt:   { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  editBtn:   { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.25)' },
  editIcon:  { fontSize: 13 },
  editTxt:   { fontSize: FONT_SIZE.xs, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.medium as any },

  profileRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 68, height: 68, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2.5, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarImg: {
    width: 68, height: 68, borderRadius: RADIUS.full,
    borderWidth: 2.5, borderColor: COLORS.avatarBorder,
  },
  avatarTxt:  { fontSize: FONT_SIZE['3xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  memberName: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite, marginBottom: 6 },

  tagRow: { flexDirection: 'row', gap: SPACING.xs, flexWrap: 'wrap' },
  tag: {
    backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 3,
  },
  tagTxt: { fontSize: FONT_SIZE.xs, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.medium as any, textTransform: 'capitalize' },

  // ── Scroll body ───────────────────────────────────────────────
  scroll:        { flex: 1, backgroundColor: COLORS.screenBg, borderRadius: RADIUS['2xl'], marginTop: -SPACING.base },
  scrollContent: { padding: SPACING.base, paddingBottom: 40 },

  sectionTitle: {
    fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted, marginBottom: SPACING.sm, marginTop: SPACING.lg,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },

  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder, overflow: 'hidden',
  },

  detailRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: 14, paddingHorizontal: SPACING.base,
  },
  detailIcon:  { fontSize: 16, width: 24, textAlign: 'center' },
  detailLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, width: 88 },
  detailValue: { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textPrimary, textAlign: 'right' },

  // ── Stats ─────────────────────────────────────────────────────
  statsRow: { flexDirection: 'row', gap: SPACING.sm },
  statCard: {
    flex: 1, backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    borderTopWidth: 3, padding: SPACING.sm, alignItems: 'center', gap: 3,
  },
  statN: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textPrimary },
  statL: { fontSize: 9, color: COLORS.textMuted, textAlign: 'center' },

  // ── Day header with spinner ───────────────────────────────────
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  // ── Legend ────────────────────────────────────────────────────
  legend: {
    flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.sm,
    flexWrap: 'wrap',
  },
  legendItem:  { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:   { width: 7, height: 7, borderRadius: 4 },
  legendLabel: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },

  // ── Day rows ──────────────────────────────────────────────────
  dayRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: SPACING.base,
    minHeight: 54,
  },
  todayRow:     { backgroundColor: COLORS.primarySoft },
  dayRowStaged: { backgroundColor: COLORS.warningBg },
  todayAccent:  {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    width: 3, backgroundColor: COLORS.primary, borderRadius: 2,
  },

  dayInfo:  { width: 68, gap: 1 },
  dayName:  { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  dayDate:  { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },
  offTag:   { fontSize: 9, color: COLORS.attendanceHoliday, marginTop: 2 },

  futureDash: { flex: 1, textAlign: 'right', fontSize: FONT_SIZE.base, color: COLORS.textMuted },

  // ── Right side: chips + save button ──────────────────────────
  dayRight:  { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, justifyContent: 'flex-end' },
  chipsRow:  { flexDirection: 'row', gap: 5 },
  chip: {
    width: 34, height: 28, borderRadius: RADIUS.full,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5,
  },
  chipInactive: { borderColor: COLORS.divider, backgroundColor: 'transparent' },
  chipTxt:      { fontSize: 10, fontWeight: FONT_WEIGHT.bold as any },

  // Save button — appears only when a change is staged
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 5,
    minWidth: 44, alignItems: 'center',
  },
  saveBtnTxt: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },

  // ── Formula ───────────────────────────────────────────────────
  formulaCard: {
    backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, gap: SPACING.sm, marginTop: SPACING.lg,
  },
  formulaTitle:       { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textSecondary },
  formulaExpr:        { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  divider:            { height: 0.5, backgroundColor: COLORS.divider },
  formulaResultRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  formulaResultLabel: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  formulaResultValue: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.primary },

  // ── Danger Zone ───────────────────────────────────────────────
  deleteBtn: {
    marginTop: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.error,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteBtnTxt: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.error },
});

export default MemberDetailScreen;
