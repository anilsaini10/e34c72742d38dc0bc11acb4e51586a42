import { StyleSheet, Platform } from 'react-native';
import { COLORS } from './colors';

// ── Font Sizes ────────────────────────────────────────────────
export const FONT_SIZE = {
  xs:    11,
  sm:    13,
  md:    14,
  base:  15,
  lg:    16,
  xl:    18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 28,
  '5xl': 32,
} as const;

// ── Font Weights ──────────────────────────────────────────────
export const FONT_WEIGHT = {
  regular:   '400',
  medium:    '500',
  semibold:  '600',
  bold:      '700',
  extrabold: '800',
} as const;

// ── Line Heights ──────────────────────────────────────────────
export const LINE_HEIGHT = {
  tight:   1.2,
  normal:  1.5,
  relaxed: 1.75,
} as const;

// ── Font Family ───────────────────────────────────────────────
export const FONT_FAMILY = {
  regular:  Platform.OS === 'ios' ? 'System' : 'Roboto',
  medium:   Platform.OS === 'ios' ? 'System' : 'Roboto-Medium',
  bold:     Platform.OS === 'ios' ? 'System' : 'Roboto-Bold',
} as const;

// ── 8px Spacing System ───────────────────────────────────────
export const SPACING = {
  xs:    4,
  sm:    8,
  md:    12,
  base:  16,
  lg:    20,
  xl:    24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
} as const;

// ── Border Radius ─────────────────────────────────────────────
export const RADIUS = {
  xs:    4,
  sm:    8,
  md:    12,
  lg:    14,
  xl:    16,
  '2xl': 20,
  '3xl': 24,
  full:  999,
} as const;

// ── Typography Styles ─────────────────────────────────────────
export const typography = StyleSheet.create({
  h1: {
    fontSize:      FONT_SIZE['5xl'],
    fontWeight:    FONT_WEIGHT.bold,
    color:         COLORS.textPrimary,
    lineHeight:    FONT_SIZE['5xl'] * LINE_HEIGHT.tight,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize:      FONT_SIZE['4xl'],
    fontWeight:    FONT_WEIGHT.bold,
    color:         COLORS.textPrimary,
    lineHeight:    FONT_SIZE['4xl'] * LINE_HEIGHT.tight,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize:      FONT_SIZE['3xl'],
    fontWeight:    FONT_WEIGHT.semibold,
    color:         COLORS.textPrimary,
    lineHeight:    FONT_SIZE['3xl'] * LINE_HEIGHT.normal,
  },
  h4: {
    fontSize:      FONT_SIZE.xl,
    fontWeight:    FONT_WEIGHT.semibold,
    color:         COLORS.textPrimary,
    lineHeight:    FONT_SIZE.xl * LINE_HEIGHT.normal,
  },
  h5: {
    fontSize:      FONT_SIZE.base,
    fontWeight:    FONT_WEIGHT.semibold,
    color:         COLORS.textPrimary,
    lineHeight:    FONT_SIZE.base * LINE_HEIGHT.normal,
  },
  h6: {
    fontSize:      FONT_SIZE.sm,
    fontWeight:    FONT_WEIGHT.semibold,
    color:         COLORS.textSecondary,
    lineHeight:    FONT_SIZE.sm * LINE_HEIGHT.normal,
    letterSpacing: 0.1,
  },
  bodyLarge: {
    fontSize:      FONT_SIZE.lg,
    fontWeight:    FONT_WEIGHT.regular,
    color:         COLORS.textSecondary,
    lineHeight:    FONT_SIZE.lg * LINE_HEIGHT.relaxed,
  },
  body: {
    fontSize:      FONT_SIZE.md,
    fontWeight:    FONT_WEIGHT.regular,
    color:         COLORS.textSecondary,
    lineHeight:    FONT_SIZE.md * LINE_HEIGHT.relaxed,
  },
  bodySmall: {
    fontSize:      FONT_SIZE.sm,
    fontWeight:    FONT_WEIGHT.regular,
    color:         COLORS.textMuted,
    lineHeight:    FONT_SIZE.sm * LINE_HEIGHT.normal,
  },
  caption: {
    fontSize:      FONT_SIZE.xs,
    fontWeight:    FONT_WEIGHT.regular,
    color:         COLORS.textMuted,
    lineHeight:    FONT_SIZE.xs * LINE_HEIGHT.normal,
    letterSpacing: 0.2,
  },
  label: {
    fontSize:      FONT_SIZE.sm,
    fontWeight:    FONT_WEIGHT.medium,
    color:         COLORS.textSecondary,
    letterSpacing: 0.2,
  },
  link: {
    fontSize:      FONT_SIZE.md,
    fontWeight:    FONT_WEIGHT.medium,
    color:         COLORS.textLink,
  },
  error: {
    fontSize:      FONT_SIZE.sm,
    fontWeight:    FONT_WEIGHT.regular,
    color:         COLORS.error,
  },
  success: {
    fontSize:      FONT_SIZE.sm,
    fontWeight:    FONT_WEIGHT.regular,
    color:         COLORS.success,
  },
});
