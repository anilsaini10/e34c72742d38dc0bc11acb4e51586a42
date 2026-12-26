import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { COLORS, FONT_WEIGHT, RADIUS } from '../theme';
import { TabConfig } from './tabConfig';

interface Props { tabs: TabConfig[]; activeRoute: string; }

const BottomTabBar = ({ tabs, activeRoute }: Props) => {
  const navigation = useNavigation();
  const { t }      = useTranslation();

  return (
    <View style={styles.outer}>
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.bar}
      >
        {/* Glass overlay */}
        <View style={styles.glassOverlay} />

        {tabs.map((tab, idx) => {
          const isActive = activeRoute === tab.screenName;
          const isLast   = idx === tabs.length - 1;

          return (
            <React.Fragment key={tab.key}>
              <TouchableOpacity
                style={styles.tab}
                onPress={() => navigation.navigate(tab.screenName as never)}
                activeOpacity={0.7}
              >
                <View style={isActive ? styles.activeBox : undefined}>
                  <FeatherIcon
                    name={tab.icon}
                    size={isActive ? 20 : 20}
                    color={isActive ? COLORS.primary : 'rgba(255,255,255,0.75)'}
                  />
                </View>
                <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
                  {t(tab.labelKey)}
                </Text>

                {!!tab.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeTxt}>
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              {!isLast && <View style={styles.divider} />}
            </React.Fragment>
          );
        })}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    margin:     12,
    marginTop:  0,
    marginBottom: Platform.OS === 'ios' ? 16 : 10,
  },

  bar: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingVertical:   8,
    paddingBottom:     Platform.OS === 'ios' ? 14 : 8,
    paddingHorizontal: 6,
    borderRadius:      20,
    overflow:          'hidden',
    position:          'relative',
    elevation:         12,
    shadowColor:       '#000',
    shadowOffset:      { width: 0, height: 4 },
    shadowOpacity:     0.15,
    shadowRadius:      12,
  },

  glassOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  tab: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    paddingVertical: 6,
    position:       'relative',
  },

  activeBox: {
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius:    12,
    width:           40,
    height:          40,
    shadowColor:     COLORS.shadowDark,
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.1,
    shadowRadius:    6,
    elevation:       4,
  },

  label: {
    fontSize:    10,
    color:       'rgba(255,255,255,0.8)',
    fontWeight:  FONT_WEIGHT.medium as any,
    marginTop:   4,
  },
  labelActive: {
    fontSize:    10,
    color:       COLORS.white,
    fontWeight:  FONT_WEIGHT.bold as any,
  },

  divider: {
    width:           1,
    height:          24,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  badge: {
    position:          'absolute',
    top:               2,
    right:             8,
    backgroundColor:   COLORS.error,
    borderRadius:      RADIUS.full,
    minWidth:          16,
    height:            16,
    alignItems:        'center',
    justifyContent:    'center',
    paddingHorizontal: 3,
    borderWidth:       1.5,
    borderColor:       COLORS.white,
  },
  badgeTxt: {
    color:      COLORS.textWhite,
    fontSize:   8,
    fontWeight: FONT_WEIGHT.bold as any,
  },
});

export default BottomTabBar;
