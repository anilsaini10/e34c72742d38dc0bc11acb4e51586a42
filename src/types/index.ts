// ── User Roles ────────────────────────────────────────────────
export type UserRole = 'owner' | 'staff';
export type StaffType = string;
export type PaymentType = 'daily' | 'weekly' | 'monthly';

// ── Member Types (customizable) ──────────────────────────────
export interface MemberType {
  id:        string;
  name:      string;
  label:     string;
  icon:      string;
  createdAt: string;
}

// ── User ──────────────────────────────────────────────────────
export interface User {
  id:            string;
  name:          string;
  email?:        string;
  phone:         string;
  role:          UserRole;
  profileImage?: string;
  createdAt:     string;
  updatedAt:     string;
}

export interface Owner extends User {
  role:         'owner';
  companyName?: string;
  address?:     string;
}

export interface StaffMember extends User {
  role:          'staff';
  staffType:     StaffType;
  ownerId:       string;
  siteId?:       string;
  dailyWage:     number;
  paymentType:   PaymentType;
  weeklyOffDay:  number;
  isActive:      boolean;
}

// ── Auth ──────────────────────────────────────────────────────
export interface AuthState {
  isLoggedIn:   boolean;
  user:         Owner | StaffMember | null;
  role:         UserRole | null;
  loading:      boolean;
  error:        string | null;
}

export interface SetupOwnerPayload {
  name:        string;
  phone?:      string;
  companyName?: string;
}

// ── Site ──────────────────────────────────────────────────────
export interface Site {
  id:          string;
  ownerId:     string;
  name:        string;
  address:     string;
  description?: string;
  isActive:    boolean;
  createdAt:   string;
}

// ── Attendance ────────────────────────────────────────────────
export type AttendanceStatus = 'present' | 'absent' | 'half_day' | 'holiday' | 'overtime';

export interface AttendanceRecord {
  id:          string;
  staffId:     string;
  ownerId:     string;
  siteId?:     string;
  date:        string;
  status:      AttendanceStatus;
  markedBy:    string;
  notes?:      string;
  createdAt:   string;
}

// ── Advance / Interim Payments ────────────────────────────────
export interface Advance {
  id:        string;
  ownerId:   string;
  staffId:   string;
  amount:    number;
  date:      string;
  weekStart: string;
  note?:     string;
  createdAt: string;
}

// ── Salary ────────────────────────────────────────────────────
export interface SalarySummary {
  staffId:        string;
  staffName:      string;
  staffType:      StaffType;
  weekStart:      string;
  weekEnd:        string;
  presentDays:    number;
  absentDays:     number;
  halfDays:       number;
  extraDays:      number;
  dailyWage:      number;
  totalAmount:    number;
  deductions:     number;
  netAmount:      number;
  isPaid:         boolean;
  paidAt?:        string;
}

// ── API Response ──────────────────────────────────────────────
export interface ApiResponse<T = null> {
  success: boolean;
  message: string;
  data?:   T;
  errors?: string[];
}

// ── Navigation ────────────────────────────────────────────────
export const SCREEN_NAMES = {
  // Setup (first time)
  Setup:           'Setup',

  // Owner
  OwnerDashboard:  'OwnerDashboard',
  AddMember:       'AddMember',
  MemberDetail:    'MemberDetail',
  MarkAttendance:  'MarkAttendance',
  AttendanceList:  'AttendanceList',
  SalaryReport:    'SalaryReport',
  Sites:           'Sites',
  AddSite:         'AddSite',
  Teams:           'Teams',
  OwnerProfile:    'OwnerProfile',
  EditMember:      'EditMember',
  ManageMemberTypes: 'ManageMemberTypes',
} as const;

export type ScreenName = typeof SCREEN_NAMES[keyof typeof SCREEN_NAMES];

export type AppStackParamList = {
  [SCREEN_NAMES.Setup]:           undefined;
  [SCREEN_NAMES.OwnerDashboard]:  undefined;
  [SCREEN_NAMES.AddMember]:       undefined;
  [SCREEN_NAMES.MemberDetail]:    { memberId: string };
  [SCREEN_NAMES.MarkAttendance]:  { date?: string };
  [SCREEN_NAMES.AttendanceList]:  { memberId?: string };
  [SCREEN_NAMES.SalaryReport]:    { weekStart?: string };
  [SCREEN_NAMES.Sites]:           undefined;
  [SCREEN_NAMES.AddSite]:         undefined;
  [SCREEN_NAMES.Teams]:           undefined;
  [SCREEN_NAMES.OwnerProfile]:    undefined;
  [SCREEN_NAMES.EditMember]:      { memberId: string };
  [SCREEN_NAMES.ManageMemberTypes]: undefined;
};
