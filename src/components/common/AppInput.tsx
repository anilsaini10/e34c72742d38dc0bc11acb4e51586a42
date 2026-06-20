import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, TextInputProps, ViewStyle,
} from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../theme';

interface AppInputProps extends TextInputProps {
  label?:      string;
  icon?:       string;
  error?:      string;
  rightIcon?:  string;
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
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORS.inputPlaceholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress}>
            <Text style={styles.rightIcon}>{rightIcon}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: SPACING.md },
  label: {
    fontSize:     FONT_SIZE.sm,
    fontWeight:   FONT_WEIGHT.medium as any,
    color:        COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  required: { color: COLORS.error },
  inputWrap: {
    flexDirection:    'row',
    alignItems:       'center',
    backgroundColor:  COLORS.inputBg,
    borderRadius:     RADIUS.md,
    borderWidth:      0.5,
    borderColor:      COLORS.inputBorder,
    paddingHorizontal: SPACING.md,
    height:           50,
    gap:              SPACING.sm,
  },
  inputWrapFocused: {
    borderColor: COLORS.inputBorderFocus,
    borderWidth: 1,
  },
  inputWrapError: {
    borderColor: COLORS.error,
    borderWidth: 1,
  },
  icon:      { fontSize: 16 },
  input: {
    flex:      1,
    fontSize:  FONT_SIZE.md,
    color:     COLORS.textPrimary,
    paddingVertical: 0,
  },
  rightIcon: { fontSize: 16, paddingLeft: SPACING.xs },
  error: {
    fontSize:  FONT_SIZE.xs,
    color:     COLORS.error,
    marginTop: SPACING.xs,
  },
});

export default AppInput;
