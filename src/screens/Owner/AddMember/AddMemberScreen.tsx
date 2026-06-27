import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector, selectStaffLoading, selectCurrentUser } from '../../../redux/hooks';
import { addStaffRequest, addStaffFailure } from '../../../redux/slices/staffSlice';
import { StaffType, Owner } from '../../../types';
import { COLORS, SPACING, RADIUS, typography, FONT_SIZE } from '../../../theme';
import VectorIcons from '../../../assets/VectorIcons';
import AppInput from '../../../components/common/AppInput';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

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
  const staffError   = useAppSelector((s: any) => s.staff.error);

  const [name,       setName]       = useState('');
  const [phone,      setPhone]      = useState('');
  const [dailyWage,  setDailyWage]  = useState('');
  const [password,   setPassword]   = useState('');
  const [showPass,   setShowPass]   = useState(false);
  const [staffType,  setStaffType]  = useState<StaffType>('labour');
  const [errors,     setErrors]     = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Navigate back once the saga finishes successfully
  useEffect(() => {
    if (submitting && !staffLoading) {
      if (!staffError) {
        navigation.goBack();
      }
      // If error, stay on screen — AppModal will show it
      setSubmitting(false);
    }
  }, [staffLoading, submitting, staffError]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim())             e.name      = 'Name is required';
    if (phone.length < 10)        e.phone     = 'Enter valid 10-digit phone';
    if (!dailyWage.trim())        e.dailyWage = 'Daily wage is required';
    if (isNaN(Number(dailyWage))) e.dailyWage = 'Enter valid amount';
    if (password.length < 6)      e.password  = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    setSubmitting(true);
    dispatch(addStaffRequest({
      name,
      phone,
      password,
      staffType,
      dailyWage:    Number(dailyWage),
      ownerId:      owner.id,
      weeklyOffDay: 0,
    }));
  };

  const dismissError = () => dispatch(addStaffFailure(''));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.screenBg} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={typography.h4}>Add Team Member</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Staff type selector */}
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

        {/* Fields */}
        <View style={styles.card}>
          <AppInput
            label="Full Name" icon="👤" placeholder="Member's name"
            value={name} onChangeText={setName} error={errors.name} required
          />
          <AppInput
            label="Phone Number" icon="📱" placeholder="10-digit phone"
            value={phone} onChangeText={setPhone} keyboardType="phone-pad"
            maxLength={10} error={errors.phone} required
          />
          <AppInput
            label="Daily Wage (₹)" icon="💰" placeholder="Amount per day"
            value={dailyWage} onChangeText={setDailyWage} keyboardType="numeric"
            error={errors.dailyWage} required
          />
          <AppInput
            label="Login Password" icon="🔒"
            placeholder="Min 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
            rightIcon={showPass ? '🙈' : '👁️'}
            onRightIconPress={() => setShowPass(p => !p)}
            error={errors.password}
            required
          />

          {/* Info box */}
          <View style={styles.infoBox}>
            <Text style={{ fontSize: 20 }}>💡</Text>
            <Text style={[typography.bodySmall, { flex: 1 }]}>
              Member can login directly using their{' '}
              <Text style={{ color: COLORS.primary, fontWeight: '600' }}>phone number</Text>
              {' '}+{' '}
              <Text style={{ color: COLORS.primary, fontWeight: '600' }}>this password</Text>
              {'. '}
              A unique join code is also generated to share their details.
            </Text>
          </View>

          <GradientButton
            label="Add Member"
            onPress={handleAdd}
            loading={staffLoading && submitting}
            icon="➕"
          />
        </View>

      </ScrollView>

      {/* Error modal */}
      <AppModal
        visible={!!staffError && !submitting}
        type="error"
        title="Failed to Add Member"
        message={staffError ?? ''}
        actions={[{ label: 'OK', onPress: dismissError, variant: 'primary' }]}
      />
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
  typeBtnActive:   { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  typeIcon:        { fontSize: 24 },
  typeLabel: {
    fontSize: FONT_SIZE.xs, fontWeight: '500', color: COLORS.textMuted, textAlign: 'center',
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
