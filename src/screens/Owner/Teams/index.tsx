import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity, ActivityIndicator, Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  useAppSelector, useAppDispatch,
  selectStaffList, selectCurrentUser, selectStaffLoading,
} from '../../../redux/hooks';
import { fetchStaffRequest } from '../../../redux/slices/staffSlice';
import { SCREEN_NAMES, Owner } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import VectorIcons from '../../../assets/VectorIcons';

const TYPE_COLOR: Record<string, { color: string; bg: string }> = {
  labour: { color: COLORS.staffLabourColor, bg: COLORS.staffLabourBg },
  mistri: { color: COLORS.staffMistriColor, bg: COLORS.staffMistriBg },
};
const typeStyle = (t: string) => TYPE_COLOR[t?.toLowerCase()] ?? { color: COLORS.tableHeaderText, bg: COLORS.tableHeaderBg };

const TeamsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const owner    = useAppSelector(selectCurrentUser) as Owner;
  const staff    = useAppSelector(selectStaffList);
  const loading  = useAppSelector(selectStaffLoading);

  useFocusEffect(
    useCallback(() => {
      if (owner?.id) dispatch(fetchStaffRequest(owner.id));
    }, [owner?.id]),
  );

  const shareCode = (name: string, code: string) =>
    Share.share({ message: `Join my team on FieldBook!\n${name}'s join code: ${code}` });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />

      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientMid]} style={styles.header}>
        <Text style={styles.headerTitle}>{'Team Members'}</Text>
        <Text style={styles.headerSub}>{staff.length} member{staff.length !== 1 ? 's' : ''}</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate(SCREEN_NAMES.AddMember)}
          activeOpacity={0.8}
        >
          <Text style={styles.addBtnTxt}>{'+ Add Member'}</Text>
        </TouchableOpacity>
      </LinearGradient>

      <View style={styles.body}>
        {loading && staff.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : staff.length === 0 ? (
          <View style={styles.center}>
            <Text style={{ fontSize: 48 }}>{'👷'}</Text>
            <Text style={typography.body}>{'No team members yet'}</Text>
            <Text style={typography.bodySmall}>{'Add your first labour or mistri'}</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.table}>

              {/* Header row */}
              <View style={[styles.row, styles.hRow]}>
                <View style={[styles.cell, styles.cNo,   styles.hCell]}><Text style={styles.th}>{'#'}</Text></View>
                <View style={[styles.cell, styles.cName, styles.hCell]}><Text style={styles.th}>{'Name'}</Text></View>
                <View style={[styles.cell, styles.cCode, styles.hCell]}><Text style={styles.th}>{'Code'}</Text></View>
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
                        <View style={[styles.avatar, { backgroundColor: ts.color }]}>
                          <Text style={styles.avatarTxt}>{member.name.charAt(0).toUpperCase()}</Text>
                        </View>
                        <Text style={styles.nameTxt} numberOfLines={1}>{member.name}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={[styles.cell, styles.cCode, styles.codeCell]}
                      onPress={() => shareCode(member.name, member.joinCode)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.codeTxt}>{member.joinCode}</Text>
                      <VectorIcons.FA name="share" size={10} color={COLORS.primary} style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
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
  cCode: { width: 74 },
  cSal:  { width: 58 },
  cType: { width: 68 },

  th:      { fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.tableHeaderText, textAlign: 'center' },
  noTxt:   { fontSize: 12, color: COLORS.tableMutedText, textAlign: 'center' },
  codeCell:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  codeTxt:   { fontSize: 11, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.primary, textAlign: 'center', letterSpacing: 0.5 },
  salTxt:  { fontSize: 11, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.tablePrimaryText, textAlign: 'center' },

  nameWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  avatar:   { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  avatarTxt:{ fontSize: 11, fontWeight: FONT_WEIGHT.bold as any, color: COLORS.white },
  nameTxt:  { fontSize: 12, fontWeight: FONT_WEIGHT.semibold as any, color: COLORS.tablePrimaryText, flex: 1 },

  typePill: { borderWidth: 1, borderRadius: RADIUS.full, paddingHorizontal: 7, paddingVertical: 3 },
  typeTxt:  { fontSize: 10, fontWeight: FONT_WEIGHT.semibold as any },
});

export default TeamsScreen;
