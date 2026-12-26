import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, typography } from '../theme';
import AppIcon from '../components/common/AppIcon';

const PlaceholderScreen = ({ title }: { title: string }) => (
  <View style={styles.container}>
    <AppIcon name="construction" size={48} color={COLORS.textMuted} />
    <Text style={typography.h4}>{title}</Text>
    <Text style={typography.bodySmall}>Coming soon</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, backgroundColor: COLORS.screenBg },
});

export const AttendanceListScreen  = () => <PlaceholderScreen title="Attendance History" />;
export const SitesScreen           = () => <PlaceholderScreen title="Manage Sites" />;
