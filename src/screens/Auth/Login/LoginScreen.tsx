import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  KeyboardAvoidingView, Platform, TouchableOpacity,
  TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';
import { useAppDispatch, useAppSelector, selectAuthLoading, selectAuthError } from '../../../redux/hooks';
import { loginRequest, clearError } from '../../../redux/slices/authSlice';
import { SCREEN_NAMES, UserRole } from '../../../types';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, typography } from '../../../theme';
import AppInput from '../../../components/common/AppInput';
import VectorIcons from '../../../assets/VectorIcons';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

type Step = 'phone' | 'otp';
type Role = { key: UserRole; label: string; icon: string };

const ROLES: Role[] = [
  { key: 'owner', label: 'Owner / Contractor', icon: '👷' },
  { key: 'staff', label: 'Labour / Mistri',    icon: '🔨' },
];
const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

const LoginScreen = ({ navigation }: any) => {
  const dispatch  = useAppDispatch();
  const authLoading = useAppSelector(selectAuthLoading);
  const authError   = useAppSelector(selectAuthError);

  // ── Step 1 state ────────────────────────────────────────────
  const [step,     setStep]     = useState<Step>('phone');
  const [role,     setRole]     = useState<UserRole>('owner');
  const [phone,    setPhone]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [phoneErr, setPhoneErr] = useState('');
  const [passErr,  setPassErr]  = useState('');

  // ── Step 2 state ────────────────────────────────────────────
  const [otp,        setOtp]        = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError,   setOtpError]   = useState('');
  const [timer,      setTimer]      = useState(RESEND_SECONDS);
  const [sending,    setSending]    = useState(false);

  const confirmationRef = useRef<any>(null);
  const otpRefs = useRef<Array<TextInput | null>>(Array(OTP_LENGTH).fill(null));

  // ── Countdown timer ─────────────────────────────────────────
  useEffect(() => {
    if (step !== 'otp' || timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [step, timer]);

  // ── Validate Step 1 ─────────────────────────────────────────
  const validatePhone = (): boolean => {
    let ok = true;
    if (!phone.trim() || phone.length < 10) {
      setPhoneErr('Enter valid 10-digit phone number');
      ok = false;
    } else { setPhoneErr(''); }
    if (!password.trim() || password.length < 6) {
      setPassErr('Password must be at least 6 characters');
      ok = false;
    } else { setPassErr(''); }
    return ok;
  };

  // ── Send OTP ─────────────────────────────────────────────────
  const handleSendOtp = useCallback(async () => {
    if (!validatePhone()) return;

    dispatch(loginRequest({ phone, password, role }));


    return;
    try {
      setSending(true);
      setOtpError('');
      const confirmation = await auth().signInWithPhoneNumber(`+91${phone}`);
      confirmationRef.current = confirmation;
      setOtp(Array(OTP_LENGTH).fill(''));
      setTimer(RESEND_SECONDS);
      setStep('otp');
      // auto-focus first OTP box
      setTimeout(() => otpRefs.current[0]?.focus(), 300);
    } catch (e: any) {
      console.log('e?.message => ', e?.message)
      setPhoneErr(e?.message ?? 'Failed to send OTP. Check the number and try again.');
    } finally {
      setSending(false);
    }
  }, [phone, password]);

  // ── Resend OTP ───────────────────────────────────────────────
  const handleResend = useCallback(async () => {
    if (timer > 0) return;
    try {
      setSending(true);
      setOtpError('');
      const confirmation = await auth().signInWithPhoneNumber(`+91${phone}`);
      confirmationRef.current = confirmation;
      setOtp(Array(OTP_LENGTH).fill(''));
      setTimer(RESEND_SECONDS);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (e: any) {
      setOtpError('Failed to resend OTP. Try again.');
    } finally {
      setSending(false);
    }
  }, [phone, timer]);

  // ── Verify OTP & Login ───────────────────────────────────────
  const handleVerify = useCallback(async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      setOtpError('Enter all 6 digits of the OTP');
      return;
    }
    try {
      setOtpLoading(true);
      setOtpError('');
      await confirmationRef.current.confirm(code);
      // OTP verified — dispatch existing email/password login saga
      dispatch(loginRequest({ phone, password, role }));
    } catch {
      setOtpError('Incorrect OTP. Please check and try again.');
    } finally {
      setOtpLoading(false);
    }
  }, [otp, phone, password, role]);

  // ── OTP box input handler ────────────────────────────────────
  const handleOtpChange = (value: string, index: number) => {
    // accept only digits; handle paste (take first 6 digits)
    const digits = value.replace(/\D/g, '');
    if (digits.length > 1) {
      // pasted full OTP
      const arr = digits.slice(0, OTP_LENGTH).split('');
      while (arr.length < OTP_LENGTH) arr.push('');
      setOtp(arr);
      otpRefs.current[Math.min(digits.length - 1, OTP_LENGTH - 1)]?.focus();
      return;
    }
    const next = [...otp];
    next[index] = digits;
    setOtp(next);
    if (digits && index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      const next = [...otp];
      next[index - 1] = '';
      setOtp(next);
      otpRefs.current[index - 1]?.focus();
    }
  };

  const goBack = () => {
    setStep('phone');
    setOtp(Array(OTP_LENGTH).fill(''));
    setOtpError('');
    dispatch(clearError());
  };

  // ── Loading state across both steps ─────────────────────────
  const isLoading = sending || otpLoading || authLoading;

  // ────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.gradientStart} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ── Gradient Header ──────────────────────────────── */}
          <LinearGradient
            colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
            style={styles.header}
          >
            {step === 'otp' && (
              <TouchableOpacity onPress={goBack} style={styles.backRow}>
                <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textWhite} />
                <Text style={styles.backTxt}>Change Number</Text>
              </TouchableOpacity>
            )}

            <View style={styles.logoWrap}>
              <Text style={styles.logoIcon}>📋</Text>
            </View>
            <Text style={styles.appName}>FieldBook</Text>
            <Text style={styles.tagline}>
              {step === 'phone'
                ? 'Attendance & Salary Manager'
                : `OTP sent to +91 ${phone.slice(0, 5)}×××××`}
            </Text>

            {step === 'otp' && (
              <View style={styles.otpSentBadge}>
                <Text style={styles.otpSentTxt}>✅  Verify your phone number</Text>
              </View>
            )}
          </LinearGradient>

          {/* ── Step 1 — Phone + Password ────────────────────── */}
          {step === 'phone' && (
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

              <Text style={[typography.h4, { marginBottom: SPACING.base }]}>Sign In</Text>

              <AppInput
                label="Phone Number"
                icon="📱"
                placeholder="Enter 10-digit phone"
                value={phone}
                onChangeText={v => { setPhone(v); setPhoneErr(''); }}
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
                onChangeText={v => { setPassword(v); setPassErr(''); }}
                secureTextEntry={!showPass}
                rightIcon={showPass ? '🙈' : '👁️'}
                onRightIconPress={() => setShowPass(p => !p)}
                error={passErr}
                required
              />

              <TouchableOpacity style={styles.forgotBtn}>
                <Text style={[typography.link, { fontSize: FONT_SIZE.sm }]}>Forgot Password?</Text>
              </TouchableOpacity>

              <GradientButton
                label={sending ? 'Sending OTP…' : 'Send OTP'}
                onPress={handleSendOtp}
                loading={sending}
                icon="📲"
                style={{ marginTop: SPACING.sm }}
              />

              {role === 'staff' && (
                <GradientButton
                  label="Join with Code"
                  onPress={() => navigation.navigate(SCREEN_NAMES.JoinWithCode)}
                  variant="ghost"
                  style={{ marginTop: SPACING.sm }}
                />
              )}
            </View>
          )}

          {/* ── Step 2 — OTP Verification ────────────────────── */}
          {step === 'otp' && (
            <View style={styles.card}>
              <Text style={[typography.h4, { marginBottom: 4 }]}>Enter OTP</Text>
              <Text style={[typography.bodySmall, { marginBottom: SPACING.xl, color: COLORS.textMuted }]}>
                We sent a 6-digit code to{' '}
                <Text style={{ color: COLORS.primary, fontWeight: FONT_WEIGHT.semibold as any }}>
                  +91 {phone}
                </Text>
              </Text>

              {/* 6-box OTP input */}
              <View style={styles.otpRow}>
                {Array(OTP_LENGTH).fill(0).map((_, i) => (
                  <TextInput
                    key={i}
                    ref={el => { otpRefs.current[i] = el; }}
                    style={[
                      styles.otpBox,
                      otp[i] ? styles.otpBoxFilled : null,
                      otpError ? styles.otpBoxError : null,
                    ]}
                    value={otp[i]}
                    onChangeText={v => handleOtpChange(v, i)}
                    onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, i)}
                    keyboardType="number-pad"
                    maxLength={OTP_LENGTH}  // allow paste
                    textAlign="center"
                    selectTextOnFocus
                    caretHidden
                  />
                ))}
              </View>

              {/* Error */}
              {!!otpError && (
                <Text style={styles.otpErrorTxt}>{otpError}</Text>
              )}

              {/* Resend */}
              <View style={styles.resendRow}>
                {timer > 0 ? (
                  <Text style={styles.timerTxt}>
                    Resend OTP in{' '}
                    <Text style={{ color: COLORS.primary, fontWeight: FONT_WEIGHT.semibold as any }}>
                      {timer}s
                    </Text>
                  </Text>
                ) : (
                  <TouchableOpacity onPress={handleResend} disabled={sending}>
                    {sending
                      ? <ActivityIndicator size="small" color={COLORS.primary} />
                      : <Text style={styles.resendTxt}>Didn't receive? Resend OTP</Text>
                    }
                  </TouchableOpacity>
                )}
              </View>

              {/* Verify button */}
              <GradientButton
                label={authLoading ? 'Logging in…' : 'Verify & Login'}
                onPress={handleVerify}
                loading={isLoading}
                icon="✅"
                style={{ marginTop: SPACING.base }}
              />

              {/* OTP info note */}
              <View style={styles.noteBox}>
                <Text style={styles.noteTxt}>
                  🔐 OTP is valid for 60 seconds. Do not share it with anyone.
                </Text>
              </View>
            </View>
          )}

          {/* ── Footer ───────────────────────────────────────── */}
          {step === 'phone' && (
            <View style={styles.footer}>
              <Text style={typography.bodySmall}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate(SCREEN_NAMES.Register)}>
                <Text style={[typography.link, { fontSize: FONT_SIZE.sm }]}>Register as Owner</Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>

      {/* Auth error modal (from saga) */}
      <AppModal
        visible={!!authError}
        type="error"
        title="Login Failed"
        message={authError ?? ''}
        actions={[{ label: 'OK', onPress: () => dispatch(clearError()), variant: 'primary' }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gradientStart },

  // ── Header ────────────────────────────────────────────────────
  header: {
    paddingTop: 20, paddingBottom: 50,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center', gap: SPACING.xs,
  },
  backRow:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, alignSelf: 'flex-start', marginBottom: SPACING.sm },
  backTxt:   { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext },
  logoWrap:  { width: 60, height: 60, borderRadius: RADIUS.full, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  logoIcon:  { fontSize: 30 },
  appName:   { fontSize: FONT_SIZE['3xl'], fontWeight: FONT_WEIGHT.extrabold as any, color: COLORS.textWhite },
  tagline:   { fontSize: FONT_SIZE.sm, color: COLORS.headerSubtext, textAlign: 'center' },
  otpSentBadge: { marginTop: SPACING.sm, backgroundColor: 'rgba(46,196,182,0.2)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6, borderWidth: 0.5, borderColor: 'rgba(46,196,182,0.4)' },
  otpSentTxt:   { fontSize: FONT_SIZE.xs, color: COLORS.textWhite },

  // ── Card ─────────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.cardBg, borderRadius: RADIUS['2xl'],
    margin: SPACING.base, marginTop: -SPACING.xl, padding: SPACING.xl,
    shadowColor: COLORS.shadowColor, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 6,
  },

  // ── Role selector ─────────────────────────────────────────────
  roleRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  roleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.xs,
    backgroundColor: COLORS.tabBg, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  roleBtnActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  roleIcon:      { fontSize: 18 },
  roleLabel:     { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.medium as any, color: COLORS.textMuted, flexShrink: 1 },
  roleLabelActive: { color: COLORS.primary },

  forgotBtn: { alignSelf: 'flex-end', marginBottom: SPACING.sm },

  // ── OTP boxes ─────────────────────────────────────────────────
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING.sm, marginBottom: SPACING.md },
  otpBox: {
    flex: 1, height: 56,
    borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.inputBg,
    fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.textPrimary, textAlign: 'center',
  },
  otpBoxFilled: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  otpBoxError:  { borderColor: COLORS.error, backgroundColor: COLORS.errorBg },

  otpErrorTxt: { fontSize: FONT_SIZE.xs, color: COLORS.error, textAlign: 'center', marginBottom: SPACING.sm },

  resendRow: { alignItems: 'center', marginBottom: SPACING.sm },
  timerTxt:  { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  resendTxt: { fontSize: FONT_SIZE.sm, color: COLORS.primary, fontWeight: FONT_WEIGHT.semibold as any, textDecorationLine: 'underline' },

  noteBox: {
    marginTop: SPACING.base, backgroundColor: COLORS.warningBg,
    borderRadius: RADIUS.md, padding: SPACING.md,
    borderWidth: 0.5, borderColor: COLORS.accentLight,
  },
  noteTxt: { fontSize: FONT_SIZE.xs, color: COLORS.warning, textAlign: 'center' },

  // ── Footer ───────────────────────────────────────────────────
  footer: { flexDirection: 'row', justifyContent: 'center', padding: SPACING.base },
});

export default LoginScreen;
