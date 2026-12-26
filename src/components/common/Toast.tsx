import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../theme';
import AppIcon, { type IconName } from './AppIcon';

type ToastType = 'success' | 'error' | 'info';

interface ToastConfig {
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

const ICONS: Record<ToastType, IconName> = {
  success: 'check-circle',
  error: 'x-circle',
  info: 'info',
};

const BG_COLORS: Record<ToastType, string> = {
  success: '#E6F7F0',
  error: '#FFF5F5',
  info: '#EBF4FF',
};

const BORDER_COLORS: Record<ToastType, string> = {
  success: '#087F5B',
  error: '#E53E3E',
  info: '#2B6CB0',
};

const TEXT_COLORS: Record<ToastType, string> = {
  success: '#065F46',
  error: '#C53030',
  info: '#1A4A7A',
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState<ToastConfig | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success', duration = 2500) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ message, type, duration });
  }, []);

  useEffect(() => {
    if (!toast) return;

    translateY.setValue(-100);
    opacity.setValue(0);

    Animated.parallel([
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }),
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    timerRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: -100, duration: 250, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start(() => setToast(null));
    }, toast.duration ?? 2500);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [toast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: BG_COLORS[toast.type],
              borderColor: BORDER_COLORS[toast.type],
              transform: [{ translateY }],
              opacity,
            },
          ]}
          pointerEvents="none"
        >
          <AppIcon name={ICONS[toast.type]} size={18} color={TEXT_COLORS[toast.type]} />
          <Text style={[styles.message, { color: TEXT_COLORS[toast.type] }]} numberOfLines={2}>
            {toast.message}
          </Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 55,
    left: SPACING.base,
    right: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    elevation: 10,
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    zIndex: 9999,
  },
  icon: { fontSize: 18 },
  message: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold as any,
  },
});
