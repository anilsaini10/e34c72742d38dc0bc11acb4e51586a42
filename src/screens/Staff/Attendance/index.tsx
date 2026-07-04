import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  subMonths, addMonths, isFuture, isToday as checkIsToday, isSameMonth,
} from 'date-fns';
import {
  useAppDispatch, useAppSelector,
  selectCurrentUser, selectAttendanceRecords, selectAttendanceLoading,
} from '../../../redux/hooks';
import { fetchAttendanceRequest } from '../../../redux/slices/attendanceSlice';
import { AttendanceStatus, StaffMember } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../../theme';
import { calculateSalary, formatCurrencyFull } from '../../../utils/helpers';

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type SCfg = { label: string; color: string; bg: string; icon: string };
const STATUS_CFG: Record<AttendanceStatus, SCfg> = {
  present:  { label: 'Present',  icon: '✅', color: COLORS.attendancePresent,  bg: COLORS.attendancePresentBg  },
  absent:   { label: 'Absent',   icon: '❌', color: COLORS.attendanceAbsent,   bg: COLORS.attendanceAbsentBg   },
  half_day: { label: 'Half Day', icon: '🌗', color: COLORS.attendanceHalfDay,  bg: COLORS.attendanceHalfDayBg  },
  holiday:  { label: 'Holiday',  icon: '🏖️', color: COLORS.attendanceHoliday,  bg: COLORS.attendanceHolidayBg  },
};

