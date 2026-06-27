import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  StatusBar, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  useAppSelector, useAppDispatch,
  selectStaffList, selectCurrentUser,
  selectTodayRecords, selectAttendanceLoading,
} from '../../../redux/hooks';
import {
  markAttendanceRequest,
  fetchAttendanceRequest,
} from '../../../redux/slices/attendanceSlice';
import { fetchStaffRequest } from '../../../redux/slices/staffSlice';
import { AttendanceStatus, Owner } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { AttendanceSelector } from '../../../components/common/AttendanceBadge';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

const MarkAttendanceScreen = () => {
  const dispatch          = useAppDispatch();
  const owner             = useAppSelector(selectCurrentUser) as Owner;
  const staff             = useAppSelector(selectStaffList);
  const todayRecords      = useAppSelector(selectTodayRecords);
  const attendanceLoading = useAppSelector(selectAttendanceLoading);

  const today = DateUtils.today();

  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [saving,     setSaving]     = useState(false);
  const [success,    setSuccess]    = useState(false);
  const [error,      setError]      = useState('');

  // Fetch staff list + today's existing attendance whenever screen is focused
  useFocusEffect(
    React.useCallback(() => {
      if (!owner?.id) return;
      // Clear local attendance immediately so stale Redux data doesn't show
      setAttendance({});
      setSaving(false);
      setSuccess(false);
      dispatch(fetchStaffRequest(owner.id));
      dispatch(fetchAttendanceRequest({ ownerId: owner.id, startDate: today, endDate: today }));
    }, [owner?.id, today]),
  );

  // Pre-populate only from records that match TODAY's date
  useEffect(() => {
    const todayOnly = todayRecords.filter(r => r.date === today);
    const prePopulated: Record<string, AttendanceStatus> = {};
    todayOnly.forEach(r => {
      prePopulated[r.staffId] = r.status as AttendanceStatus;
    });
    setAttendance(prePopulated);
  }, [todayRecords, today]);

  // Show success modal after saga completes
  useEffect(() => {
    if (saving && !attendanceLoading) {
      setSaving(false);
      setSuccess(true);
    }
  }, [attendanceLoading, saving]);

  const setStatus = (staffId: string, status: AttendanceStatus) =>
    setAttendance(prev => ({ ...prev, [staffId]: status }));

  const handleSave = () => {
    if (staff.length === 0) return;
    setSaving(true);
    const records = staff.map(s => ({
      staffId:  s.id,
      ownerId:  owner.id,
      date:     today,
      status:   attendance[s.id] ?? 'absent',
      markedBy: owner.id,
      siteId:   s.siteId,
      notes:    '',
    }));
    dispatch(markAttendanceRequest(records));
  };

  const markedCount  = Object.keys(attendance).length;
  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const absentCount  = Object.values(attendance).filter(s => s === 'absent').length;
  const halfCount    = Object.values(attendance).filter(s => s === 'half_day').length;
  const pendingCount = staff.length - markedCount;

  const isFetching = attendanceLoading && !saving;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Mark Attendance</Text>
        <Text style={styles.headerDate}>{DateUtils.toDisplay(today)}</Text>

        <View style={styles.summaryRow}>
          {[
            { n: presentCount, l: 'Present' },
            { n: absentCount,  l: 'Absent' },
            { n: halfCount,    l: 'Half Day' },
            { n: pendingCount, l: 'Pending' },
          ].map(item => (
            <View key={item.l} style={styles.summaryItem}>
              <Text style={styles.summaryN}>{item.n}</Text>
              <Text style={styles.summaryL}>{item.l}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isFetching ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={typography.caption}>Loading attendance...</Text>
          </View>
        ) : staff.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 40 }}>👷</Text>
            <Text style={typography.body}>No team members yet</Text>
            <Text style={typography.bodySmall}>Add members from the Dashboard</Text>
          </View>
        ) : (
          <>
            {staff.map(member => (
              <View key={member.id} style={styles.memberCard}>
                <View style={styles.memberInfo}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{member.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={typography.caption}>{member.staffType} · ₹{member.dailyWage}/day</Text>
                  </View>
                </View>
                <AttendanceSelector
                  value={attendance[member.id]}
                  onChange={(s) => setStatus(member.id, s)}
                />
              </View>
            ))}

          </>
        )}
      </ScrollView>

      {!isFetching ? <View style={styles.saveBox}>
        <GradientButton
          label={markedCount === staff.length
            ? '✅ Save Attendance'
            : `Mark & Save (${markedCount}/${staff.length})`}
          onPress={handleSave}
          loading={saving}
          icon="💾"
        />
      </View> : null}

      <AppModal
        visible={success}
        type="success"
        title="Attendance Saved!"
        message={`${presentCount} present, ${absentCount} absent, ${halfCount} half day — ${DateUtils.toDisplay(today)}`}
        actions={[{ label: 'Done', onPress: () => setSuccess(false), variant: 'primary' }]}
      />

      <AppModal
        visible={!!error}
        type="error"
        title="Save Failed"
        message={error}
        actions={[{ label: 'OK', onPress: () => setError(''), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: { paddingTop: 16, paddingBottom: 30, paddingHorizontal: SPACING.xl, gap: SPACING.xs },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  headerDate:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  summaryRow:  { flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.sm },
  summaryItem: {
    flex: 1, backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.md,
    padding: SPACING.sm, alignItems: 'center', borderWidth: 0.5, borderColor: COLORS.statCardBorder,
  },
  summaryN: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  summaryL: { fontSize: 9, color: COLORS.statLabel, textAlign: 'center' },
  scroll:       { flex: 1, backgroundColor: COLORS.screenBg, borderRadius: RADIUS['2xl'], marginTop: -SPACING.base },
  scrollContent: { padding: SPACING.base, paddingBottom: SPACING['3xl'] },
  loaderBox: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING['3xl'] },
  emptyBox:  { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING['3xl'] },
  memberCard: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, marginBottom: SPACING.md, gap: SPACING.sm,
  },
  memberInfo: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 40, height: 40, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  memberName: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  saveBox:    { 
    paddingTop: SPACING.sm,
    position:'absolute',
    bottom:10,
    alignSelf:'center'
   },
});

export default MarkAttendanceScreen;
