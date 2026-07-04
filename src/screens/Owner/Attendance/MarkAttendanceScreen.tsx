import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  StatusBar, TouchableOpacity, Modal, Pressable,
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
import AppModal from '../../../components/common/AppModal';

// ─────────────────────────────────────────────────────────────
// Status config
// ─────────────────────────────────────────────────────────────
interface StatusOption {
  value: AttendanceStatus;
  label: string;   // full label for picker
  short: string;   // short label for table cell
  color: string;
  bg:    string;
}

const STATUS_OPTIONS: StatusOption[] = [
  { value: 'present',  label: '1 Day (Present)',    short: '1 Day',  color: '#16a34a', bg: '#dcfce7' },
  { value: 'half_day', label: 'Half Day',            short: 'Half',   color: '#d97706', bg: '#fef3c7' },
  { value: 'holiday',  label: '1.5 Day (Extra Hrs)', short: '1.5 D',  color: '#7c3aed', bg: '#ede9fe' },
  { value: 'absent',   label: 'Leave / Absent',      short: 'Leave',  color: '#dc2626', bg: '#fee2e2' },
];

const getStatusOpt = (status?: AttendanceStatus): StatusOption =>
  STATUS_OPTIONS.find(o => o.value === status) ?? STATUS_OPTIONS[3]; // default absent

