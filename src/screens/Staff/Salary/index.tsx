import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  subMonths, addMonths, isFuture, isSameMonth,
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
// Helpers
// ─────────────────────────────────────────────────────────────

// Groups month's days into Mon-anchored week chunks
const groupByWeek = (days: Date[]): Date[][] => {
  const groups: Date[][] = [];
  let current: Date[] = [];
  days.forEach(day => {
    if (current.length > 0 && day.getDay() === 1) {
      groups.push(current);
      current = [];
    }
    current.push(day);
  });
  if (current.length > 0) groups.push(current);
  return groups;
};

// ─────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────
const MySalaryScreen = () => {
  const dispatch = useAppDispatch();
  const staff    = useAppSelector(selectCurrentUser) as StaffMember;
  const records  = useAppSelector(selectAttendanceRecords);
  const loading  = useAppSelector(selectAttendanceLoading);

  // ── Month state ─────────────────────────────────────────────
  const [monthDate, setMonthDate] = useState(() => startOfMonth(new Date()));

  const startDate   = format(startOfMonth(monthDate), 'yyyy-MM-dd');
  const endDate     = format(endOfMonth(monthDate),   'yyyy-MM-dd');
  const monthLabel  = format(monthDate, 'MMMM yyyy');
  const isFutureMth = monthDate > startOfMonth(new Date());
  const isCurrentMth = isSameMonth(monthDate, new Date());

  // ── Fetch ───────────────────────────────────────────────────
  const fetchData = useCallback(() => {
    if (!staff?.ownerId) return;
    dispatch(fetchAttendanceRequest({ ownerId: staff.ownerId, startDate, endDate }));
  }, [staff?.ownerId, startDate, endDate, dispatch]);

  useFocusEffect(fetchData);
  useEffect(() => { fetchData(); }, [monthDate]);

  // ── Attendance map ──────────────────────────────────────────
  const attMap = useMemo(() => {
    const map: Record<string, AttendanceStatus> = {};
    records
      .filter(r => r.staffId === staff?.id)
      .forEach(r => { map[r.date] = r.status as AttendanceStatus; });
    return map;
  }, [records, staff?.id]);

  // ── All days + week groups ──────────────────────────────────
  const allDays = useMemo(() =>
    eachDayOfInterval({ start: startOfMonth(monthDate), end: endOfMonth(monthDate) }),
    [monthDate],
  );

  const weekGroups = useMemo(() => groupByWeek(allDays), [allDays]);

  // ── Month-level stats (past/today only) ─────────────────────
  const pastDays   = allDays.filter(d => !isFuture(d));
  const countOf    = (s: AttendanceStatus) =>
    pastDays.filter(d => attMap[format(d, 'yyyy-MM-dd')] === s).length;

  const presentCnt  = countOf('present');
  const halfCnt     = countOf('half_day');
  const absentCnt   = countOf('absent');
  const holidayCnt  = countOf('holiday');
  const monthEarned = calculateSalary(presentCnt, halfCnt, staff?.dailyWage ?? 0, 0, holidayCnt);

  // ── Per-week summaries ──────────────────────────────────────
  const weekSummaries = weekGroups.map((days, idx) => {
    const past      = days.filter(d => !isFuture(d));
    const p         = past.filter(d => attMap[format(d, 'yyyy-MM-dd')] === 'present').length;
    const h         = past.filter(d => attMap[format(d, 'yyyy-MM-dd')] === 'half_day').length;
    const a         = past.filter(d => attMap[format(d, 'yyyy-MM-dd')] === 'absent').length;
    const e         = past.filter(d => attMap[format(d, 'yyyy-MM-dd')] === 'holiday').length;
    const earned    = calculateSalary(p, h, staff?.dailyWage ?? 0, 0, e);
    const hasFuture = days.some(d => isFuture(d));

    return {
      weekNum: idx + 1,
      rangeLabel: `${format(days[0], 'd MMM')} – ${format(days[days.length - 1], 'd MMM')}`,
      present: p, half: h, absent: a, earned,
      totalDays: past.length, hasFuture,
    };
  });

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
          {/* Title row */}
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>{'My Salary'}</Text>
            {loading && <ActivityIndicator size="small" color="rgba(255,255,255,0.6)" />}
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

            <Text style={styles.monthLabel}>{monthLabel}</Text>

            <TouchableOpacity
              onPress={() => { if (!isFutureMth) setMonthDate(m => addMonths(m, 1)); }}
              style={[styles.monthArrowBtn, isFutureMth && styles.disabledArrow]}
              disabled={isFutureMth}
              activeOpacity={0.7}
            >
              <Text style={[styles.monthArrow, isFutureMth && { opacity: 0.2 }]}>{'›'}</Text>
            </TouchableOpacity>
          </View>

          {/* Total earned */}
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>
              {isCurrentMth ? 'Earned So Far' : 'Month Total'}
            </Text>
            <Text style={styles.totalAmount}>{formatCurrencyFull(monthEarned)}</Text>
            <Text style={styles.totalFormula}>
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
        </LinearGradient>

        {/* ══ Body (light bg, rounded top) ═══════════════════════ */}
        <View style={styles.body}>

          {/* ── Daily wage strip ────────────────────────────────── */}
          <View style={styles.wageStrip}>
            <View style={styles.wageItem}>
              <Text style={styles.wageItemN}>{'₹'}{staff?.dailyWage ?? 0}</Text>
              <Text style={styles.wageItemL}>{'Per Day'}</Text>
            </View>
            <View style={styles.wageDivider} />
            <View style={styles.wageItem}>
              <Text style={[styles.wageItemN, { color: COLORS.attendancePresent }]}>{presentCnt}</Text>
              <Text style={styles.wageItemL}>{'Present'}</Text>
            </View>
            <View style={styles.wageDivider} />
            <View style={styles.wageItem}>
              <Text style={[styles.wageItemN, { color: COLORS.attendanceHalfDay }]}>{halfCnt}</Text>
              <Text style={styles.wageItemL}>{'Half Day'}</Text>
            </View>
            <View style={styles.wageDivider} />
            <View style={styles.wageItem}>
              <Text style={[styles.wageItemN, { color: COLORS.attendanceAbsent }]}>{absentCnt}</Text>
              <Text style={styles.wageItemL}>{'Absent'}</Text>
            </View>
            {holidayCnt > 0 && (
              <>
                <View style={styles.wageDivider} />
                <View style={styles.wageItem}>
                  <Text style={[styles.wageItemN, { color: COLORS.attendanceHoliday }]}>{holidayCnt}</Text>
                  <Text style={styles.wageItemL}>{'Holiday'}</Text>
                </View>
              </>
            )}
          </View>

          {/* ── Week-by-week breakdown ───────────────────────────── */}
          <Text style={styles.sectionTitle}>{'Week by Week'}</Text>

          {weekSummaries.map(wk => (
            <View key={wk.weekNum} style={styles.weekCard}>
              {/* Week header */}
              <View style={styles.weekHeader}>
                <View>
                  <Text style={styles.weekNum}>{'Week '}{wk.weekNum}</Text>
                  <Text style={styles.weekRange}>{wk.rangeLabel}</Text>
                </View>
                <View style={styles.weekEarnedBox}>
                  <Text style={styles.weekEarned}>{formatCurrencyFull(wk.earned)}</Text>
                  <Text style={styles.weekEarnedLabel}>{'earned'}</Text>
                </View>
              </View>

              {/* Breakdown chips */}
              <View style={styles.weekChips}>
                <View style={[styles.chip, { backgroundColor: COLORS.attendancePresentBg }]}>
                  <Text style={styles.chipIcon}>{'✅'}</Text>
                  <Text style={[styles.chipCount, { color: COLORS.attendancePresent }]}>{wk.present}</Text>
                  <Text style={styles.chipLabel}>{'Present'}</Text>
                </View>
                <View style={[styles.chip, { backgroundColor: COLORS.attendanceHalfDayBg }]}>
                  <Text style={styles.chipIcon}>{'🌗'}</Text>
                  <Text style={[styles.chipCount, { color: COLORS.attendanceHalfDay }]}>{wk.half}</Text>
                  <Text style={styles.chipLabel}>{'Half'}</Text>
                </View>
                <View style={[styles.chip, { backgroundColor: COLORS.attendanceAbsentBg }]}>
                  <Text style={styles.chipIcon}>{'❌'}</Text>
                  <Text style={[styles.chipCount, { color: COLORS.attendanceAbsent }]}>{wk.absent}</Text>
                  <Text style={styles.chipLabel}>{'Absent'}</Text>
                </View>
                <View style={[styles.chip, { backgroundColor: COLORS.screenBg }]}>
                  <Text style={styles.chipIcon}>{'📅'}</Text>
                  <Text style={[styles.chipCount, { color: COLORS.textMuted }]}>{wk.totalDays}</Text>
                  <Text style={styles.chipLabel}>{'Days'}</Text>
                </View>
              </View>

              {/* Formula line */}
              {wk.earned > 0 && (
                <View style={styles.weekFormula}>
                  <Text style={styles.weekFormulaTxt}>
                    {'('}
                    {wk.present}
                    {' × ₹'}
                    {staff?.dailyWage ?? 0}
                    {')  +  ('}
                    {wk.half}
                    {' × ₹'}
                    {(staff?.dailyWage ?? 0) / 2}
                    {') = '}
                    {formatCurrencyFull(wk.earned)}
                  </Text>
                </View>
              )}

              {/* Future days note */}
              {wk.hasFuture && (
                <View style={styles.futureBadge}>
                  <Text style={styles.futureBadgeTxt}>{'⏳  Ongoing — final amount updates as days pass'}</Text>
                </View>
              )}
            </View>
          ))}

          {/* ── Info card ────────────────────────────────────────── */}
          <View style={styles.infoCard}>
            <Text style={{ fontSize: 18 }}>{'💡'}</Text>
            <Text style={styles.infoTxt}>
              {'Your salary is calculated based on attendance marked by your owner. Contact them if you see any discrepancy.'}
            </Text>
          </View>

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
    paddingHorizontal: SPACING.xl, gap: SPACING.md,
  },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite, flex: 1 },

  monthBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderRadius: RADIUS.lg, borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingVertical: SPACING.sm, paddingHorizontal: SPACING.sm,
  },
  monthArrowBtn: { padding: SPACING.sm },
  disabledArrow: { opacity: 0.3 },
  monthArrow:  { fontSize: 26, color: COLORS.textWhite, fontWeight: FONT_WEIGHT.bold as any, lineHeight: 28 },
  monthLabel:  { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },

  totalBox: {
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.18)',
    padding: SPACING.base, alignItems: 'center', gap: 4,
  },
  totalLabel:   { fontSize: FONT_SIZE.xs, color: COLORS.statLabel, textTransform: 'uppercase', letterSpacing: 0.9 },
  totalAmount:  { fontSize: 34, fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite },
  totalFormula: { fontSize: FONT_SIZE.xs, color: COLORS.headerSubtext },

  // ── Body ────────────────────────────────────────────────────
  body: {
    backgroundColor: COLORS.screenBg,
    borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'],
    marginTop: -SPACING.xl, paddingTop: SPACING.xl, paddingHorizontal: SPACING.base,
  },

  // ── Wage strip ───────────────────────────────────────────────
  wageStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    paddingVertical: SPACING.md, paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  wageItem:   { flex: 1, alignItems: 'center', gap: 3 },
  wageItemN:  { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textPrimary },
  wageItemL:  { fontSize: 9, color: COLORS.textMuted, textAlign: 'center' },
  wageDivider:{ width: 0.5, height: 32, backgroundColor: COLORS.divider },

  // ── Section title ────────────────────────────────────────────
  sectionTitle: {
    fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.9,
    marginBottom: SPACING.sm,
  },

  // ── Week card ────────────────────────────────────────────────
  weekCard: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, marginBottom: SPACING.md, gap: SPACING.md,
  },
  weekHeader: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
  },
  weekNum:   { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3 },
  weekRange: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textPrimary },
  weekEarnedBox:  { alignItems: 'flex-end' },
  weekEarned:     { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.primary },
  weekEarnedLabel:{ fontSize: FONT_SIZE.xs, color: COLORS.textMuted },

  // Chip row
  weekChips: { flexDirection: 'row', gap: SPACING.sm },
  chip: {
    flex: 1, borderRadius: RADIUS.lg, paddingVertical: 8,
    alignItems: 'center', gap: 3,
  },
  chipIcon:  { fontSize: 13 },
  chipCount: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any },
  chipLabel: { fontSize: 9, color: COLORS.textMuted },

  // Formula
  weekFormula: {
    backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.md,
    padding: SPACING.sm, alignItems: 'center',
  },
  weekFormulaTxt: { fontSize: FONT_SIZE.xs, color: COLORS.primary, fontWeight: FONT_WEIGHT.medium as any },

  // Future note
  futureBadge: {
    backgroundColor: COLORS.accentSoft, borderRadius: RADIUS.md,
    padding: SPACING.sm, alignItems: 'center',
  },
  futureBadgeTxt: { fontSize: FONT_SIZE.xs, color: COLORS.accent },

  // ── Info card ────────────────────────────────────────────────
  infoCard: {
    flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start',
    backgroundColor: COLORS.infoBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.primarySoft,
    padding: SPACING.md, marginTop: SPACING.sm,
  },
  infoTxt: { flex: 1, fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, lineHeight: 18 },
});

export default MySalaryScreen;
