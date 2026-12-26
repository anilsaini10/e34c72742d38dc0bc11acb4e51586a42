import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_NAMES, Owner, StaffMember } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import AppIcon from '../../../components/common/AppIcon';
import { getImageUri } from '../../../utils/imageUtils';
import { OwnerDB, StaffDB } from '../../../services/local/database';

const TYPE_COLOR: Record<string, { color: string; bg: string }> = {
  labour: { color: COLORS.staffLabourColor, bg: COLORS.staffLabourBg },
  mistri: { color: COLORS.staffMistriColor, bg: COLORS.staffMistriBg },
};
const typeStyle = (t: string) => TYPE_COLOR[t?.toLowerCase()] ?? { color: COLORS.tableHeaderText, bg: COLORS.tableHeaderBg };

const TeamsScreen = ({ navigation }: any) => {
  const [owner, setOwner]     = useState<Owner | null>(null);
  const [staff, setStaff]     = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const o = OwnerDB.get();
      setOwner(o);
      if (o) setStaff(StaffDB.getByOwner(o.id));
      setLoading(false);
    }, []),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientMid]} style={styles.header}>
        <Text style={styles.headerTitle}>{'Team Members'}</Text>
        <Text style={styles.headerSub}>{staff.length} member{staff.length !== 1 ? 's' : ''}</Text>
        <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate(SCREEN_NAMES.AddMember)}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnTxt}>{'+ Add Member'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
            onPress={() => navigation.navigate(SCREEN_NAMES.ManageMemberTypes)}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <AppIcon name="settings" size={14} color={COLORS.textWhite} />
              <Text style={styles.addBtnTxt}>Types</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {loading && staff.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : staff.length === 0 ? (
          <View style={styles.center}>
            <AppIcon name="hard-hat" size={48} color={COLORS.textMuted} />
            <Text style={typography.body}>{'No team members yet'}</Text>
            <Text style={typography.bodySmall}>{'Add your first team member'}</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.table}>

              {/* Header row */}
              <View style={[styles.row, styles.hRow]}>
                <View style={[styles.cell, styles.cNo,   styles.hCell]}><Text style={styles.th}>{'#'}</Text></View>
                <View style={[styles.cell, styles.cName, styles.hCell]}><Text style={styles.th}>{'Name'}</Text></View>
                <View style={[styles.cell, styles.cSal,  styles.hCell]}><Text style={styles.th}>{'₹/Day'}</Text></View>
                <View style={[styles.cell, styles.cType, styles.hCell, styles.lastCell]}><Text style={styles.th}>{'Type'}</Text></View>
              </View>

              {/* Data rows */}
              {staff.map((member, i) => {
                const ts = typeStyle(member.staffType);
                return (
                  <TouchableOpacity
                    key={member.id}
                    style={[styles.row, i % 2 === 1 && styles.rowAlt, i === staff.length - 1 && styles.lastRow]}
                    onPress={() => navigation.navigate(SCREEN_NAMES.MemberDetail, { memberId: member.id })}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.cell, styles.cNo]}>
                      <Text style={styles.noTxt}>{i + 1}</Text>
                    </View>
                    <View style={[styles.cell, styles.cName]}>
                      <View style={styles.nameWrap}>
                        {member.profileImage ? (
                          <Image source={{ uri: getImageUri(member.profileImage) }} style={styles.avatarImg} />
                        ) : (
                          <View style={[styles.avatar, { backgroundColor: ts.color }]}>
                            <Text style={styles.avatarTxt}>{member.name.charAt(0).toUpperCase()}</Text>
                          </View>
                        )}
                        <Text style={styles.nameTxt} numberOfLines={1}>{member.name}</Text>
                      </View>
                    </View>
                    <View style={[styles.cell, styles.cSal]}>
                      <Text style={styles.salTxt}>{'₹'}{member.dailyWage}</Text>
                    </View>
                    <View style={[styles.cell, styles.cType, styles.lastCell]}>
                      <View style={[styles.typePill, { backgroundColor: ts.bg, borderColor: ts.color }]}>
                        <Text style={[styles.typeTxt, { color: ts.color }]}>
                          {member.staffType.charAt(0).toUpperCase() + member.staffType.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: {
    paddingTop: 16, paddingBottom: 32, paddingHorizontal: SPACING.xl, gap: SPACING.xs,
  },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.textWhite },
  headerSub:   { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  addBtn: {
    alignSelf: 'flex-start', marginTop: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.full,
    paddingVertical: 6, paddingHorizontal: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
  },
  addBtnTxt: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.textWhite },

  body: {
    flex: 1, backgroundColor: COLORS.screenBg,
    borderTopLeftRadius: RADIUS['2xl'], borderTopRightRadius: RADIUS['2xl'],
    marginTop: -SPACING.base, overflow: 'hidden',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: 80 },

  table: {
    margin: SPACING.base,
    borderWidth: 1, borderColor: COLORS.tableBorder,
    borderRadius: RADIUS.lg, overflow: 'hidden',
    backgroundColor: COLORS.white,
  },
  row:     { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.tableBorder },
  hRow:    { backgroundColor: COLORS.tableHeaderBg },
  rowAlt:  { backgroundColor: COLORS.tableRowAlt },
  lastRow: { borderBottomWidth: 0 },

  cell: {
    borderRightWidth: 1, borderRightColor: COLORS.tableBorder,
    justifyContent: 'center', alignItems: 'center',
    paddingVertical: 10, paddingHorizontal: 6,
  },
  hCell:    { paddingVertical: 10 },
  lastCell: { borderRightWidth: 0 },

  cNo:   { width: 36 },
  cName: { flex: 1, alignItems: 'flex-start' },
  cSal:  { width: 72 },
  cType: { width: 80 },

  th:      { fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.tableHeaderText, textAlign: 'center' },
  noTxt:   { fontSize: 12, color: COLORS.tableMutedText, textAlign: 'center' },
  salTxt:  { fontSize: 11, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.tablePrimaryText, textAlign: 'center' },

  nameWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  avatar:   { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  avatarTxt:{ fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.white },
  avatarImg:{ width: 26, height: 26, borderRadius: 13 },
  nameTxt:  { fontSize: 12, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.tablePrimaryText, flex: 1 },

  typePill: { borderWidth: 1, borderRadius: RADIUS.full, paddingHorizontal: 7, paddingVertical: 3 },
  typeTxt:  { fontSize: 10, fontWeight: FONT_WEIGHT.semibold as any },
});

export default TeamsScreen;