// ─────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────
const MarkAttendanceScreen = () => {
  const dispatch          = useAppDispatch();
  const owner             = useAppSelector(selectCurrentUser) as Owner;
  const staff             = useAppSelector(selectStaffList);
  const todayRecords      = useAppSelector(selectTodayRecords);
  const attendanceLoading = useAppSelector(selectAttendanceLoading);

  const today = DateUtils.today();

  const [attendance,    setAttendance]    = useState<Record<string, AttendanceStatus>>({});
  const [dirtyIds,      setDirtyIds]      = useState<Set<string>>(new Set());
  const [savingId,      setSavingId]      = useState<string | null>(null);
  const [pickerStaffId, setPickerStaffId] = useState<string | null>(null);
  const [success,       setSuccess]       = useState(false);
  const [lastSaved,     setLastSaved]     = useState('');

  // Fetch on focus
  useFocusEffect(
    useCallback(() => {
      if (!owner?.id) return;
      setAttendance({});
      setSavingId(null);
      setDirtyIds(new Set());
      dispatch(fetchStaffRequest(owner.id));
      dispatch(fetchAttendanceRequest({ ownerId: owner.id, startDate: today, endDate: today }));
    }, [owner?.id, today]),
  );

  // Pre-populate from today's records
  useEffect(() => {
    const todayOnly = todayRecords.filter(r => r.date === today);
    const pre: Record<string, AttendanceStatus> = {};
    todayOnly.forEach(r => { pre[r.staffId] = r.status as AttendanceStatus; });
    setAttendance(pre);
  }, [todayRecords, today]);

  // Detect save completion
  useEffect(() => {
    if (savingId && !attendanceLoading) {
      const name = staff.find(s => s.id === savingId)?.name ?? '';
      setLastSaved(name);
      setDirtyIds(prev => { const n = new Set(prev); n.delete(savingId); return n; });
      setSavingId(null);
      setSuccess(true);
    }
  }, [attendanceLoading]);

  const setStatus = (staffId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [staffId]: status }));
    setDirtyIds(prev => new Set([...prev, staffId]));
  };

  const handleUpdateSingle = (staffId: string) => {
    const member = staff.find(s => s.id === staffId);
    if (!member || savingId) return;
    setSavingId(staffId);
    dispatch(markAttendanceRequest([{
      staffId,
      ownerId:  owner.id,
      date:     today,
      status:   attendance[staffId] ?? 'absent',
      markedBy: owner.id,
      siteId:   member.siteId,
      notes:    '',
    }]));
  };

  // Summary counts
  const presentCount = Object.values(attendance).filter(s => s === 'present' || s === 'holiday' || s === 'half_day').length;
  const absentCount  = Object.values(attendance).filter(s => s === 'absent').length;
  const halfCount    = Object.values(attendance).filter(s => s === 'half_day').length;
  const extraCount   = Object.values(attendance).filter(s => s === 'holiday').length;
  const isFetching   = attendanceLoading && !savingId;
  const pickerMember = staff.find(s => s.id === pickerStaffId);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      {/* ── Gradient Header ─────────────────────────────────── */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>{'Mark Attendance'}</Text>
        <Text style={styles.headerDate}>{DateUtils.toDisplay(today)}</Text>

        <View style={styles.summaryRow}>
          {[
            { n: presentCount, l: 'Present',  color: '#4ade80' },
            { n: halfCount,    l: 'Half Day', color: '#fbbf24' },
            { n: extraCount,   l: '1.5 Day',  color: '#c084fc' },
            { n: absentCount,  l: 'Absent',   color: '#f87171' },
          ].map(item => (
            <View key={item.l} style={styles.summaryItem}>
              <Text style={[styles.summaryN, { color: item.color }]}>{item.n}</Text>
              <Text style={styles.summaryL}>{item.l}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* ── Table body ──────────────────────────────────────── */}
      <View style={styles.body}>
        {isFetching ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={typography.caption}>{'Loading attendance…'}</Text>
          </View>
        ) : staff.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={{ fontSize: 40 }}>{'👷'}</Text>
            <Text style={typography.body}>{'No team members yet'}</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.table}>

              {/* Table header */}
              <View style={[styles.row, styles.headerRow]}>
                <View style={[styles.cell, styles.colNo,     styles.headerCell]}>
                  <Text style={styles.thTxt}>{'S.No'}</Text>
                </View>
                <View style={[styles.cell, styles.colName,   styles.headerCell]}>
                  <Text style={styles.thTxt}>{'Name'}</Text>
                </View>
                <View style={[styles.cell, styles.colStatus, styles.headerCell]}>
                  <Text style={styles.thTxt}>{'Status'}</Text>
                </View>
                <View style={[styles.cell, styles.colAction, styles.headerCell, styles.lastCell]}>
                  <Text style={styles.thTxt}>{'Update'}</Text>
                </View>
              </View>

              {/* Data rows */}
              {staff.map((member, index) => {
                const isDirty  = dirtyIds.has(member.id);
                const opt      = getStatusOpt(attendance[member.id]);
                const isSaving = savingId === member.id;
                const isAlt    = index % 2 === 1;

                return (
                  <View
                    key={member.id}
                    style={[styles.row, isAlt && styles.rowAlt, index === staff.length - 1 && styles.lastRow]}
                  >
                    {/* S.No */}
                    <View style={[styles.cell, styles.colNo]}>
                      <Text style={styles.noTxt}>{index + 1}</Text>
                    </View>

                    {/* Name */}
                    <View style={[styles.cell, styles.colName]}>
                      <View style={styles.nameRow}>
                        {/* <View style={[styles.avatar, { backgroundColor: attendance[member.id] ? opt.color : '#9ca3af' }]}>
                          <Text style={styles.avatarTxt}>
                            {member.name.charAt(0).toUpperCase()}
                          </Text>
                        </View> */}
                        <View style={{ flex: 1 }}>
                          <Text style={styles.nameTxt} numberOfLines={1}>
                            {member.name} <Text style={styles.typeTxt} numberOfLines={1}>
                              ({member.staffType})
                            </Text>
                          </Text>

                        </View>
                      </View>
                    </View>

                    {/* Status: always show current status if marked, dash if not yet marked */}
                    <View style={[styles.cell, styles.colStatus]}>
                      {attendance[member.id] ? (
                        <View style={[styles.statusPill, { backgroundColor: opt.bg, borderColor: opt.color }]}>
                          <Text style={[styles.statusTxt, { color: opt.color }]}>{opt.short}</Text>
                        </View>
                      ) : (
                        <Text style={styles.dashTxt}>{'Not\nMarked'}</Text>
                      )}
                    </View>

                    {/* Update → opens picker; Save → dispatches */}
                    <View style={[styles.cell, styles.colAction, styles.lastCell]}>
                      {isDirty ? (
                        <TouchableOpacity
                          style={[styles.saveBtn, (isSaving || !!savingId) && styles.updateBtnDisabled]}
                          onPress={() => handleUpdateSingle(member.id)}
                          disabled={isSaving || !!savingId}
                          activeOpacity={0.8}
                        >
                          {isSaving ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <Text style={styles.saveBtnTxt}>{'Save'}</Text>
                          )}
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          style={[styles.updateBtn, !!savingId && styles.updateBtnDisabled]}
                          onPress={() => setPickerStaffId(member.id)}
                          disabled={!!savingId}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.updateBtnTxt}>{'Update'}</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Legend */}
            <View style={styles.legend}>
              {STATUS_OPTIONS.map(opt => (
                <View key={opt.value} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: opt.color }]} />
                  <Text style={styles.legendTxt}>{opt.label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {/* ══ Status Picker Bottom Sheet ═══════════════════════════ */}
      <Modal
        visible={!!pickerStaffId}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerStaffId(null)}
      >
        <Pressable style={styles.pickerOverlay} onPress={() => setPickerStaffId(null)}>
          <Pressable style={styles.pickerSheet}>
            <View style={styles.pickerHandle} />
            <Text style={styles.pickerTitle}>{'Select Attendance'}</Text>
            {pickerMember && (
              <Text style={styles.pickerSubtitle}>
                {pickerMember.name}
                {' · ₹'}
                {pickerMember.dailyWage}
                {'/day'}
              </Text>
            )}
            <View style={styles.pickerOptions}>
              {STATUS_OPTIONS.map(opt => {
                const isSelected = attendance[pickerStaffId ?? ''] === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.pickerOption,
                      { borderColor: opt.color, backgroundColor: isSelected ? opt.bg : '#fff' },
                    ]}
                    onPress={() => {
                      if (pickerStaffId) setStatus(pickerStaffId, opt.value);
                      setPickerStaffId(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.pickerDot, { backgroundColor: opt.color }]} />
                    <Text style={[styles.pickerOptTxt, { color: opt.color }]}>{opt.label}</Text>
                    {isSelected && <Text style={{ color: opt.color, fontSize: 16 }}>{'✓'}</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={styles.pickerCancel} onPress={() => setPickerStaffId(null)}>
              <Text style={styles.pickerCancelTxt}>{'Cancel'}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Success modal */}
      <AppModal
        visible={success}
        type="success"
        title="Attendance Updated!"
        message={`${lastSaved}'s attendance saved for ${DateUtils.toDisplay(today)}`}
        actions={[{ label: 'OK', onPress: () => setSuccess(false), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────
const BORDER      = '#d1d5db';
const HEADER_BG   = '#f3f4f6';
const ALT_ROW_BG  = '#f9fafb';

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: { paddingTop: 16, paddingBottom: 30, paddingHorizontal: SPACING.xl, gap: SPACING.xs },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  headerDate:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },

  summaryRow:  { flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.sm },
  summaryItem: {
    flex: 1, backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm, alignItems: 'center',
    borderWidth: 0.5, borderColor: COLORS.statCardBorder,
  },
  summaryN: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any },
  summaryL: { fontSize: 9, color: COLORS.statLabel, textAlign: 'center', marginTop: 2 },

  body:      { flex: 1, backgroundColor: COLORS.screenBg, borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'], marginTop: -SPACING.base, overflow: 'hidden' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: 60 },

  // ── Table ──────────────────────────────────────────────────
  table: {
    margin: SPACING.base,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },

  row:      { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: BORDER },
  headerRow:{ backgroundColor: HEADER_BG },
  rowAlt:   { backgroundColor: ALT_ROW_BG },
  lastRow:  { borderBottomWidth: 0 },

  cell: {
    borderRightWidth: 1,
    borderRightColor: BORDER,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  lastCell:   { borderRightWidth: 0 },
  headerCell: { paddingVertical: 10 },

  // Column widths
  colNo:     { width: 44 },
  colName:   { flex: 1, alignItems: 'flex-start' },
  colStatus: { width: 72 },
  colAction: { width: 64 },

  thTxt: { fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: '#374151', textAlign: 'center' },

  noTxt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: '#6b7280', textAlign: 'center' },

  nameRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 4 },
  avatar:    { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 12, fontWeight: FONT_WEIGHT.bold as any, color: '#fff' },
  nameTxt:   { fontSize: 12, fontWeight: FONT_WEIGHT.semibold as any, color: '#111827' },
  typeTxt:   { fontSize: 10, color: '#9ca3af', textTransform: 'capitalize' },

  statusPill: {
    borderWidth: 1, borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center',
  },
  statusTxt: { fontSize: 10, fontWeight: FONT_WEIGHT.bold as any },

  updateBtn: {
    backgroundColor: COLORS.btnGreyBg, borderRadius: RADIUS.md,
    paddingVertical: 4, paddingHorizontal: 8,
    alignItems: 'center', justifyContent: 'center', minWidth: 48,
    elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12, shadowRadius: 2,
  },
  updateBtnDisabled: { opacity: 0.5 },
  updateBtnTxt: { fontSize: 9.5, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.btnGrey },

  saveBtn: {
    backgroundColor: '#16a34a', borderRadius: RADIUS.md,
    paddingVertical: 4, paddingHorizontal: 8,
    alignItems: 'center', justifyContent: 'center', minWidth: 48,
  },
  saveBtnTxt: { fontSize: 9.5, fontWeight: FONT_WEIGHT.bold as any, color: '#fff' },
  dashTxt:    { fontSize: 9, color: '#9ca3af', textAlign: 'center', lineHeight: 13 },

  // ── Legend ─────────────────────────────────────────────────
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: SPACING.base, paddingBottom: SPACING.base },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:  { width: 8, height: 8, borderRadius: 4 },
  legendTxt:  { fontSize: 10, color: '#6b7280' },

  // ── Status Picker Sheet ────────────────────────────────────
  pickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  pickerSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'],
    padding: SPACING.base, paddingBottom: 32,
  },
  pickerHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#d1d5db', alignSelf: 'center', marginBottom: 16,
  },
  pickerTitle:    { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: '#111827', textAlign: 'center' },
  pickerSubtitle: { fontSize: FONT_SIZE.sm, color: '#6b7280', textAlign: 'center', marginBottom: 16, marginTop: 4 },
  pickerOptions:  { gap: 10, marginBottom: 12 },
  pickerOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1.5, borderRadius: RADIUS.lg,
    paddingVertical: 14, paddingHorizontal: 16,
  },
  pickerDot:    { width: 10, height: 10, borderRadius: 5 },
  pickerOptTxt: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any },
  pickerCancel: {
    backgroundColor: '#f3f4f6', borderRadius: RADIUS.lg,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
  },
  pickerCancelTxt: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: '#374151' },
});

export default MarkAttendanceScreen;
