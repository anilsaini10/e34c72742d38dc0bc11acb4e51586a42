import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  StatusBar, TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector, selectStaffList, selectCurrentUser } from '../../../redux/hooks';
import { Owner, SalarySummary } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { formatCurrencyFull, generateWeeklyReport, shareOnWhatsApp, calculateSalary } from '../../../utils/helpers';
import GradientButton from '../../../components/common/GradientButton';

const SalaryReportScreen = () => {
  const owner    = useAppSelector(selectCurrentUser) as Owner;
  const staff    = useAppSelector(selectStaffList);
  const today    = DateUtils.today();
  const { start, end } = DateUtils.weekRange(today);

  // Mock summaries — replace with real data from Redux
  const summaries: SalarySummary[] = staff.map(s => ({
    staffId:     s.id,
    staffName:   s.name,
    staffType:   s.staffType,
    weekStart:   start,
    weekEnd:     end,
    presentDays: 5,
    absentDays:  1,
    halfDays:    0,
    dailyWage:   s.dailyWage,
    totalAmount: calculateSalary(5, 0, s.dailyWage),
    deductions:  0,
    netAmount:   calculateSalary(5, 0, s.dailyWage),
    isPaid:      false,
  }));

  const totalPayable = summaries.reduce((sum, s) => sum + s.netAmount, 0);

  const handleShareWhatsApp = async () => {
    const msg = generateWeeklyReport(
      owner?.name ?? 'Owner',
      'Site',
      start, end,
      summaries,
    );
    await shareOnWhatsApp(msg);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>💰 Salary Report</Text>
        <Text style={styles.headerDate}>
          {DateUtils.weekLabel(start, end)}
        </Text>
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Total Payable</Text>
          <Text style={styles.totalAmount}>{formatCurrencyFull(totalPayable)}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {summaries.map(s => (
          <View key={s.staffId} style={styles.salaryCard}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{s.staffName.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.staffName}>{s.staffName}</Text>
                <Text style={typography.caption}>{s.staffType}</Text>
              </View>
              <Text style={styles.amount}>{formatCurrencyFull(s.netAmount)}</Text>
            </View>
            <View style={styles.cardDetails}>
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>✅</Text>
                <Text style={typography.bodySmall}>Present: {s.presentDays} days</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>❌</Text>
                <Text style={typography.bodySmall}>Absent: {s.absentDays} days</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>💵</Text>
                <Text style={typography.bodySmall}>₹{s.dailyWage}/day</Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.shareBox}>
          <GradientButton
            label="Share on WhatsApp"
            onPress={handleShareWhatsApp}
            icon="📲"
            gradientColors={['#25D366', '#128C7E']}
          />
          <GradientButton
            label="Share via SMS"
            onPress={() => {}}
            variant="ghost"
            icon="💬"
            style={{ marginTop: SPACING.sm }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: { paddingTop: 40, paddingBottom: 30, paddingHorizontal: SPACING.xl, gap: SPACING.sm },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  headerDate:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  totalBox: {
    backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 0.5, borderColor: COLORS.statCardBorder, alignItems: 'center',
  },
  totalLabel:  { fontSize: FONT_SIZE.sm, color: COLORS.statLabel },
  totalAmount: { fontSize: FONT_SIZE['3xl'], fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite },
  scroll:  { flex: 1, backgroundColor: COLORS.screenBg, borderRadius: RADIUS['2xl'], marginTop: -SPACING.base, padding: SPACING.base },
  salaryCard: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder, padding: SPACING.base, marginBottom: SPACING.md,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  avatar: {
    width: 40, height: 40, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  staffName:  { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  amount:     { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.primary },
  cardDetails: { flexDirection: 'row', justifyContent: 'space-around' },
  detailItem:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  detailIcon:  { fontSize: 12 },
  shareBox:    { paddingVertical: SPACING.base },
});

export default SalaryReportScreen;
