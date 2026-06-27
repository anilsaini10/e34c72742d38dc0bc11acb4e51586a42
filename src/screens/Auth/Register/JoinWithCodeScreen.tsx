import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, StatusBar,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppDispatch, useAppSelector, selectAuthLoading, selectAuthError } from '../../../redux/hooks';
import { joinWithCodeRequest, clearError } from '../../../redux/slices/authSlice';
import { COLORS, SPACING, RADIUS, typography, FONT_SIZE } from '../../../theme';
import VectorIcons from '../../../assets/VectorIcons';
import AppInput from '../../../components/common/AppInput';
import GradientButton from '../../../components/common/GradientButton';
import AppModal from '../../../components/common/AppModal';

const JoinWithCodeScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const loading  = useAppSelector(selectAuthLoading);
  const error    = useAppSelector(selectAuthError);

  const [phone,    setPhone]    = useState('');
  const [password, setPassword] = useState('');
  const [code,     setCode]     = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (phone.length < 10) e.phone    = 'Enter valid phone number';
    if (!code.trim())      e.code     = 'Enter join code';
    if (code.length < 6)   e.code     = 'Code must be 6 digits';
    if (password.length<6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleJoin = () => {
    if (!validate()) return;
    dispatch(joinWithCodeRequest({ phone, password, joinCode: code }));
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
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: SPACING.sm }}>
              <VectorIcons.AntDesignIcon name="arrowleft" size={20} color={COLORS.textWhite} />
            </TouchableOpacity>
            <Text style={[typography.h3, { color: COLORS.textWhite }]}>Join with Code</Text>
            <Text style={[typography.bodySmall, { color: COLORS.headerSubtext }]}>
              Enter the code your contractor gave you
            </Text>
          </LinearGradient>

          <View style={styles.card}>
            {/* Info box */}
            <View style={styles.infoBox}>
              <Text style={{ fontSize: 24 }}>🔑</Text>
              <Text style={[typography.bodySmall, { flex: 1 }]}>
                Ask your owner/contractor for the{' '}
                <Text style={{ color: COLORS.primary, fontWeight: '600' }}>6-digit join code</Text>.
                Enter it below to see your attendance & salary details.
              </Text>
            </View>

            <AppInput
              label="Your Phone Number" icon="📱" placeholder="10-digit phone"
              value={phone} onChangeText={setPhone} keyboardType="phone-pad"
              maxLength={10} error={errors.phone} required
            />
            <AppInput
              label="Join Code" icon="🔢" placeholder="6-digit code from owner"
              value={code} onChangeText={setCode} keyboardType="number-pad"
              maxLength={10} error={errors.code} required
            />
            <AppInput
              label="Set Password" icon="🔒" placeholder="Min 6 characters"
              value={password} onChangeText={setPassword}
              secureTextEntry={!showPass}
              rightIcon={showPass ? '🙈' : '👁️'}
              onRightIconPress={() => setShowPass(!showPass)}
              error={errors.password} required
            />

            <GradientButton label="Join & View Details" onPress={handleJoin} loading={loading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppModal
        visible={!!error}
        type="error"
        title="Failed to Join"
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
  card: {
    backgroundColor:   COLORS.cardBg,
    borderRadius:      RADIUS['2xl'],
    margin:            SPACING.base,
    marginTop:         -SPACING.xl,
    padding:           SPACING.xl,
  },
  infoBox: {
    flexDirection:    'row',
    alignItems:       'flex-start',
    gap:              SPACING.md,
    backgroundColor:  COLORS.infoBg,
    borderRadius:     RADIUS.lg,
    padding:          SPACING.base,
    marginBottom:     SPACING.lg,
    borderWidth:      0.5,
    borderColor:      COLORS.primarySoft,
  },
});

export default JoinWithCodeScreen;
