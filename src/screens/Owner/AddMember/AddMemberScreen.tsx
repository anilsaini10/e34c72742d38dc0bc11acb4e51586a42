import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector, selectStaffLoading, selectCurrentUser } from '../../../redux/hooks';
import { addStaffRequest } from '../../../redux/slices/staffSlice';
import { StaffType, Owner } from '../../../types';
import { COLORS, SPACING, RADIUS, typography } from '../../../theme';
import AppInput from '../../../components/common/AppInput';
import GradientButton from '../../../components/common/GradientButton';

type StaffTypeOption = { key: StaffType; label: string; icon: string };
const STAFF_TYPES: StaffTypeOption[] = [
  { key: 'labour',     label: 'Labour',     icon: '👷' },
  { key: 'mistri',     label: 'Mistri',     icon: '🔨' },
  { key: 'supervisor', label: 'Supervisor', icon: '📋' },
];

const AddMemberScreen = ({ navigation }: any) => {
  const dispatch     = useAppDispatch();
  const owner        = useAppSelector(selectCurrentUser) as Owner;
  const staffLoading = useAppSelector(selectStaffLoading);

  const [name,        setName]        = useState('');
  const [phone,       setPhone]       = useState('');
  const [dailyWage,   setDailyWage]   = useState('');
  const [staffType,   setStaffType]   = useState<StaffType>('labour');
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [submitting,  setSubmitting]  = useState(false);

  // Navigate back once the saga finishes (loading goes false after submit)
  useEffect(() => {
    if (submitting && !staffLoading) {
      navigation.goBack();
    }
  }, [staffLoading, submitting]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim())              e.name      = 'Name is required';
    if (phone.length < 10)         e.phone     = 'Enter valid phone';
    if (!dailyWage.trim())         e.dailyWage = 'Daily wage is required';
    if (isNaN(Number(dailyWage)))  e.dailyWage = 'Enter valid amount';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    setSubmitting(true);
    dispatch(addStaffRequest({
      name,
      phone,
      staffType,
      dailyWage:    Number(dailyWage),
      ownerId:      owner.id,
      weeklyOffDay: 0,
    }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.screenBg} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 24 }}>←</Text>
          </TouchableOpacity>
          <Text style={typography.h4}>Add Team Member</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.card}>
          <Text style={[typography.label, { marginBottom: SPACING.sm }]}>Member Type *</Text>
          <View style={styles.typeRow}>
            {STAFF_TYPES.map(t => (
              <TouchableOpacity
                key={t.key}
                style={[styles.typeBtn, staffType === t.key && styles.typeBtnActive]}
                onPress={() => setStaffType(t.key)}
                activeOpacity={0.8}
              >
                <Text style={styles.typeIcon}>{t.icon}</Text>
                <Text style={[styles.typeLabel, staffType === t.key && styles.typeLabelActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <AppInput label="Full Name" icon="👤" placeholder="Member's name"
            value={name} onChangeText={setName} error={errors.name} required />
          <AppInput label="Phone Number" icon="📱" placeholder="10-digit phone"
            value={phone} onChangeText={setPhone} keyboardType="phone-pad"
            maxLength={10} error={errors.phone} required />
          <AppInput label="Daily Wage (₹)" icon="💰" placeholder="Amount per day"
            value={dailyWage} onChangeText={setDailyWage} keyboardType="numeric"
            error={errors.dailyWage} required />

          <View style={styles.infoBox}>
            <Text style={{ fontSize: 20 }}>💡</Text>
            <Text style={[typography.bodySmall, { flex: 1 }]}>
              A unique{' '}
              <Text style={{ color: COLORS.primary, fontWeight: '600' }}>6-digit join code</Text>
              {' '}will be generated. Share it with your team member to view their details.
            </Text>
          </View>

          <GradientButton label="Add Member" onPress={handleAdd} loading={staffLoading && submitting} />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.screenBg },
  scroll: { padding: SPACING.base },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.base,
  },
  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS.xl,
    borderWidth: 0.5, borderColor: COLORS.cardBorder,
    padding: SPACING.base, marginBottom: SPACING.md,
  },
  typeRow:        { flexDirection: 'row', gap: SPACING.sm },
  typeBtn: {
    flex: 1, alignItems: 'center', gap: SPACING.xs,
    backgroundColor: COLORS.tabBg, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  typeBtnActive:  { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  typeIcon:       { fontSize: 24 },
  typeLabel: {
    fontSize: 11, fontWeight: '500', color: COLORS.textMuted, textAlign: 'center',
  },
  typeLabelActive: { color: COLORS.primary },
  infoBox: {
    flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start',
    backgroundColor: COLORS.infoBg, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.base,
    borderWidth: 0.5, borderColor: COLORS.primarySoft,
  },
});

export default AddMemberScreen;
