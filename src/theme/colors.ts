export const COLORS = {
  // ── Primary (Deep Royal Navy) ───────────────────────────────
  primary:      '#102A43',
  primaryLight: '#1B3A5C',
  primaryDark:  '#0A1F33',
  primarySoft:  '#E8EEF4',

  // ── Accent (Champagne Gold) ─────────────────────────────────
  accent:      '#C9A44C',
  accentLight: '#D4B56A',
  accentSoft:  '#FBF6EB',

  // ── Gradient ──────────────────────────────────────────────
  gradientStart:        '#102A43',
  gradientMid:          '#1B3A5C',
  gradientEnd:          '#243B53',
  bookBtnGradientStart: '#102A43',
  bookBtnGradientEnd:   '#243B53',

  black: '#000000',
  white: '#FFFFFF',
  red:   '#E53E3E',

  // ── Header ────────────────────────────────────────────────
  headerBg:      '#102A43',
  headerText:    '#FFFFFF',
  headerSubtext: '#A0B4C8',
  headerIconBg:  'rgba(255,255,255,0.10)',

  // ── Card ──────────────────────────────────────────────────
  cardBg:     '#FFFFFF',
  cardBorder: '#DCE8E1',

  // ── Tab Bar ───────────────────────────────────────────────
  tabBg:            '#FFFFFF',
  tabActive:        '#FFFFFF',
  tabActiveText:    '#102A43',
  tabInactiveText:  '#718096',
  tabIconActiveBg:  '#E8EEF4',

  // ── Input ─────────────────────────────────────────────────
  inputBg:           '#F4F8F5',
  inputBorder:       '#DCE8E1',
  inputBorderFocus:  '#102A43',
  inputIcon:         '#718096',
  inputPlaceholder:  '#A0AEC0',

  // ── Button ────────────────────────────────────────────────
  buttonPrimary:      '#102A43',
  buttonPrimaryText:  '#FFFFFF',
  buttonGhost:        '#FFFFFF',
  buttonGhostBorder:  '#DCE8E1',
  buttonGhostText:    '#102A43',
  buttonDisabled:     '#CBD5E0',
  buttonDisabledText: '#FFFFFF',
  btnGrey:            '#718096',
  btnGreyBg:          '#EDF2F7',

  // ── Text ──────────────────────────────────────────────────
  textPrimary:   '#172B3A',
  textSecondary: '#718096',
  textMuted:     '#A0AEC0',
  textLink:      '#087F5B',
  textWhite:     '#FFFFFF',
  textError:     '#E53E3E',
  textSuccess:   '#087F5B',

  // ── Status ────────────────────────────────────────────────
  error:     '#E53E3E',
  errorBg:   '#FFF5F5',
  success:   '#087F5B',
  successBg: '#E6F7F0',
  warning:   '#C9A44C',
  warningBg: '#FBF6EB',
  info:      '#2B6CB0',
  infoBg:    '#EBF4FF',

  // ── Attendance ────────────────────────────────────────────
  attendancePresent:   '#087F5B',
  attendancePresentBg: '#E6F7F0',
  attendanceAbsent:    '#E53E3E',
  attendanceAbsentBg:  '#FFF5F5',
  attendanceHalfDay:   '#C9A44C',
  attendanceHalfDayBg: '#FBF6EB',
  attendanceHoliday:   '#6B46C1',
  attendanceHolidayBg: '#F3EDFF',

  // ── Misc ──────────────────────────────────────────────────
  divider:      '#EDF2F7',
  dividerText:  '#A0AEC0',
  screenBg:     '#F4F8F5',
  overlayBg:    'rgba(16,42,67,0.5)',
  shadowColor:  '#102A43',
  shadowDark:   '#000000',
  modalOverlay: 'rgba(16,42,67,0.6)',

  // ── Table / List UI ───────────────────────────────────────
  tableBorder:      '#DCE8E1',
  tableHeaderBg:    '#F4F8F5',
  tableRowAlt:      '#F9FBFA',
  tableHeaderText:  '#718096',
  tablePrimaryText: '#172B3A',
  tableMutedText:   '#718096',
  tableSubMuted:    '#A0AEC0',

  // ── Attendance Status (table / salary screen) ─────────────
  statusPresent:   '#087F5B',
  statusPresentBg: '#E6F7F0',
  statusHalfDay:   '#C9A44C',
  statusHalfDayBg: '#FBF6EB',
  statusExtra:     '#6B46C1',
  statusExtraBg:   '#F3EDFF',
  statusAbsent:    '#E53E3E',
  statusAbsentBg:  '#FFF5F5',
  statusWeeklyOff: '#718096',
  statusNotMarked: '#A0AEC0',
  statusFuture:    '#DCE8E1',

  // ── Staff Type ────────────────────────────────────────────
  staffLabourColor: '#2B6CB0',
  staffLabourBg:    '#EBF4FF',
  staffMistriColor: '#6B46C1',
  staffMistriBg:    '#F3EDFF',

  // ── Stat cards ────────────────────────────────────────────
  statCardBg:     'rgba(255,255,255,0.10)',
  statCardBorder: 'rgba(255,255,255,0.15)',
  statLabel:      'rgba(255,255,255,0.65)',

  // ── Booking / Misc reuse ──────────────────────────────────
  notifDot:                '#E53E3E',
  avatarBg:                '#102A43',
  avatarBorder:            '#A0B4C8',
  dateActiveBg:            '#102A43',
  dateActiveSubtext:       '#A0B4C8',
  dateInactiveBg:          '#EDF2F7',
  dateInactiveText:        '#A0AEC0',
  timelineDotBorder:       '#DCE8E1',
  timelineDotConfirmed:    '#087F5B',
  timelineDotPending:      '#C9A44C',
  timelineVLine:           '#DCE8E1',
  availableText:           '#A0AEC0',
  bookingConfirmedBg:      '#E6F7F0',
  bookingConfirmedBorder:  '#A7D7C5',
  bookingConfirmedText:    '#087F5B',
  bookingPendingBg:        '#FFFFFF',
  bookingPendingBorder:    '#DCE8E1',
  bookingPendingText:      '#C9A44C',
  bookingCompletedBg:      '#E6F7F0',
  bookingCompletedBorder:  '#A7D7C5',
  bookingCompletedText:    '#087F5B',
} as const;

export type ColorKey = keyof typeof COLORS;
