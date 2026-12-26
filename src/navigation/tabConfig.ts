import { SCREEN_NAMES } from '../types';

export interface TabConfig {
  key:        string;
  screenName: string;
  labelKey:   string;
  icon:       string;
  badge?:     number;
}

export const OWNER_TABS: TabConfig[] = [
  { key: 'dashboard',  screenName: SCREEN_NAMES.OwnerDashboard, labelKey: 'tabs.dashboard',  icon: 'home'       },
  { key: 'attendance', screenName: SCREEN_NAMES.MarkAttendance, labelKey: 'tabs.attendance', icon: 'clipboard'  },
  { key: 'salary',     screenName: SCREEN_NAMES.SalaryReport,   labelKey: 'tabs.salary',     icon: 'credit-card'},
  { key: 'teams',      screenName: SCREEN_NAMES.Teams,          labelKey: 'tabs.teams',      icon: 'users'      },
  { key: 'profile',    screenName: SCREEN_NAMES.OwnerProfile,   labelKey: 'tabs.profile',    icon: 'user'       },
];
