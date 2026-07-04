export const COLORS = {
  // ── Primary ───────────────────────────────────────────────
  primary: '#1A6B3C',   // deep green — main brand
  primaryLight: '#2E8B57',   // medium green
  primaryDark: '#0F4D2A',   // dark green
  primarySoft: '#E8F5EE',   // very light green

  // ── Accent ────────────────────────────────────────────────
  accent: '#F5A623',   // amber/orange — highlight
  accentLight: '#FFC85A',   // light amber
  accentSoft: '#FFF3D6',   // soft amber bg

  // ── Gradient ──────────────────────────────────────────────

  // First Theme
  // gradientStart:        '#0F4D2A',
  // gradientMid:          '#1A6B3C',
  // gradientEnd:          '#2E8B57',
  // bookBtnGradientStart: '#1A6B3C',
  // bookBtnGradientEnd:   '#F5A623',

  // Second Theme
  // gradientStart:        '#3a3a3a',
  // gradientMid:          '#1f1f1f',
  // gradientEnd:          '#0d0d0d',
  // bookBtnGradientStart: '#FF6B35',
  // bookBtnGradientEnd:   '#FFD700',

  // Third Theme
  gradientStart: '#0d1b2a',
  gradientMid: '#1b2838',
  gradientEnd: '#0f3460',
  bookBtnGradientStart: '#00f5ff',
  bookBtnGradientEnd: '#ff006e',

  black: '#000000000',
  white: '#ffffff',
  red: 'red',


  // ── Header ────────────────────────────────────────────────
  headerBg: '#0F4D2A',
  headerText: '#FFFFFF',
  headerSubtext: '#A8D5B5',
  headerIconBg: 'rgba(255,255,255,0.15)',

  // ── Card ──────────────────────────────────────────────────
  cardBg: '#FFFFFF',
  cardBorder: '#D6EAD9',

  // ── Tab Bar ───────────────────────────────────────────────
  tabBg: '#EAF5ED',
  tabActive: '#FFFFFF',
  tabActiveText: '#0F4D2A',
  tabInactiveText: '#7BAFD4',
  tabIconActiveBg: '#EAF5ED',

  // ── Input ─────────────────────────────────────────────────
  inputBg: '#F0F9F3',
  inputBorder: '#B5D9BF',
  inputBorderFocus: '#1A6B3C',
  inputIcon: '#7ABFA8',
  inputPlaceholder: '#A0C4AE',

  // ── Button ────────────────────────────────────────────────
  buttonPrimary: '#1A6B3C',
  buttonPrimaryText: '#FFFFFF',
  buttonGhost: '#FFFFFF',
  buttonGhostBorder: '#B5D9BF',
  buttonGhostText: '#1A6B3C',
  buttonDisabled: '#B5D9BF',
  buttonDisabledText: '#FFFFFF',
  btnGrey:   '#64748B',   // slate grey — secondary/neutral action button text
  btnGreyBg: '#E2E8F0',   // slate grey background for secondary buttons

  // ── Text ──────────────────────────────────────────────────
  textPrimary: '#0D2E18',
  textSecondary: '#2D6B44',
  textMuted: '#7ABFA8',
  textLink: '#1A6B3C',
  textWhite: '#FFFFFF',
  textError: '#E63946',
  textSuccess: '#2EC4B6',

  // ── Status ────────────────────────────────────────────────
  error: '#E63946',
  errorBg: '#FDECEA',
  success: '#2EC4B6',
  successBg: '#E6FAF8',
  warning: '#F5A623',
  warningBg: '#FFF3D6',
  info: '#1A6B3C',
  infoBg: '#E8F5EE',

  // ── Attendance ────────────────────────────────────────────
  attendancePresent: '#2EC4B6',
  attendancePresentBg: '#E6FAF8',
  attendanceAbsent: '#E63946',
  attendanceAbsentBg: '#FDECEA',
  attendanceHalfDay: '#F5A623',
  attendanceHalfDayBg: '#FFF3D6',
  attendanceHoliday: '#7ABFA8',
  attendanceHolidayBg: '#EAF5ED',

  // ── Misc ──────────────────────────────────────────────────
  divider: '#D6EAD9',
  dividerText: '#A0C4AE',
  screenBg: '#F4FAF6',
  overlayBg: 'rgba(15,77,42,0.5)',
  shadowColor: '#0F4D2A',
  shadowDark:  '#000000',
  modalOverlay: 'rgba(0,0,0,0.45)',

  // ── Table / List UI ───────────────────────────────────────
  tableBorder:      '#d1d5db',
  tableHeaderBg:    '#f3f4f6',
  tableRowAlt:      '#f9fafb',
  tableHeaderText:  '#374151',
  tablePrimaryText: '#111827',
  tableMutedText:   '#6b7280',
  tableSubMuted:    '#9ca3af',

  // ── Attendance Status (table / salary screen) ─────────────
  statusPresent:   '#16a34a',
  statusPresentBg: '#dcfce7',
  statusHalfDay:   '#d97706',
  statusHalfDayBg: '#fef3c7',
  statusExtra:     '#7c3aed',   // 1.5 day / holiday extra hours
  statusExtraBg:   '#ede9fe',
  statusAbsent:    '#dc2626',
  statusAbsentBg:  '#fee2e2',
  statusWeeklyOff: '#6b7280',
  statusNotMarked: '#9ca3af',
  statusFuture:    '#d1d5db',

  // ── Staff Type ────────────────────────────────────────────
  staffLabourColor: '#1d4ed8',
  staffLabourBg:    '#dbeafe',
  staffMistriColor: '#7c3aed',
  staffMistriBg:    '#ede9fe',

  // ── Stat cards ────────────────────────────────────────────
  statCardBg: 'rgba(255,255,255,0.15)',
  statCardBorder: 'rgba(255,255,255,0.20)',
  statLabel: 'rgba(255,255,255,0.75)',

  // ── Booking / Misc reuse ──────────────────────────────────
  notifDot: '#F5A623',
  avatarBg: '#1A6B3C',
  avatarBorder: '#A8D5B5',
  dateActiveBg: '#1A6B3C',
  dateActiveSubtext: '#A8D5B5',
  dateInactiveBg: '#EAF5ED',
  dateInactiveText: '#A0C4AE',
  timelineDotBorder: '#D6EAD9',
  timelineDotConfirmed: '#1A6B3C',
  timelineDotPending: '#F5A623',
  timelineVLine: '#EAF5ED',
  availableText: '#D6EAD9',
  bookingConfirmedBg: '#EAF5ED',
  bookingConfirmedBorder: '#B5D9BF',
  bookingConfirmedText: '#1A6B3C',
  bookingPendingBg: '#FFFFFF',
  bookingPendingBorder: '#D6EAD9',
  bookingPendingText: '#F5A623',
  bookingCompletedBg: '#EAF5ED',
  bookingCompletedBorder: '#B5D9BF',
  bookingCompletedText: '#2EC4B6',
} as const;

export type ColorKey = keyof typeof COLORS;
