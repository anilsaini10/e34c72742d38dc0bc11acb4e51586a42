import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { AttendanceStatus } from '../../types';
import AppIcon, { type IconName } from './AppIcon';

const STATUS_CONFIG: Record<AttendanceStatus, { label: string; icon: IconName; color: string; bg: string }> = {
  present:  { label: 'Present',  icon: 'check-circle', color: COLORS.attendancePresent,  bg: COLORS.attendancePresentBg  },
  absent:   { label: 'Absent',   icon: 'x-circle',     color: COLORS.attendanceAbsent,   bg: COLORS.attendanceAbsentBg   },
  half_day: { label: 'Half Day', icon: 'circle-dot',   color: COLORS.attendanceHalfDay,  bg: COLORS.attendanceHalfDayBg  },
  holiday:  { label: 'Holiday',  icon: 'umbrella',     color: COLORS.attendanceHoliday,  bg: COLORS.attendanceHolidayBg  },
  overtime: { label: 'Overtime', icon: 'clock',        color: COLORS.statusExtra,       bg: COLORS.statusExtraBg       },
};

interface AttendanceBadgeProps {
  status:     AttendanceStatus;
  onPress?:   () => void;
  showLabel?: boolean;
  size?:      'sm' | 'md';
}

export const AttendanceBadge = ({
  status, onPress, showLabel = true, size = 'md',
}: AttendanceBadgeProps) => {
  const cfg = STATUS_CONFIG[status];
  const Component = onPress ? TouchableOpacity : View;

  return (
    <Component
      onPress={onPress}
      style={[
        styles.badge,
        { backgroundColor: cfg.bg },
        size === 'sm' && styles.badgeSm,
      ]}
    >
      <AppIcon name={cfg.icon} size={size === 'sm' ? 11 : 14} color={cfg.color} />
      {showLabel && (
        <Text style={[styles.label, { color: cfg.color }, size === 'sm' && styles.labelSm]}>
          {cfg.label}
        </Text>
      )}
    </Component>
  );
};

// Attendance selector — pick status for a staff member
interface AttendanceSelectorProps {
  value?:    AttendanceStatus;
  onChange:  (status: AttendanceStatus) => void;
}

export const AttendanceSelector = ({ value, onChange }: AttendanceSelectorProps) => {
  const statuses: AttendanceStatus[] = ['present', 'absent', 'half_day', 'holiday'];
  return (
    <View style={styles.selectorRow}>
      {statuses.map(s => {
        const cfg    = STATUS_CONFIG[s];
        const active = value === s;
        return (
          <TouchableOpacity
            key={s}
            style={[
              styles.selectorItem,
              { borderColor: cfg.color },
              active && { backgroundColor: cfg.bg },
            ]}
            onPress={() => onChange(s)}
            activeOpacity={0.75}
          >
            <AppIcon name={cfg.icon} size={12} color={cfg.color} />
            <Text style={[styles.selectorLabel, { color: active ? cfg.color : COLORS.textMuted }]}>
              {cfg.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection:    'row',
    alignItems:       'center',
    gap:              4,
    borderRadius:     RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical:  SPACING.xs,
  },
  badgeSm: {
    paddingHorizontal: SPACING.sm,
    paddingVertical:   2,
  },
  icon:    { fontSize: 14 },
  iconSm:  { fontSize: 11 },
  label: {
    fontSize:   FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold as any,
  },
  labelSm: { fontSize: FONT_SIZE.xs },
  selectorRow: {
    flexDirection: 'row',
    gap:           SPACING.xs,
    flexWrap:      'wrap',
  },
  selectorItem: {
    flexDirection:    'row',
    alignItems:       'center',
    gap:              4,
    borderRadius:     RADIUS.md,
    borderWidth:      1,
    paddingHorizontal: SPACING.sm,
    paddingVertical:  SPACING.xs,
    backgroundColor:  COLORS.cardBg,
  },
  selectorIcon:  { fontSize: 12 },
  selectorLabel: {
    fontSize:   FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium as any,
  },
});
