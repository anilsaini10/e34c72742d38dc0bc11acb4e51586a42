import { format, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, isToday, isYesterday, differenceInDays } from 'date-fns';

// ── Format helpers ────────────────────────────────────────────
export const DateUtils = {

  // 'YYYY-MM-DD' → '15 Jan 2025'
  toDisplay: (dateStr: string): string => {
    try { return format(parseISO(dateStr), 'd MMM yyyy'); }
    catch { return dateStr; }
  },

  // 'YYYY-MM-DD' → 'Mon, 15 Jan'
  toShort: (dateStr: string): string => {
    try { return format(parseISO(dateStr), 'EEE, d MMM'); }
    catch { return dateStr; }
  },

  // 'YYYY-MM-DD' → 'Monday'
  toDayName: (dateStr: string): string => {
    try { return format(parseISO(dateStr), 'EEEE'); }
    catch { return dateStr; }
  },

  // Today → 'YYYY-MM-DD'
  today: (): string => format(new Date(), 'yyyy-MM-dd'),

  // Date → 'YYYY-MM-DD'
  toISO: (date: Date): string => format(date, 'yyyy-MM-dd'),

  // Week range for a date
  weekRange: (dateStr: string): { start: string; end: string } => {
    const date = parseISO(dateStr);
    return {
      start: format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      end:   format(endOfWeek(date,   { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    };
  },

  // All days in a week
  weekDays: (weekStart: string): string[] => {
    const start = parseISO(weekStart);
    const end   = endOfWeek(start, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
  },

  // Relative label
  relative: (dateStr: string): string => {
    const date = parseISO(dateStr);
    if (isToday(date))     return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    const diff = differenceInDays(new Date(), date);
    if (diff < 7) return `${diff} days ago`;
    return format(date, 'd MMM yyyy');
  },

  // WhatsApp report week label: '10 Feb - 16 Feb 2025'
  weekLabel: (start: string, end: string): string => {
    try {
      return `${format(parseISO(start), 'd MMM')} - ${format(parseISO(end), 'd MMM yyyy')}`;
    } catch { return `${start} - ${end}`; }
  },

  // 'YYYY-MM' for month grouping
  toMonthKey: (dateStr: string): string => {
    try { return format(parseISO(dateStr), 'yyyy-MM'); }
    catch { return dateStr; }
  },
};
