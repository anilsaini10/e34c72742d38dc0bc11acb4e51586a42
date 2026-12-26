import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import {
  fetchAttendanceRequest, fetchAttendanceSuccess, fetchAttendanceFailure,
  markAttendanceRequest,  markAttendanceSuccess,  markAttendanceFailure,
  setTodayRecords,
} from '../slices/attendanceSlice';
import { AttendanceDB } from '../../services/local/database';
import { AttendanceRecord } from '../../types';

function* handleFetchAttendance(
  action: PayloadAction<{ ownerId: string; startDate: string; endDate: string }>,
) {
  try {
    const { ownerId, startDate, endDate } = action.payload;
    const records: AttendanceRecord[] = yield call(
      [AttendanceDB, 'getByOwner'], ownerId, startDate, endDate,
    );
    yield put(fetchAttendanceSuccess(records));
    if (startDate === endDate) {
      yield put(setTodayRecords(records));
    }
  } catch (e: any) {
    yield put(fetchAttendanceFailure(e?.message ?? 'Failed to fetch attendance'));
  }
}

function* handleMarkAttendance(action: PayloadAction<any[]>) {
  try {
    const records: AttendanceRecord[] = yield call(
      [AttendanceDB, 'markBatch'], action.payload,
    );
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
