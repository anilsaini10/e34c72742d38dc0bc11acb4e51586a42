// ── User Roles ────────────────────────────────────────────────
export type UserRole = 'owner' | 'staff';
export type StaffType = 'labour' | 'mistri' | 'supervisor';

// ── User ──────────────────────────────────────────────────────
export interface User {
  id:           string;
  name:         string;
  email?:       string;
  phone:        string;
  role:         UserRole;
  profileImage?: string;
  createdAt:    string;
  updatedAt:    string;
}

export interface Owner extends User {
  role:         'owner';
  companyName?: string;
  address?:     string;
}

export interface StaffMember extends User {
  role:          'staff';
  staffType:     StaffType;
  joinCode:      string;   // 6-digit unique code
  ownerId:       string;   // which owner they belong to
  siteId?:       string;
  dailyWage:     number;
  weeklyOffDay:  number;   // 0=Sun, 6=Sat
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

export interface LoginPayload {
  phone:    string;
  password: string;
  role:     UserRole;
}

export interface RegisterOwnerPayload {
  name:        string;
  phone:       string;
  password:    string;
  companyName?: string;
}

export interface JoinWithCodePayload {
  phone:    string;
  password: string;
  joinCode: string;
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
export type AttendanceStatus = 'present' | 'absent' | 'half_day' | 'holiday';

export interface AttendanceRecord {
  id:          string;
  staffId:     string;
  ownerId:     string;
  siteId?:     string;
  date:        string;   // 'YYYY-MM-DD'
  status:      AttendanceStatus;
  markedBy:    string;   // owner id
  notes?:      string;
  createdAt:   string;
}

// ── Advance / Interim Payments ────────────────────────────────
export interface Advance {
  id:        string;
  ownerId:   string;
  staffId:   string;
  amount:    number;
  date:      string;       // 'YYYY-MM-DD' — day the payment was handed over
  weekStart: string;       // 'YYYY-MM-DD' — ISO week this advance belongs to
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
  extraDays:      number;   // 1.5x days (holiday / extra hours)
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
  // Auth
  Login:           'Login',
  Register:        'Register',
  JoinWithCode:    'JoinWithCode',
  ForgotPassword:  'ForgotPassword',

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

  // Staff
  StaffDashboard:  'StaffDashboard',
  MyAttendance:    'MyAttendance',
  MySalary:        'MySalary',
  StaffProfile:    'StaffProfile',
} as const;

export type ScreenName = typeof SCREEN_NAMES[keyof typeof SCREEN_NAMES];

export type AuthStackParamList = {
  [SCREEN_NAMES.Login]:          undefined;
  [SCREEN_NAMES.Register]:       undefined;
  [SCREEN_NAMES.JoinWithCode]:   undefined;
  [SCREEN_NAMES.ForgotPassword]: undefined;
};

export type OwnerStackParamList = {
  [SCREEN_NAMES.OwnerDashboard]: undefined;
  [SCREEN_NAMES.AddMember]:      undefined;
  [SCREEN_NAMES.MemberDetail]:   { memberId: string };
  [SCREEN_NAMES.MarkAttendance]: { date?: string };
  [SCREEN_NAMES.AttendanceList]: { memberId?: string };
  [SCREEN_NAMES.SalaryReport]:   { weekStart?: string };
  [SCREEN_NAMES.Sites]:          undefined;
  [SCREEN_NAMES.AddSite]:        undefined;
  [SCREEN_NAMES.Teams]:          undefined;
  [SCREEN_NAMES.OwnerProfile]:   undefined;
  [SCREEN_NAMES.EditMember]:     { memberId: string };
};

export type StaffStackParamList = {
  [SCREEN_NAMES.StaffDashboard]: undefined;
  [SCREEN_NAMES.MyAttendance]:   undefined;
  [SCREEN_NAMES.MySalary]:       undefined;
  [SCREEN_NAMES.StaffProfile]:   undefined;
};
