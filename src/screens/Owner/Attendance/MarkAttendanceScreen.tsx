import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  StatusBar, TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector, useAppDispatch, selectStaffList, selectCurrentUser } from '../../../redux/hooks';
import { markAttendanceRequest } from '../../../redux/slices/attendanceSlice';
import { fetchStaffRequest } from '../../../redux/slices/staffSlice';
import { AttendanceStatus, Owner } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { AttendanceBadge, AttendanceSelector } from '../../../components/common/AttendanceBadge';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

const MarkAttendanceScreen = () => {
  const dispatch = useAppDispatch();
  const owner    = useAppSelector(selectCurrentUser) as Owner;
  const staff    = useAppSelector(selectStaffList);

  useFocusEffect(
    React.useCallback(() => {
      if (owner?.id) dispatch(fetchStaffRequest(owner.id));
    }, [owner?.id]),
  );

  const today    = DateUtils.today();
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [success,    setSuccess]    = useState(false);

  const setStatus = (staffId: string, status: AttendanceStatus) =>
    setAttendance(prev => ({ ...prev, [staffId]: status }));

  const handleSave = () => {
    const records = staff.map(s => ({
      staffId:   s.id,
      ownerId:   owner.id,
      date:      today,
      status:    attendance[s.id] ?? 'absent',
      markedBy:  owner.id,
      siteId:    s.siteId,
    }));
    dispatch(markAttendanceRequest(records));
    setSuccess(true);
  };

  const allMarked = staff.every(s => attendance[s.id]);
  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const absentCount  = Object.values(attendance).filter(s => s === 'absent').length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Mark Attendance</Text>
        <Text style={styles.headerDate}>{DateUtils.toShort(today)}</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryN}>{presentCount}</Text>
            <Text style={styles.summaryL}>Present</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryN}>{absentCount}</Text>
            <Text style={styles.summaryL}>Absent</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryN}>{staff.length - Object.keys(attendance).length}</Text>
            <Text style={styles.summaryL}>Pending</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {staff.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 40 }}>👷</Text>
            <Text style={typography.body}>No team members yet</Text>
          </View>
        ) : (
          staff.map(member => (
            <View key={member.id} style={styles.memberCard}>
              <View style={styles.memberInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{member.name.charAt(0)}</Text>
                </View>
                <View>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={typography.caption}>{member.staffType}</Text>
                </View>
              </View>
              <AttendanceSelector
                value={attendance[member.id]}
                onChange={(s) => setStatus(member.id, s)}
              />
            </View>
          ))
        )}

        {staff.length > 0 && (
          <View style={styles.saveBox}>
            <GradientButton
              label={allMarked ? '✅ Save Attendance' : `Mark & Save (${Object.keys(attendance).length}/${staff.length})`}
              onPress={handleSave}
              icon="💾"
            />
          </View>
        )}
      </ScrollView>

      <AppModal
        visible={success}
        type="success"
        title="Attendance Saved!"
        message={`${presentCount} present, ${absentCount} absent for ${DateUtils.toDisplay(today)}`}
        actions={[{ label: 'Done', onPress: () => setSuccess(false), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: { paddingTop: 40, paddingBottom: 30, paddingHorizontal: SPACING.xl, gap: SPACING.xs },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  headerDate:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  summaryRow:  { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  summaryItem: {
    flex: 1, backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.md,
    padding: SPACING.sm, alignItems: 'center', borderWidth: 0.5, borderColor: COLORS.statCardBorder,
  },
  summaryN: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  summaryL: { fontSize: FONT_SIZE.xs, color: COLORS.statLabel },
  scroll:   { flex: 1, backgroundColor: COLORS.screenBg, padding: SPACING.base, borderRadius: RADIUS['2xl'], marginTop: -SPACING.base },
  emptyBox: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING['3xl'] },
  memberCard: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, marginBottom: SPACING.md, gap: SPACING.md,
  },
  memberInfo: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 38, height: 38, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  memberName: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textPrimary },
  saveBox:    { paddingVertical: SPACING.base },
});

export default MarkAttendanceScreen;
