import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useAppDispatch } from '../../redux/hooks';
import { setupOwnerRequest } from '../../redux/slices/authSlice';
import { COLORS, SPACING, RADIUS, typography } from '../../theme';
import AppInput from '../../components/common/AppInput';
import GradientButton from '../../components/common/GradientButton';
import AppIcon from '../../components/common/AppIcon';

const SetupScreen = () => {
  const dispatch = useAppDispatch();

  const [name,        setName]        = useState('');
  const [phone,       setPhone]       = useState('');
  const [companyName, setCompanyName] = useState('');
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [loading,     setLoading]     = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSetup = () => {
    if (!validate()) return;
    setLoading(true);
    dispatch(setupOwnerRequest({ name: name.trim(), phone: phone.trim(), companyName: companyName.trim() }));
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
            <AppIcon name="book-open" size={48} color={COLORS.textWhite} />
            <Text style={[typography.h2, { color: COLORS.textWhite }]}>FieldBook</Text>
            <Text style={[typography.bodySmall, { color: COLORS.headerSubtext }]}>
              Set up your account to start managing your team
            </Text>
          </LinearGradient>

          <View style={styles.card}>
            <Text style={[typography.h4, { marginBottom: SPACING.md }]}>Your Details</Text>

            <AppInput
              label="Your Name" icon="user" placeholder="Enter your name"
              value={name} onChangeText={setName} error={errors.name} required
            />
            <AppInput
              label="Phone Number (Optional)" icon="phone" placeholder="10-digit phone"
              value={phone} onChangeText={setPhone} keyboardType="phone-pad"
              maxLength={10}
            />
            <AppInput
              label="Company / Firm Name (Optional)" icon="building" placeholder="e.g. Anil Construction"
              value={companyName} onChangeText={setCompanyName}
            />

            <GradientButton
              label="Get Started"
              onPress={handleSetup}
              loading={loading}
              icon="zap"
            />
            <View style={styles.infoBox}>
              <AppIcon name="lightbulb" size={20} color={COLORS.warning} />
              <Text style={[typography.bodySmall, { flex: 1 }]}>
                All data is stored locally on your device. No login required!
                You can start adding team members right away.
              </Text>
            </View>

            {/* <View style={styles.dataInfoBox}>
              <Text style={[typography.label, { marginBottom: SPACING.xs }]}>What gets saved locally?</Text>
              <Text style={[typography.bodySmall, { color: COLORS.textSecondary, lineHeight: 20 }]}>
                Your name, phone number and company/firm name are saved securely in the local database on this device. No data is sent to any server or cloud.{'\n\n'}
                Once you get started, you can add team members, mark daily attendance, track salary and manage advance payments — all stored offline on your phone.{'\n\n'}
                Your data stays private and accessible even without internet. In a future update, you will have the option to sync with the cloud for backup and multi-device access.
              </Text>
            </View> */}

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.gradientStart },
  header: {
    paddingTop:        60,
    paddingBottom:     40,
    paddingHorizontal: SPACING.xl,
    gap:               SPACING.xs,
    alignItems:        'center',
  },
  appIcon: { fontSize: 48, marginBottom: SPACING.sm },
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
    marginTop:         SPACING.md,
  },
  dataInfoBox: {
    backgroundColor:  COLORS.screenBg,
    borderRadius:     RADIUS.lg,
    padding:          SPACING.base,
    marginTop:        SPACING.md,
    borderWidth:      0.5,
    borderColor:      COLORS.cardBorder,
  },
});

export default SetupScreen;
