import React from 'react';
import {
  TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS } from '../../theme';

export type ButtonVariant = 'primary' | 'success' | 'danger' | 'warning' | 'ghost';
export type ButtonSize    = 'sm' | 'md' | 'lg';

export interface GradientButtonProps {
  label:           string;
  onPress:         () => void;
  variant?:        ButtonVariant;
  size?:           ButtonSize;
  loading?:        boolean;
  disabled?:       boolean;
  fullWidth?:      boolean;
  icon?:           string;
  style?:          ViewStyle;
  textStyle?:      TextStyle;
  gradientColors?: string[];
}

const GRADIENT_MAP: Record<ButtonVariant, string[]> = {
  primary: [COLORS.gradientStart, COLORS.gradientMid],
  success: [COLORS.success,       '#1A9E94'         ],
  danger:  [COLORS.error,         '#C1121F'         ],
  warning: [COLORS.warning,       '#D4850F'         ],
  ghost:   [COLORS.cardBg,        COLORS.cardBg     ],
};

const SIZE_MAP = {
  sm: { height: 38, fontSize: FONT_SIZE.sm,   radius: RADIUS.md  },
  md: { height: 48, fontSize: FONT_SIZE.base, radius: RADIUS.lg  },
  lg: { height: 56, fontSize: FONT_SIZE.lg,   radius: RADIUS.lg  },
};

const GradientButton = ({
  label, onPress,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  fullWidth = true,
  icon, style, textStyle, gradientColors,
}: GradientButtonProps) => {
  const colors = gradientColors ?? GRADIENT_MAP[variant];
  const sz     = SIZE_MAP[size];
  const isOff  = disabled || loading;
  const isGhost = variant === 'ghost';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isOff}
      activeOpacity={0.85}
      style={[
        { borderRadius: sz.radius, overflow: 'hidden' },
        fullWidth && { width: '100%' },
        isOff && { opacity: 0.6 },
        style,
      ]}
    >
      <LinearGradient
        colors={isOff ? [COLORS.buttonDisabled, COLORS.buttonDisabled] : colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.gradient,
          { height: sz.height, borderRadius: sz.radius },
          isGhost && styles.ghostBorder,
        ]}
      >
        {loading
          ? <ActivityIndicator color={isGhost ? COLORS.primary : COLORS.textWhite} size="small" />
          : <>
              {icon && <Text style={styles.icon}>{icon}</Text>}
              <Text
                style={[
                  styles.label,
                  { fontSize: sz.fontSize },
                  isGhost && { color: COLORS.primary },
                  textStyle,
                ]}
              >
                {label}
              </Text>
            </>
        }
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    paddingHorizontal: 20,
  },
  ghostBorder: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  icon:  { fontSize: 18 },
  label: {
    color:         COLORS.textWhite,
    fontWeight:    FONT_WEIGHT.bold as any,
    letterSpacing: 0.3,
  },
});

export default GradientButton;