// ─────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────
const MyAttendanceScreen = () => {
  const dispatch = useAppDispatch();
  const staff    = useAppSelector(selectCurrentUser) as StaffMember;
  const records  = useAppSelector(selectAttendanceRecords);
  const loading  = useAppSelector(selectAttendanceLoading);

  // ── Month state ─────────────────────────────────────────────
  const [monthDate, setMonthDate] = useState(() => startOfMonth(new Date()));

  const startDate    = format(startOfMonth(monthDate), 'yyyy-MM-dd');
  const endDate      = format(endOfMonth(monthDate),   'yyyy-MM-dd');
  const monthLabel   = format(monthDate, 'MMMM yyyy');
  const isFutureMth  = monthDate > startOfMonth(new Date());
  const isCurrentMth = isSameMonth(monthDate, new Date());

  // ── Data fetching ───────────────────────────────────────────
  const fetchData = useCallback(() => {
    if (!staff?.ownerId) return;
    dispatch(fetchAttendanceRequest({ ownerId: staff.ownerId, startDate, endDate }));
  }, [staff?.ownerId, startDate, endDate, dispatch]);

  useFocusEffect(fetchData);
  useEffect(() => { fetchData(); }, [monthDate]);

  // ── Build attendance map ────────────────────────────────────
  const attMap: Record<string, AttendanceStatus> = {};
  records
    .filter(r => r.staffId === staff?.id)
    .forEach(r => { attMap[r.date] = r.status as AttendanceStatus; });

  // ── All days of the month ───────────────────────────────────
  const allDays = eachDayOfInterval({
    start: startOfMonth(monthDate),
    end:   endOfMonth(monthDate),
  });

  // ── Stats (count only past/today days) ──────────────────────
  const pastDays   = allDays.filter(d => !isFuture(d));
  const countOf    = (s: AttendanceStatus) => pastDays.filter(d => attMap[format(d, 'yyyy-MM-dd')] === s).length;
  const presentCnt = countOf('present');
  const halfCnt    = countOf('half_day');
  const absentCnt  = countOf('absent');
  const holidayCnt = countOf('holiday');
  const monthSalary = calculateSalary(presentCnt, halfCnt, staff?.dailyWage ?? 0, 0, holidayCnt);

  const todayStr    = format(new Date(), 'yyyy-MM-dd');
  const todayStatus = attMap[todayStr] as AttendanceStatus | undefined;

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollOuter}>

        {/* ══ Gradient Header ════════════════════════════════════ */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid]}
          style={styles.header}
        >
          {/* Staff identity */}
          <View style={styles.identityRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTxt}>{(staff?.name ?? 'S').charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.staffName}>{staff?.name ?? 'Staff'}</Text>
              <View style={styles.pillRow}>
                <View style={styles.pill}>
                  <Text style={styles.pillTxt}>{(staff?.staffType ?? 'labour')}</Text>
                </View>
                {todayStatus && (
                  <View style={[styles.pill, { backgroundColor: STATUS_CFG[todayStatus].bg, borderColor: 'transparent' }]}>
                    <Text style={[styles.pillTxt, { color: STATUS_CFG[todayStatus].color }]}>
                      {STATUS_CFG[todayStatus].icon}{'  '}Today: {STATUS_CFG[todayStatus].label}
                    </Text>
                  </View>
                )}
                {!todayStatus && isCurrentMth && (
                  <View style={[styles.pill, { backgroundColor: COLORS.attendanceAbsentBg, borderColor: 'transparent' }]}>
                    <Text style={[styles.pillTxt, { color: COLORS.attendanceAbsent }]}>
                      {'📍  Today: Not marked'}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Month selector */}
          <View style={styles.monthBar}>
            <TouchableOpacity
              onPress={() => setMonthDate(m => subMonths(m, 1))}
              style={styles.monthArrowBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.monthArrow}>{'‹'}</Text>
            </TouchableOpacity>

            <View style={styles.monthCenter}>
              <Text style={styles.monthLabel}>{monthLabel}</Text>
              {loading && (
                <ActivityIndicator size="small" color="rgba(255,255,255,0.55)" />
              )}
            </View>

            <TouchableOpacity
              onPress={() => { if (!isFutureMth) setMonthDate(m => addMonths(m, 1)); }}
              style={[styles.monthArrowBtn, isFutureMth && styles.monthArrowDisabled]}
              activeOpacity={0.7}
              disabled={isFutureMth}
            >
              <Text style={[styles.monthArrow, isFutureMth && { opacity: 0.25 }]}>{'›'}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* ══ Body (light bg, rounded top, overlaps header) ══════ */}
        <View style={styles.body}>

          {/* ── 4-stat grid ─────────────────────────────────────── */}
          <View style={styles.statsRow}>
            {([
              { icon: '✅', label: 'Present',  count: presentCnt, color: COLORS.attendancePresent  },
              { icon: '❌', label: 'Absent',   count: absentCnt,  color: COLORS.attendanceAbsent   },
              { icon: '🌗', label: 'Half Day', count: halfCnt,    color: COLORS.attendanceHalfDay  },
              { icon: '🏖️', label: 'Holiday',  count: holidayCnt, color: COLORS.attendanceHoliday  },
            ] as const).map(item => (
              <View key={item.label} style={[styles.statCard, { borderTopColor: item.color }]}>
                <Text style={styles.statIcon}>{item.icon}</Text>
                <Text style={[styles.statCount, { color: item.color }]}>{item.count}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Salary earned card ──────────────────────────────── */}
          <View style={styles.salaryCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.salaryTitle}>
                {isCurrentMth ? 'Earned So Far' : 'Month Earnings'}
              </Text>
              <Text style={styles.salaryAmount}>{formatCurrencyFull(monthSalary)}</Text>
              <Text style={styles.salaryFormula}>
                {'('}
                {presentCnt}
                {' × ₹'}
                {staff?.dailyWage ?? 0}
                {')  +  ('}
                {halfCnt}
                {' × ₹'}
                {(staff?.dailyWage ?? 0) / 2}
                {')'}
              </Text>
            </View>
            <Text style={styles.salaryEmoji}>{'💰'}</Text>
          </View>

          {/* ── Day-by-Day section header ────────────────────────── */}
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>{'Day by Day'}</Text>
            <Text style={styles.sectionSub}>{monthLabel}</Text>
          </View>

          {/* ── Day rows ────────────────────────────────────────── */}
          <View style={styles.dayCard}>
            {allDays.map((day, idx) => {
              const dateStr     = format(day, 'yyyy-MM-dd');
              const dow         = day.getDay(); // 0 = Sun
              const isWeeklyOff = dow === staff?.weeklyOffDay;
              const isFutureDay = isFuture(day);
              const isTodayDay  = checkIsToday(day);
              const status      = attMap[dateStr] as AttendanceStatus | undefined;
              const cfg         = status ? STATUS_CFG[status] : undefined;
              const isLast      = idx === allDays.length - 1;

              return (
                <View
                  key={dateStr}
                  style={[
                    styles.dayRow,
                    isTodayDay  && styles.dayRowToday,
                    !isLast     && styles.dayRowBorder,
                  ]}
                >
                  {/* Left accent stripe for today */}
                  {isTodayDay && <View style={styles.todayStripe} />}

                  {/* Date block */}
                  <View style={styles.dateBlock}>
                    <Text style={[styles.dateNum, isTodayDay && { color: COLORS.primary }]}>
                      {format(day, 'd')}
                    </Text>
                    <Text style={styles.dateDOW}>{DAY_SHORT[dow]}</Text>
                  </View>

                  {/* Weekly off pill (only when no explicit status) */}
                 
                  {/* 
                      {isWeeklyOff && !status && (
                        <View style={styles.offPill}>
                          <Text style={styles.offPillTxt}>{'Weekly Off'}</Text>
                        </View>
                      )}
                    */}

                  {/* Status area */}
                  <View style={styles.statusSlot}>
                    {isFutureDay ? (
                      <Text style={styles.futureDash}>{'—'}</Text>
                    ) : cfg ? (
                      <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
                        <Text style={styles.badgeIcon}>{cfg.icon}</Text>
                        <Text style={[styles.badgeTxt, { color: cfg.color }]}>{cfg.label}</Text>
                      </View>
                    ) : (
                      <View style={styles.unmarkedBadge}>
                        <Text style={styles.unmarkedTxt}>{'Not marked'}</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Bottom breathing room */}
          <View style={{ height: 32 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: COLORS.gradientStart },
  scrollOuter: { flex: 1 },

  // ── Header ──────────────────────────────────────────────────
  header: {
    paddingTop: 16, paddingBottom: 44,
    paddingHorizontal: SPACING.xl, gap: SPACING.lg,
  },

  identityRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 58, height: 58, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2.5, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarTxt: { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  staffName:  { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },

  pillRow: { flexDirection: 'row', gap: SPACING.xs, flexWrap: 'wrap' },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 3,
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.22)',
  },
  pillTxt: {
    fontSize: FONT_SIZE.xs, color: COLORS.textWhite,
    fontWeight: FONT_WEIGHT.medium as any, textTransform: 'capitalize',
  },

  monthBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderRadius: RADIUS.lg, borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.18)', paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  monthArrowBtn:     { padding: SPACING.sm },
  monthArrowDisabled: { opacity: 0.3 },
  monthArrow:  { fontSize: 26, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.bold as any, lineHeight: 28 },
  monthCenter: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  monthLabel:  { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },

  // ── Body ────────────────────────────────────────────────────
  body: {
    backgroundColor: COLORS.screenBg,
    borderTopLeftRadius: RADIUS['2xl'],
    borderTopRightRadius: RADIUS['2xl'],
    marginTop: -SPACING.xl,
    paddingTop: SPACING.xl,
    paddingHorizontal: SPACING.base,
  },

  // ── Stats ───────────────────────────────────────────────────
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  statCard:  {
    flex: 1, backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder, borderTopWidth: 3,
    padding: SPACING.sm, alignItems: 'center', gap: 3,
  },
  statIcon:  { fontSize: 15 },
  statCount: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.extrabold as any },
  statLabel: { fontSize: 9, color: COLORS.textMuted, textAlign: 'center' },

  // ── Salary ──────────────────────────────────────────────────
  salaryCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, marginBottom: SPACING.lg,
  },
  salaryTitle:   {
    fontSize: FONT_SIZE.xs, color: COLORS.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.9, marginBottom: 4,
  },
  salaryAmount:  { fontSize: 28, fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.primary, marginBottom: 4 },
  salaryFormula: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },
  salaryEmoji:   { fontSize: 40 },

  // ── Section header ───────────────────────────────────────────
  sectionRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.9,
  },
  sectionSub: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },

  // ── Day card ────────────────────────────────────────────────
  dayCard: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder, overflow: 'hidden',
  },
  dayRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 11, paddingHorizontal: SPACING.base,
    minHeight: 54, position: 'relative',
  },
  dayRowToday:  { backgroundColor: COLORS.primarySoft },
  dayRowBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.divider },
  todayStripe: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    width: 3, backgroundColor: COLORS.primary, borderRadius: 2,
  },

  dateBlock: { width: 48, gap: 2 },
  dateNum:   { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textPrimary, lineHeight: 22 },
  dateDOW:   { fontSize: 10, color: COLORS.textMuted, fontWeight: FONT_WEIGHT.medium as any },

  offPill: {
    backgroundColor: COLORS.attendanceHolidayBg, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 3, marginRight: SPACING.xs,
  },
  offPillTxt: { fontSize: 10, color: COLORS.attendanceHoliday, fontWeight: FONT_WEIGHT.medium as any },

  statusSlot: { flex: 1, alignItems: 'flex-end' },

  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 6,
    minWidth: 96, justifyContent: 'center',
  },
  badgeIcon: { fontSize: 11 },
  badgeTxt:  { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any },

  unmarkedBadge: {
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: COLORS.tabBg, minWidth: 96, alignItems: 'center',
  },
  unmarkedTxt: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },

  futureDash: { fontSize: FONT_SIZE.base, color: COLORS.divider },
});

export default MyAttendanceScreen;
