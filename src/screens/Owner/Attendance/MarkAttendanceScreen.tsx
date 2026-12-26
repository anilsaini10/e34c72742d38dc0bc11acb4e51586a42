import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  StatusBar, TouchableOpacity, Modal, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { AttendanceStatus, Owner, StaffMember, AttendanceRecord } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';
import { useToast } from '../../../components/common/Toast';
import AppIcon from '../../../components/common/AppIcon';
import { OwnerDB, StaffDB, AttendanceDB } from '../../../services/local/database';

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
  { value: 'present',  label: '1 Day (Present)',     short: '1 Day',  color: COLORS.statusPresent,  bg: COLORS.statusPresentBg  },
  { value: 'half_day', label: 'Half Day',             short: 'Half',   color: COLORS.statusHalfDay,  bg: COLORS.statusHalfDayBg  },
  { value: 'holiday',  label: '1.5 Day (Extra Hrs)',  short: '1.5 D',  color: COLORS.statusExtra,    bg: COLORS.statusExtraBg    },
  { value: 'overtime', label: '2x Day (Overtime)',     short: '2x OT',  color: '#F97316',             bg: '#FFF7ED'               },
  { value: 'absent',   label: 'Leave / Absent',       short: 'Leave',  color: COLORS.statusAbsent,   bg: COLORS.statusAbsentBg   },
];

const getStatusOpt = (status?: AttendanceStatus): StatusOption =>
  STATUS_OPTIONS.find(o => o.value === status) ?? STATUS_OPTIONS[3]; // default absent

