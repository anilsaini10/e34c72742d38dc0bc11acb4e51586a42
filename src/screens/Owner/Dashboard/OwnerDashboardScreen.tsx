import React, { useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
  TouchableOpacity, FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector, useAppDispatch, selectCurrentUser, selectStaffList } from '../../../redux/hooks';
import { logoutRequest } from '../../../redux/slices/authSlice';
import { fetchStaffRequest } from '../../../redux/slices/staffSlice';
import { SCREEN_NAMES, Owner } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import { DateUtils } from '../../../utils/dateUtils';

const OwnerDashboardScreen = ({ navigation }: any) => {
  const dispatch  = useAppDispatch();
  const owner     = useAppSelector(selectCurrentUser) as Owner;
  const staff     = useAppSelector(selectStaffList);

  console.log('owner => ', owner)

  useFocusEffect(
    React.useCallback(() => {
      if (owner?.id) dispatch(fetchStaffRequest(owner.id));
    }, [owner?.id]),
  );

  const today     = DateUtils.today();
  const todayDisp = DateUtils.toDisplay(today);

  const quickActions = [
    { icon: '➕', label: 'Add Member',       screen: SCREEN_NAMES.AddMember,      color: COLORS.primary    },
    { icon: '📋', label: 'Mark Attendance',  screen: SCREEN_NAMES.MarkAttendance, color: COLORS.accent     },
    { icon: '💰', label: 'Salary Report',    screen: SCREEN_NAMES.SalaryReport,   color: COLORS.success    },
    // { icon: '🏗️', label: 'Manage Sites',    screen: SCREEN_NAMES.Sites,          color: COLORS.primaryDark },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Good morning 👋</Text>
              <Text style={styles.ownerName}>{owner?.name ?? 'Owner'}</Text>
              <Text style={styles.company}>{(owner as any)?.companyName ?? 'Contractor'}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(owner?.name ?? 'O').charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statN}>{staff.length}</Text>
              <Text style={styles.statL}>Total Staff</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statN}>0</Text>
              <Text style={styles.statL}>Present Today</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statN}>₹0</Text>
              <Text style={styles.statL}>This Week</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {/* Date */}
          <Text style={[typography.caption, { marginBottom: SPACING.base }]}>
            📅 {todayDisp}
          </Text>

          {/* Quick actions */}
          <Text style={[typography.h5, { marginBottom: SPACING.sm }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((a) => (
              <TouchableOpacity
                key={a.label}
                style={[styles.quickItem, { borderTopColor: a.color }]}
                onPress={() => navigation.navigate(a.screen)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickIcon}>{a.icon}</Text>
                <Text style={styles.quickLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Staff list */}
          <View style={styles.sectionHeader}>
            <Text style={typography.h5}>Team Members</Text>
            <TouchableOpacity onPress={() => navigation.navigate(SCREEN_NAMES.AddMember)}>
              <Text style={[typography.link, { fontSize: FONT_SIZE.sm }]}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {staff.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 40 }}>👷</Text>
              <Text style={typography.body}>No team members yet</Text>
              <Text style={typography.bodySmall}>Add your first labour or mistri</Text>
            </View>
          ) : (
            staff.map(member => (
              <TouchableOpacity
                key={member.id}
                style={styles.memberCard}
                onPress={() => navigation.navigate(SCREEN_NAMES.MemberDetail, { memberId: member.id })}
                activeOpacity={0.8}
              >
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>
                    {member.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.h6, { color: COLORS.textPrimary }]}>{member.name}</Text>
                  <Text style={typography.caption}>{member.staffType} · ₹{member.dailyWage}/day</Text>
                </View>
                <View style={styles.codeBox}>
                  <Text style={styles.codeLabel}>Code</Text>
                  <Text style={styles.codeValue}>{member.joinCode}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: {
    paddingTop:       40,
    paddingBottom:    40,
    paddingHorizontal: SPACING.xl,
    gap:              SPACING.base,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting:  { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  ownerName: { fontSize: FONT_SIZE['2xl'], fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite, marginTop: 2 },
  company:   { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  avatar: {
    width: 46, height: 46, borderRadius: RADIUS.full,
    backgroundColor: COLORS.avatarBg, borderWidth: 2, borderColor: COLORS.avatarBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  statsRow:  { flexDirection: 'row', gap: SPACING.sm },
  statCard: {
    flex: 1, backgroundColor: COLORS.statCardBg, borderRadius: RADIUS.md,
    padding: SPACING.md, alignItems: 'center', borderWidth: 0.5, borderColor: COLORS.statCardBorder,
  },
  statN:  { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  statL:  { fontSize: FONT_SIZE.xs, color: COLORS.statLabel, marginTop: 2, textAlign: 'center' },
  body:  { backgroundColor: COLORS.screenBg, borderRadius: RADIUS['2xl'], marginTop: -SPACING.lg, padding: SPACING.base },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  quickItem: {
    width: '47%', backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderTopWidth: 3, padding: SPACING.md, alignItems: 'center', gap: SPACING.xs,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
  },
  quickIcon:  { fontSize: 28 },
  quickLabel: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textPrimary, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  emptyBox: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING['2xl'] },
  memberCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.md, marginBottom: SPACING.sm,
  },
  memberAvatar: {
    width: 40, height: 40, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  memberAvatarText: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  codeBox: { alignItems: 'center', backgroundColor: COLORS.primarySoft, borderRadius: RADIUS.md, padding: SPACING.sm },
  codeLabel: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted },
  codeValue: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.primary },
});

export default OwnerDashboardScreen;
