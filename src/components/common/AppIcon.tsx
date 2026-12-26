import React from 'react';
import { COLORS } from '../../theme';
import {
  User, Smartphone, IndianRupee, ClipboardList, Plus, Users,
  Calendar, CalendarDays, CalendarRange, HardHat, Wrench,
  Building2, UserCog, UserCheck, Construction, Settings2,
  Zap, Palette, Paintbrush, Cog, Lightbulb,
  CheckCircle, XCircle, CircleDot, Umbrella, Clock,
  Pencil, Search, Share2, Briefcase, Mail,
  Building, MapPin, Smartphone as SmartphoneShare, Save,
  Info, Camera, Lock, Trash2, FileText, File,
  Banknote, AlertTriangle, HelpCircle, Ban, Star,
  Flame, CircleOff, Square, Check, Hand, Hammer,
  Phone, CircleCheck, Circle, BookOpen, type LucideProps,
} from 'lucide-react-native';

export type IconName =
  | 'user' | 'smartphone' | 'indian-rupee' | 'clipboard-list' | 'plus' | 'users'
  | 'calendar' | 'calendar-days' | 'calendar-range' | 'hard-hat' | 'wrench'
  | 'building-2' | 'user-cog' | 'user-check' | 'construction' | 'settings'
  | 'zap' | 'palette' | 'paintbrush' | 'cog' | 'lightbulb'
  | 'check-circle' | 'x-circle' | 'circle-dot' | 'umbrella' | 'clock'
  | 'pencil' | 'search' | 'share' | 'briefcase' | 'mail'
  | 'building' | 'map-pin' | 'save' | 'info' | 'camera'
  | 'lock' | 'trash' | 'file-text' | 'file' | 'banknote'
  | 'alert-triangle' | 'help-circle' | 'ban' | 'star' | 'flame'
  | 'circle-off' | 'square' | 'check' | 'hand' | 'hammer'
  | 'phone' | 'circle-check' | 'circle' | 'book-open';

const ICON_MAP: Record<IconName, React.ComponentType<LucideProps>> = {
  'user':           User,
  'smartphone':     Smartphone,
  'indian-rupee':   IndianRupee,
  'clipboard-list': ClipboardList,
  'plus':           Plus,
  'users':          Users,
  'calendar':       Calendar,
  'calendar-days':  CalendarDays,
  'calendar-range': CalendarRange,
  'hard-hat':       HardHat,
  'wrench':         Wrench,
  'building-2':     Building2,
  'user-cog':       UserCog,
  'user-check':     UserCheck,
  'construction':   Construction,
  'settings':       Settings2,
  'zap':            Zap,
  'palette':        Palette,
  'paintbrush':     Paintbrush,
  'cog':            Cog,
  'lightbulb':      Lightbulb,
  'check-circle':   CheckCircle,
  'x-circle':       XCircle,
  'circle-dot':     CircleDot,
  'umbrella':       Umbrella,
  'clock':          Clock,
  'pencil':         Pencil,
  'search':         Search,
  'share':          Share2,
  'briefcase':      Briefcase,
  'mail':           Mail,
  'building':       Building,
  'map-pin':        MapPin,
  'save':           Save,
  'info':           Info,
  'camera':         Camera,
  'lock':           Lock,
  'trash':          Trash2,
  'file-text':      FileText,
  'file':           File,
  'banknote':       Banknote,
  'alert-triangle': AlertTriangle,
  'help-circle':    HelpCircle,
  'ban':            Ban,
  'star':           Star,
  'flame':          Flame,
  'circle-off':     CircleOff,
  'square':         Square,
  'check':          Check,
  'hand':           Hand,
  'hammer':         Hammer,
  'phone':          Phone,
  'circle-check':   CircleCheck,
  'circle':         Circle,
  'book-open':      BookOpen,
};

interface AppIconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const AppIcon = ({ name, size = 20, color = COLORS.textPrimary, strokeWidth = 1.8 }: AppIconProps) => {
  const IconComponent = ICON_MAP[name];
  if (!IconComponent) return null;
  return <IconComponent size={size} color={color} strokeWidth={strokeWidth} />;
};

export const ROLE_ICON_OPTIONS: IconName[] = [
  'hard-hat', 'hammer', 'clipboard-list', 'building-2', 'wrench',
  'zap', 'palette', 'construction', 'cog', 'paintbrush', 'settings', 'user-cog',
];

export default AppIcon;
