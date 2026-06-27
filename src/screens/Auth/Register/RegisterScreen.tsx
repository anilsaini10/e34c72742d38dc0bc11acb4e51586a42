import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppDispatch, useAppSelector, selectAuthLoading, selectAuthError } from '../../../redux/hooks';
import { registerOwnerRequest, clearError } from '../../../redux/slices/authSlice';
import { COLORS, SPACING, RADIUS, typography } from '../../../theme';
import VectorIcons from '../../../assets/VectorIcons';
import AppInput from '../../../components/common/AppInput';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

const RegisterScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const loading  = useAppSelector(selectAuthLoading);
  const error    = useAppSelector(selectAuthError);

  const [name,        setName]        = useState('');
  const [phone,       setPhone]       = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password,    setPassword]    = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [errors,      setErrors]      = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim())                   e.name        = 'Name is required';
    if (phone.length < 10)              e.phone       = 'Enter valid phone number';
    if (password.length < 6)            e.password    = 'Min 6 characters';
    if (password !== confirmPass)       e.confirmPass = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) return;
    dispatch(registerOwnerRequest({ name, phone, password, companyName }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

          <LinearGradient
            colors={[COLORS.gradientStart, COLORS.gradientMid]}
            style={styles.header}
          >
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
              <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textWhite} />
            </TouchableOpacity>
            <Text style={[typography.h3, { color: COLORS.textWhite }]}>Create Account</Text>
            <Text style={[typography.bodySmall, { color: COLORS.headerSubtext }]}>
              Register as Owner / Contractor
            </Text>
          </LinearGradient>

          <View style={styles.card}>
            <AppInput label="Full Name" icon="👤" placeholder="Your name"
              value={name} onChangeText={setName} error={errors.name} required />
            <AppInput label="Phone Number" icon="📱" placeholder="10-digit phone"
              value={phone} onChangeText={setPhone} keyboardType="phone-pad"
              maxLength={10} error={errors.phone} required />
            <AppInput label="Company / Firm Name" icon="🏢" placeholder="Optional"
              value={companyName} onChangeText={setCompanyName} />
            <AppInput label="Password" icon="🔒" placeholder="Min 6 characters"
              value={password} onChangeText={setPassword}
              secureTextEntry={!showPass}
              rightIcon={showPass ? '🙈' : '👁️'}
              onRightIconPress={() => setShowPass(!showPass)}
              error={errors.password} required />
            <AppInput label="Confirm Password" icon="🔐" placeholder="Re-enter password"
              value={confirmPass} onChangeText={setConfirmPass}
              secureTextEntry={!showPass} error={errors.confirmPass} required />

            <GradientButton label="Create Account" onPress={handleRegister} loading={loading} />

            <View style={styles.footer}>
              <Text style={typography.bodySmall}>Already have account? </Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={typography.link}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppModal
        visible={!!error}
        type="error"
        title="Registration Failed"
        message={error ?? ''}
        actions={[{ label: 'OK', onPress: () => dispatch(clearError()), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: {
    paddingTop:       40,
    paddingBottom:    40,
    paddingHorizontal: SPACING.xl,
    gap:              SPACING.xs,
  },
  back: { marginBottom: SPACING.sm },
  card: {
    backgroundColor:   COLORS.cardBg,
    borderRadius:      RADIUS['2xl'],
    margin:            SPACING.base,
    marginTop:         -SPACING.xl,
    padding:           SPACING.xl,
    gap:               SPACING.xs,
  },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.base },
});

export default RegisterScreen;
