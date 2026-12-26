import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, TouchableWithoutFeedback,
} from 'react-native';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '../../theme';
import AppIcon, { type IconName } from './AppIcon';

type ModalType = 'success' | 'error' | 'warning' | 'info' | 'confirm';

interface ModalAction {
  label:     string;
  onPress:   () => void;
  variant?:  'primary' | 'ghost' | 'danger';
}

interface AppModalProps {
  visible:     boolean;
  type?:       ModalType;
  title:       string;
  message?:    string;
  actions?:    ModalAction[];
  onClose?:    () => void;
  closeOnBg?:  boolean;
}

const TYPE_CONFIG: Record<ModalType, { icon: IconName; color: string; bg: string }> = {
  success: { icon: 'check-circle',   color: COLORS.success,  bg: COLORS.successBg  },
  error:   { icon: 'x-circle',       color: COLORS.error,    bg: COLORS.errorBg    },
  warning: { icon: 'alert-triangle', color: COLORS.warning,  bg: COLORS.warningBg  },
  info:    { icon: 'info',           color: COLORS.primary,  bg: COLORS.infoBg     },
  confirm: { icon: 'help-circle',    color: COLORS.primary,  bg: COLORS.primarySoft },
};

const AppModal = ({
  visible,
  type = 'info',
  title,
  message,
  actions,
  onClose,
  closeOnBg = true,
}: AppModalProps) => {
  const cfg = TYPE_CONFIG[type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={closeOnBg ? onClose : undefined}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.card}>
              <View style={[styles.iconCircle, { backgroundColor: cfg.bg }]}>
                <AppIcon name={cfg.icon} size={30} color={cfg.color} />
              </View>
              <Text style={[styles.title, { color: cfg.color }]}>{title}</Text>
              {!!message && <Text style={styles.message}>{message}</Text>}
              <View style={styles.actions}>
                {actions?.map((action, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.btn,
                      action.variant === 'primary' && { backgroundColor: COLORS.primary },
                      action.variant === 'danger'  && { backgroundColor: COLORS.error   },
                      action.variant === 'ghost'   && styles.btnGhost,
                      !action.variant              && { backgroundColor: COLORS.primary },
                    ]}
                    onPress={action.onPress}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.btnText,
                        action.variant === 'ghost' && { color: COLORS.textSecondary },
                      ]}
                    >
                      {action.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex:            1,
    backgroundColor: COLORS.overlayBg,
    alignItems:      'center',
    justifyContent:  'center',
    padding:         SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius:    RADIUS.xl,
    padding:         SPACING.xl,
    width:           '100%',
    alignItems:      'center',
    gap:             SPACING.sm,
  },
  iconCircle: {
    width:          64,
    height:         64,
    borderRadius:   RADIUS.full,
    alignItems:     'center',
    justifyContent: 'center',
    marginBottom:   SPACING.xs,
  },
  icon:    { fontSize: 30 },
  title: {
    fontSize:   FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold as any,
    textAlign:  'center',
    color:      COLORS.textPrimary,
  },
  message: {
    fontSize:   FONT_SIZE.md,
    color:      COLORS.textMuted,
    textAlign:  'center',
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap:           SPACING.sm,
    marginTop:     SPACING.md,
    width:         '100%',
  },
  btn: {
    flex:           1,
    height:         46,
    borderRadius:   RADIUS.lg,
    alignItems:     'center',
    justifyContent: 'center',
  },
  btnGhost: {
    backgroundColor: COLORS.cardBg,
    borderWidth:     1,
    borderColor:     COLORS.cardBorder,
  },
  btnText: {
    fontSize:   FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold as any,
    color:      COLORS.textWhite,
  },
});

export default AppModal;
