import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector, selectCurrentUser } from '../../../redux/hooks';
import { StaffMember } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { formatCurrencyFull } from '../../../utils/helpers';
import { AttendanceBadge } from '../../../components/common/AttendanceBadge';

const StaffDashboardScreen = () => {
  const staff = useAppSelector(selectCurrentUser) as StaffMember;
  const today = DateUtils.today();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <ScrollView showsVerticalScrollIndicator={false}>

        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Welcome 👋</Text>
              <Text style={styles.staffName}>{staff?.name ?? 'Staff'}</Text>
              <Text style={styles.staffType}>{staff?.staffType ?? 'Labour'}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(staff?.name ?? 'S').charAt(0)}</Text>
            </View>
          </View>
          {/* Join code display */}
          <View style={styles.codeBox}>
            <Text style={styles.codeLabel}>Your Join Code</Text>
            <Text style={styles.codeValue}>{staff?.joinCode ?? '------'}</Text>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {/* Today status */}
          <View style={styles.todayCard}>
            <Text style={typography.h5}>Today — {DateUtils.toShort(today)}</Text>
            <AttendanceBadge status="present" />
          </View>

          {/* Stats */}
          <Text style={[typography.h5, { marginBottom: SPACING.sm }]}>This Week</Text>
          <View style={styles.statsGrid}>
            {[
              { icon: '✅', label: 'Present',  value: '5', color: COLORS.attendancePresent },
              { icon: '❌', label: 'Absent',   value: '1', color: COLORS.attendanceAbsent  },
              { icon: '💰', label: 'Earned',   value: formatCurrencyFull((staff?.dailyWage ?? 0) * 5), color: COLORS.primary },
              { icon: '📅', label: 'Days',     value: '6', color: COLORS.accent },
            ].map(item => (
              <View key={item.label} style={[styles.statItem, { borderTopColor: item.color }]}>
                <Text style={{ fontSize: 20 }}>{item.icon}</Text>
                <Text style={[styles.statValue, { color: item.color }]}>{item.value}</Text>
                <Text style={typography.caption}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* Daily wage info */}
          <View style={styles.wageCard}>
            <Text style={styles.wageIcon}>💵</Text>
            <View>
              <Text style={typography.bodySmall}>Daily Wage</Text>
              <Text style={styles.wageAmount}>
                {formatCurrencyFull(staff?.dailyWage ?? 0)}/day
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: { paddingTop: 40, paddingBottom: 40, paddingHorizontal: SPACING.xl, gap: SPACING.base },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  staffName: { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite, marginTop: 2 },
  staffType: { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext, textTransform: 'capitalize' },
  avatar: {
    width: 46, height: 46, borderRadius: RADIUS.full,
    backgroundColor: COLORS.avatarBg, borderWidth: 2, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText:  { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  codeBox: {
    backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 0.5, borderColor: COLORS.statCardBorder,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  codeLabel: { fontSize: FONT_SIZE.sm, color: COLORS.statLabel },
  codeValue: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite, letterSpacing: 3 },
  body:  { backgroundColor: COLORS.screenBg, borderRadius: RADIUS['2xl'], marginTop: -SPACING.base, padding: SPACING.base },
  todayCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg, borderWidth: 0.5,
    borderColor: COLORS.cardBorder, padding: SPACING.base, marginBottom: SPACING.base,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.base },
  statItem: {
    width: '47%', backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderTopWidth: 3, borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.md, alignItems: 'center', gap: SPACING.xs,
  },
  statValue: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any },
  wageCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg, borderWidth: 0.5,
    borderColor: COLORS.cardBorder, padding: SPACING.base,
  },
  wageIcon:   { fontSize: 32 },
  wageAmount: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.primary },
});

export default StaffDashboardScreen;
