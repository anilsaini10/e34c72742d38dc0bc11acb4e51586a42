import { SCREEN_NAMES } from '../types';

export interface TabConfig {
  key:        string;
  screenName: string;
  labelKey:   string;
  icon:       string;
  badge?:     number;
}

export const OWNER_TABS: TabConfig[] = [
  { key: 'dashboard',  screenName: SCREEN_NAMES.OwnerDashboard, labelKey: 'tabs.dashboard',  icon: '🏠' },
  { key: 'attendance', screenName: SCREEN_NAMES.MarkAttendance, labelKey: 'tabs.attendance', icon: '📋' },
  { key: 'salary',     screenName: SCREEN_NAMES.SalaryReport,   labelKey: 'tabs.salary',     icon: '💰' },
  // { key: 'sites',      screenName: SCREEN_NAMES.Sites,          labelKey: 'tabs.sites',      icon: '🏗️' },
  { key: 'teams',      screenName: SCREEN_NAMES.Teams,          labelKey: 'tabs.teams',      icon: '👥' },
  { key: 'profile',    screenName: SCREEN_NAMES.OwnerProfile,   labelKey: 'tabs.profile',    icon: '👤' },
];

export const STAFF_TABS: TabConfig[] = [
  { key: 'dashboard',  screenName: SCREEN_NAMES.StaffDashboard, labelKey: 'tabs.dashboard',  icon: '🏠' },
  { key: 'attendance', screenName: SCREEN_NAMES.MyAttendance,   labelKey: 'tabs.attendance', icon: '📋' },
  { key: 'salary',     screenName: SCREEN_NAMES.MySalary,       labelKey: 'tabs.salary',     icon: '💰' },
  { key: 'profile',    screenName: SCREEN_NAMES.StaffProfile,   labelKey: 'tabs.profile',    icon: '👤' },
];
