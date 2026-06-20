import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS } from '../theme';
import { TabConfig } from './tabConfig';

interface Props { tabs: TabConfig[]; activeRoute: string; }

const BottomTabBar = ({ tabs, activeRoute }: Props) => {
  const navigation = useNavigation();
  const { t }      = useTranslation();

  return (
    <View style={styles.container}>
      {tabs.map(tab => {
        const isActive = activeRoute === tab.screenName;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tabItem}
            onPress={() => navigation.navigate(tab.screenName as never)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Text style={styles.icon}>{tab.icon}</Text>
              {!!tab.badge && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {t(tab.labelKey)}
            </Text>
            {isActive && <View style={styles.activeDot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection:     'row',
    backgroundColor:   COLORS.cardBg,
    borderTopWidth:    0.5,
    borderTopColor:    COLORS.cardBorder,
    paddingTop:        10,
    paddingBottom:     Platform.OS === 'ios' ? 24 : 12,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            3,
    position:       'relative',
  },
  iconWrap: {
    width:          40,
    height:         40,
    borderRadius:   RADIUS.full,
    alignItems:     'center',
    justifyContent: 'center',
    position:       'relative',
  },
  iconWrapActive: {
    backgroundColor: COLORS.tabIconActiveBg,
  },
  icon: { fontSize: 20 },
  label: {
    fontSize:   FONT_SIZE.xs,
    color:      COLORS.tabInactiveText,
    fontWeight: FONT_WEIGHT.regular as any,
  },
  labelActive: {
    color:      COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold as any,
  },
  activeDot: {
    position:        'absolute',
    bottom:          -6,
    width:           4,
    height:          4,
    borderRadius:    RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  badge: {
    position:          'absolute',
    top:               0,
    right:             0,
    backgroundColor:   COLORS.error,
    borderRadius:      RADIUS.full,
    minWidth:          16,
    height:            16,
    alignItems:        'center',
    justifyContent:    'center',
    paddingHorizontal: 3,
    borderWidth:       1.5,
    borderColor:       COLORS.cardBg,
  },
  badgeText: {
    color:      COLORS.textWhite,
    fontSize:   8,
    fontWeight: FONT_WEIGHT.bold as any,
  },
});

export default BottomTabBar;
