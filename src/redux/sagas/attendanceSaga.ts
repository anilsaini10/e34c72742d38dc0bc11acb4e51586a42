import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import {
  fetchAttendanceRequest, fetchAttendanceSuccess, fetchAttendanceFailure,
  markAttendanceRequest,  markAttendanceSuccess,  markAttendanceFailure,
  setTodayRecords,
} from '../slices/attendanceSlice';
import { markAttendance, getAttendance } from '../../services/firebase/firestoreService';
import { AttendanceRecord } from '../../types';
import { now } from '../../config/firebase';

// ── Fetch attendance for a date range ─────────────────────────
function* handleFetchAttendance(
  action: PayloadAction<{ ownerId: string; startDate: string; endDate: string }>,
) {
  try {
    const { ownerId, startDate, endDate } = action.payload;
    const records: AttendanceRecord[] = yield call(getAttendance, ownerId, startDate, endDate);
    yield put(fetchAttendanceSuccess(records));

    // If fetching a single day, also update todayRecords for the screen
    if (startDate === endDate) {
      yield put(setTodayRecords(records));
    }
  } catch (e: any) {
    yield put(fetchAttendanceFailure(e?.message ?? 'Failed to fetch attendance'));
  }
}

// ── Mark / save attendance ─────────────────────────────────────
function* handleMarkAttendance(action: PayloadAction<any[]>) {
  try {
    const input = action.payload;
    yield call(markAttendance, input);

    // Build full AttendanceRecord objects from the input
    const records: AttendanceRecord[] = input.map(r => ({
      id:        `${r.staffId}_${r.date}`,
      staffId:   r.staffId,
      ownerId:   r.ownerId,
      date:      r.date,
      status:    r.status,
      markedBy:  r.markedBy,
      siteId:    r.siteId,
      notes:     r.notes,
      createdAt: now(),
    }));

    yield put(markAttendanceSuccess(records));
    yield put(setTodayRecords(records));
  } catch (e: any) {
    yield put(markAttendanceFailure(e?.message ?? 'Failed to save attendance'));
  }
}

export function* attendanceSaga() {
  yield takeLatest(fetchAttendanceRequest.type, handleFetchAttendance);
  yield takeLatest(markAttendanceRequest.type,  handleMarkAttendance);
}