// ─────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────
const MarkAttendanceScreen = () => {
  const { showToast }     = useToast();

  const today = DateUtils.today();

  const [owner, setOwner]                     = useState<Owner | null>(null);
  const [staff, setStaff]                     = useState<StaffMember[]>([]);
  const [loading, setLoading]                 = useState(true);
  const [attendance,    setAttendance]         = useState<Record<string, AttendanceStatus>>({});
  const [dirtyIds,      setDirtyIds]           = useState<Set<string>>(new Set());
  const [savingId,      setSavingId]           = useState<string | null>(null);
  const [pickerStaffId, setPickerStaffId]      = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const o = OwnerDB.get();
      setOwner(o);
      if (!o) { setLoading(false); return; }
      const staffList = StaffDB.getByOwner(o.id);
      setStaff(staffList);
      const todayRecords = AttendanceDB.getByOwner(o.id, today, today);
      const pre: Record<string, AttendanceStatus> = {};
      todayRecords.forEach(r => { pre[r.staffId] = r.status as AttendanceStatus; });
      setAttendance(pre);
      setSavingId(null);
      setDirtyIds(new Set());
      setLoading(false);
    }, [today]),
  );

  const setStatus = (staffId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [staffId]: status }));
    setDirtyIds(prev => new Set([...prev, staffId]));
  };

  const handleUpdateSingle = (staffId: string) => {
    const member = staff.find(s => s.id === staffId);
    if (!member || !owner || savingId) return;
    setSavingId(staffId);
    AttendanceDB.markBatch([{
      staffId,
      ownerId:  owner.id,
      date:     today,
      status:   attendance[staffId] ?? 'absent',
      markedBy: owner.id,
      notes:    '',
    }]);
    setDirtyIds(prev => { const n = new Set(prev); n.delete(staffId); return n; });
    setSavingId(null);
    showToast(`${member.name}'s attendance saved`, 'success');
  };

  // Summary counts
  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const absentCount  = Object.values(attendance).filter(s => s === 'absent').length;
  const halfCount    = Object.values(attendance).filter(s => s === 'half_day').length;
  const extraCount   = Object.values(attendance).filter(s => s === 'holiday').length;
  const overtimeCount = Object.values(attendance).filter(s => s === 'overtime').length;
  const isFetching   = loading;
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
            { n: presentCount, l: 'Present',  color: COLORS.attendancePresent },
            { n: halfCount,    l: 'Half Day', color: COLORS.attendanceHalfDay },
            { n: extraCount,    l: '1.5 Day',   color: COLORS.attendanceHoliday },
            { n: overtimeCount, l: 'OT 2x',    color: '#F97316' },
            { n: absentCount,   l: 'Absent',   color: COLORS.attendanceAbsent },
          ].map(item => (
            <View key={item.l} style={styles.summaryItem}>
              <Text style={[styles.summaryN, { color: item.color }]}>{item.n}</Text>
              <Text style={styles.summaryL}>{item.l}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* ── Register notebook body ──────────────────────────── */}
      <View style={styles.body}>
        {isFetching ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={typography.caption}>{'Loading attendance…'}</Text>
          </View>
        ) : staff.length === 0 ? (
          <View style={styles.centerBox}>
            <AppIcon name="hard-hat" size={40} color={COLORS.textMuted} />
            <Text style={typography.body}>{'No team members yet'}</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Register page container */}
            <View style={styles.registerPage}>
              {/* Table header row */}
              <View style={[styles.row, styles.headerRow]}>
                <View style={[styles.cell, styles.colNo, styles.headerCell]}>
                  <Text style={styles.thTxt}>{'No.'}</Text>
                </View>
                <View style={[styles.cell, styles.colName, styles.headerCell]}>
                  <Text style={[styles.thTxt, { textAlign: 'left', paddingLeft: 8 }]}>{'Name & Type'}</Text>
                </View>
                <View style={[styles.cell, styles.colStatus, styles.headerCell]}>
                  <Text style={styles.thTxt}>{'Status'}</Text>
                </View>
                <View style={[styles.cell, styles.colAction, styles.headerCell, styles.lastCell]}>
                  <Text style={styles.thTxt}>{'Action'}</Text>
                </View>
              </View>

              {/* Data rows — ruled lines */}
              {staff.map((member, index) => {
                const isDirty  = dirtyIds.has(member.id);
                const opt      = getStatusOpt(attendance[member.id]);
                const isSaving = savingId === member.id;

                return (
                  <View
                    key={member.id}
                    style={[styles.row, index === staff.length - 1 && styles.lastRow]}
                  >
                    {/* S.No */}
                    <View style={[styles.cell, styles.colNo]}>
                      <Text style={styles.noTxt}>{index + 1}</Text>
                    </View>

                    {/* Name */}
                    <View style={[styles.cell, styles.colName]}>
                      <View style={styles.nameRow}>
                        <View style={{ flex: 1, paddingLeft: 4 }}>
                          <Text style={styles.nameTxt} numberOfLines={1}>
                            {member.name}
                          </Text>
                          <Text style={styles.typeTxt} numberOfLines={1}>
                            {member.staffType}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Status */}
                    <View style={[styles.cell, styles.colStatus]}>
                      {attendance[member.id] ? (
                        <View style={[styles.statusPill, { backgroundColor: opt.bg, borderColor: opt.color }]}>
                          <Text style={[styles.statusTxt, { color: opt.color }]}>{opt.short}</Text>
                        </View>
                      ) : (
                        <Text style={styles.dashTxt}>{'—'}</Text>
                      )}
                    </View>

                    {/* Action */}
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
                      { borderColor: opt.color, backgroundColor: isSelected ? opt.bg : COLORS.white },
                    ]}
                    onPress={() => {
                      if (pickerStaffId) setStatus(pickerStaffId, opt.value);
                      setPickerStaffId(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.pickerDot, { backgroundColor: opt.color }]} />
                    <Text style={[styles.pickerOptTxt, { color: opt.color }]}>{opt.label}</Text>
                    {isSelected && <AppIcon name="check" size={16} color={opt.color} />}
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

    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────────────────────
// Styles — Register Notebook Theme
// ─────────────────────────────────────────────────────────────
const RULED_LINE  = COLORS.inputBorder;
const MARGIN_RED  = COLORS.gradientEnd;
const PAGE_BG     = COLORS.cardBg;
const HEADER_BG   = COLORS.tableHeaderBg;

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

  // ── Register page container ───────────────────────────────
  registerPage: {
    margin: SPACING.base,
    backgroundColor: PAGE_BG,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: RULED_LINE,
    elevation: 3,
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: 'relative',
  },

  marginLine: {
    position: 'absolute',
    left: 43,
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: MARGIN_RED,
    opacity: 0.4,
    zIndex: 1,
  },

  registerTitleRow: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: RULED_LINE,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: HEADER_BG,
  },
  registerTitle: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  registerDate: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },

  // ── Table rows (ruled notebook lines) ─────────────────────
  row: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: RULED_LINE,
    backgroundColor: PAGE_BG,
  },
  headerRow: {
    backgroundColor: HEADER_BG,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.tableBorder,
  },
  lastRow: { borderBottomWidth: 0 },

  cell: {
    borderRightWidth: 0.5,
    borderRightColor: RULED_LINE,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 6,
  },
  lastCell:   { borderRightWidth: 0 },
  headerCell: { paddingVertical: 10 },

  colNo:     { width: 44 },
  colName:   { flex: 1, alignItems: 'flex-start' },
  colStatus: { width: 72 },
  colAction: { width: 64 },

  thTxt: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.textSecondary,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  noTxt: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textMuted,
    textAlign: 'center',
  },

  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameTxt: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.semibold as any,
    color: COLORS.textPrimary,
  },
  typeTxt: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'capitalize',
    marginTop: 1,
  },

  statusPill: {
    borderWidth: 1,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  statusTxt: { fontSize: 10, fontWeight: FONT_WEIGHT.bold as any },

  updateBtn: {
    backgroundColor: COLORS.screenBg,
    borderRadius: RADIUS.md,
    paddingVertical: 5,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  updateBtnDisabled: { opacity: 0.5 },
  updateBtnTxt: {
    fontSize: 9.5,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.textSecondary,
  },

  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 5,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
  },
  saveBtnTxt: { fontSize: 9.5, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.white },
  dashTxt:    { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },

  // ── Legend ─────────────────────────────────────────────────
  legend: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm,
    paddingBottom: SPACING.base,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:  { width: 8, height: 8, borderRadius: 4 },
  legendTxt:  { fontSize: 10, color: COLORS.textMuted },

  // ── Status Picker Sheet ────────────────────────────────────
  pickerOverlay: { flex: 1, backgroundColor: COLORS.modalOverlay, justifyContent: 'flex-end' },
  pickerSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'],
    padding: SPACING.base, paddingBottom: 32,
  },
  pickerHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: COLORS.cardBorder, alignSelf: 'center', marginBottom: 16,
  },
  pickerTitle:    { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textPrimary, textAlign: 'center' },
  pickerSubtitle: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, textAlign: 'center', marginBottom: 16, marginTop: 4 },
  pickerOptions:  { gap: 10, marginBottom: 12 },
  pickerOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1.5, borderRadius: RADIUS.lg,
    paddingVertical: 14, paddingHorizontal: 16,
  },
  pickerDot:    { width: 10, height: 10, borderRadius: 5 },
  pickerOptTxt: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any },
  pickerCancel: {
    backgroundColor: COLORS.screenBg, borderRadius: RADIUS.lg,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
  },
  pickerCancelTxt: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textSecondary },
});

export default MarkAttendanceScreen;
