/**
 * Icons.tsx
 *
 * Usage:
 *   import Icons from './Icons';
 *
 *   <Icons.Material name="home" size={24} color="black" />
 *   <Icons.Ion     name="cart"  size={24} color="black" />
 *   <Icons.FA6     name="star"  size={24} color="black" />
 *   <Icons.FA5     name="heart" size={24} color="black" />
 *   <Icons.Feather name="search" size={24} color="black" />
 *   <Icons.Ant     name="setting" size={24} color="black" />
 */

import React from 'react';
import type { TextStyle } from 'react-native';

import MaterialIcon   from 'react-native-vector-icons/MaterialIcons';
import IonIcon        from 'react-native-vector-icons/Ionicons';
import FA6Icon        from 'react-native-vector-icons/FontAwesome6';
import FA5Icon        from 'react-native-vector-icons/FontAwesome5';
import FAIcon         from 'react-native-vector-icons/FontAwesome';
import FeatherIcon    from 'react-native-vector-icons/Feather';
import AntDesignI      from 'react-native-vector-icons/AntDesign';
import { COLORS } from '../theme';

// ─── Shared Props ─────────────────────────────────────────────────────────────

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: TextStyle;
}

interface FA6IconProps extends IconProps {
  /** FontAwesome 6 icon style variant */
  iconStyle?: 'solid' | 'regular' | 'light' | 'thin' | 'duotone' | 'brands';
}

// ─── Icon Components ──────────────────────────────────────────────────────────

const Material: React.FC<IconProps> = ({ name, size = 24, color = COLORS.black, style }) => (
  <MaterialIcon name={name} size={size} color={color} style={style} />
);

const Ion: React.FC<IconProps> = ({ name, size = 24, color = COLORS.black, style }) => (
  <IonIcon name={name} size={size} color={color} style={style} />
);

const FA6: React.FC<FA6IconProps> = ({ name, size = 24, color = COLORS.black, style, iconStyle = 'solid' }) => (
  <FA6Icon name={name} size={size} color={color} style={style} iconStyle={iconStyle} />
);

const FA5: React.FC<IconProps> = ({ name, size = 24, color = COLORS.black, style }) => (
  <FA5Icon name={name} size={size} color={color} style={style} />
);

const Feather: React.FC<IconProps> = ({ name, size = 24, color = COLORS.black, style }) => (
  <FeatherIcon name={name} size={size} color={color} style={style} />
);

const AntDesignIcon: React.FC<IconProps> = ({ name, size = 24, color = COLORS.black, style }) => (
  <AntDesignI name={name} size={size} color={color} style={style} />
);

const FA: React.FC<IconProps> = ({ name, size = 24, color = COLORS.black, style }) => (
  <FAIcon name={name} size={size} color={color} style={style} />
);

// ─── Export ───────────────────────────────────────────────────────────────────

const VectorIcons = { Material, Ion, FA6, FA5, FA, Feather, AntDesignIcon };

export default VectorIcons;
