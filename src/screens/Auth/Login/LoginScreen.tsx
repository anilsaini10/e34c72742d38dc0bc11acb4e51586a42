import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppDispatch, useAppSelector, selectAuthLoading, selectAuthError } from '../../../redux/hooks';
import { loginRequest, clearError } from '../../../redux/slices/authSlice';
import { SCREEN_NAMES, UserRole } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import AppInput from '../../../components/common/AppInput';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

type Role = { key: UserRole; label: string; icon: string };
const ROLES: Role[] = [
  { key: 'owner', label: 'Owner / Contractor', icon: '👷' },
  { key: 'staff', label: 'Labour / Mistri',    icon: '🔨' },
];

const LoginScreen = ({ navigation }: any) => {
  const dispatch  = useAppDispatch();
  const loading   = useAppSelector(selectAuthLoading);
  const error     = useAppSelector(selectAuthError);

  const [role,     setRole]     = useState<UserRole>('owner');
  const [phone,    setPhone]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [phoneErr, setPhoneErr] = useState('');

  const validate = (): boolean => {
    if (!phone.trim() || phone.length < 10) {
      setPhoneErr('Enter valid 10-digit phone number');
      return false;
    }
    setPhoneErr('');
    return true;
  };

  const handleLogin = () => {
    if (!validate()) return;
    dispatch(loginRequest({ phone, password, role }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

          {/* Header */}
          <LinearGradient
            colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
            style={styles.header}
          >
            <Text style={styles.appName}>ContractorApp</Text>
            <Text style={styles.tagline}>Attendance & Salary Manager</Text>
          </LinearGradient>

          {/* Card */}
          <View style={styles.card}>
            {/* Role selector */}
            <View style={styles.roleRow}>
              {ROLES.map(r => (
                <TouchableOpacity
                  key={r.key}
                  style={[styles.roleBtn, role === r.key && styles.roleBtnActive]}
                  onPress={() => setRole(r.key)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.roleIcon}>{r.icon}</Text>
                  <Text style={[styles.roleLabel, role === r.key && styles.roleLabelActive]}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[typography.h4, { marginBottom: SPACING.base }]}>Sign in</Text>

            <AppInput
              label="Phone Number"
              icon="📱"
              placeholder="Enter 10-digit phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
              error={phoneErr}
              required
            />
            <AppInput
              label="Password"
              icon="🔒"
              placeholder="Enter password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass}
              rightIcon={showPass ? '🙈' : '👁️'}
              onRightIconPress={() => setShowPass(!showPass)}
              required
            />

            <TouchableOpacity style={styles.forgotBtn}>
              <Text style={[typography.link, { fontSize: FONT_SIZE.sm }]}>Forgot Password?</Text>
            </TouchableOpacity>

            <GradientButton
              label="Sign in"
              onPress={handleLogin}
              loading={loading}
              style={{ marginTop: SPACING.sm }}
            />

            {role === 'staff' && (
              <GradientButton
                label="Join with code"
                onPress={() => navigation.navigate(SCREEN_NAMES.JoinWithCode)}
                variant="ghost"
                style={{ marginTop: SPACING.sm }}
              />
            )}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={typography.bodySmall}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate(SCREEN_NAMES.Register)}>
              <Text style={[typography.link, { fontSize: FONT_SIZE.sm }]}>Register as Owner</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      <AppModal
        visible={!!error}
        type="error"
        title="Login Failed"
        message={error ?? ''}
        actions={[{ label: 'OK', onPress: () => dispatch(clearError()), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: {
    paddingTop:    40,
    paddingBottom: 50,
    paddingHorizontal: SPACING.xl,
    alignItems:    'center',
    gap:           SPACING.xs,
  },
  appName:  { ...typography.h2, color: COLORS.textWhite },
  tagline:  { ...typography.bodySmall, color: COLORS.headerSubtext },
  card: {
    backgroundColor:   COLORS.cardBg,
    borderRadius:      RADIUS['2xl'],
    margin:            SPACING.base,
    marginTop:         -SPACING.xl,
    padding:           SPACING.xl,
  },
  roleRow: {
    flexDirection: 'row',
    gap:           SPACING.sm,
    marginBottom:  SPACING.lg,
  },
  roleBtn: {
    flex:             1,
    flexDirection:    'row',
    alignItems:       'center',
    gap:              SPACING.xs,
    backgroundColor:  COLORS.tabBg,
    borderRadius:     RADIUS.md,
    padding:          SPACING.md,
    borderWidth:      1,
    borderColor:      COLORS.cardBorder,
  },
  roleBtnActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor:     COLORS.primary,
  },
  roleIcon:  { fontSize: 18 },
  roleLabel: {
    fontSize:   FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium as any,
    color:      COLORS.textMuted,
    flexShrink: 1,
  },
  roleLabelActive: { color: COLORS.primary },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: SPACING.sm },
  footer: {
    flexDirection:  'row',
    justifyContent: 'center',
    padding:        SPACING.base,
  },
});

export default LoginScreen;
