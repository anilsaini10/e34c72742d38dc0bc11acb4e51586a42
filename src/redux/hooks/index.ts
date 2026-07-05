import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';

export const useAppDispatch    = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// ── Auth selectors ────────────────────────────────────────────
export const selectIsLoggedIn  = (s: RootState) => s.auth.isLoggedIn;
export const selectCurrentUser = (s: RootState) => s.auth.user;
export const selectUserRole    = (s: RootState) => s.auth.role;
export const selectAuthLoading = (s: RootState) => s.auth.loading;
export const selectAuthError   = (s: RootState) => s.auth.error;
export const selectIsOwner     = (s: RootState) => s.auth.role === 'owner';
export const selectIsStaff     = (s: RootState) => s.auth.role === 'staff';

// ── Staff selectors ───────────────────────────────────────────
export const selectStaffList     = (s: RootState) => s.staff.list;
export const selectSelectedStaff = (s: RootState) => s.staff.selected;
export const selectStaffLoading  = (s: RootState) => s.staff.loading;

// ── Attendance selectors ──────────────────────────────────────
export const selectAttendanceRecords = (s: RootState) => s.attendance.records;
export const selectTodayRecords      = (s: RootState) => s.attendance.todayRecords;
export const selectAttendanceLoading = (s: RootState) => s.attendance.loading;
export const selectPendingSync       = (s: RootState) => s.attendance.pendingSync;

// ── Advance selectors ─────────────────────────────────────────
export const selectAdvances        = (s: RootState) => s.advance.records;
export const selectAdvancesLoading = (s: RootState) => s.advance.loading;
