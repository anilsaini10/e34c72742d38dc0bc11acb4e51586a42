import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, TextInputProps, ViewStyle,
} from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../theme';
import AppIcon, { type IconName } from './AppIcon';

interface AppInputProps extends TextInputProps {
  label?:      string;
  icon?:       IconName;
  error?:      string;
  rightIcon?:  IconName;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  required?:   boolean;
}

const AppInput = ({
  label, icon, error, rightIcon, onRightIconPress,
  containerStyle, required, ...props
}: AppInputProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={styles.label}>
          {label}{required && <Text style={styles.required}> *</Text>}
        </Text>
      )}
      <View style={[
        styles.inputWrap,
        focused && styles.inputWrapFocused,
        !!error && styles.inputWrapError,
      ]}>
        {icon && <AppIcon name={icon} size={16} color={COLORS.textMuted} />}
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORS.inputPlaceholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress}>
            <AppIcon name={rightIcon} size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: SPACING.base },
  label: {
    fontSize:     FONT_SIZE.sm,
    fontWeight:   FONT_WEIGHT.medium as any,
    color:        COLORS.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  required: { color: COLORS.error },
  inputWrap: {
    flexDirection:     'row',
    alignItems:        'center',
    backgroundColor:   COLORS.inputBg,
    borderRadius:      RADIUS.md,
    borderWidth:       1,
    borderColor:       COLORS.inputBorder,
    paddingHorizontal: SPACING.base,
    height:            48,
    gap:               SPACING.sm,
  },
  inputWrapFocused: {
    borderColor:     COLORS.inputBorderFocus,
    borderWidth:     1.5,
    backgroundColor: COLORS.white,
  },
  inputWrapError: {
    borderColor: COLORS.error,
    borderWidth: 1.5,
  },
  icon:      { opacity: 0.7 },
  input: {
    flex:           1,
    fontSize:       FONT_SIZE.md,
    color:          COLORS.textPrimary,
    paddingVertical: 0,
    fontWeight:     FONT_WEIGHT.regular as any,
  },
  rightIcon: { fontSize: 16, paddingLeft: SPACING.xs },
  error: {
    fontSize:  FONT_SIZE.xs,
    color:     COLORS.error,
    marginTop: 4,
  },
});

export default AppInput;
