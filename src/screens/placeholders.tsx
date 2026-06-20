import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, typography } from '../theme';
// import { COLORS, typography, SPACING } from './../../../theme';

const PlaceholderScreen = ({ title }: { title: string }) => (
  <View style={styles.container}>
    <Text style={{ fontSize: 48 }}>🚧</Text>
    <Text style={typography.h4}>{title}</Text>
    <Text style={typography.bodySmall}>Coming soon</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: COLORS.screenBg },
});

export const AttendanceListScreen  = () => <PlaceholderScreen title="Attendance History" />;
export const SitesScreen           = () => <PlaceholderScreen title="Manage Sites" />;
export const OwnerProfileScreen    = () => <PlaceholderScreen title="Owner Profile" />;
export const MemberDetailScreen    = () => <PlaceholderScreen title="Member Detail" />;
export const MyAttendanceScreen    = () => <PlaceholderScreen title="My Attendance" />;
export const MySalaryScreen        = () => <PlaceholderScreen title="My Salary" />;
export const StaffProfileScreen    = () => <PlaceholderScreen title="Staff Profile" />;
