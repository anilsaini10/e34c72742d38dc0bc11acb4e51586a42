import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AttendanceRecord, AttendanceStatus } from '../../types';

interface AttendanceState {
  records:       AttendanceRecord[];
  todayRecords:  AttendanceRecord[];
  loading:       boolean;
  error:         string | null;
  pendingSync:   AttendanceRecord[];
}

const initialState: AttendanceState = {
  records:      [],
  todayRecords: [],
  loading:      false,
  error:        null,
  pendingSync:  [],
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    fetchAttendanceRequest:   (state, _action: PayloadAction<{ ownerId: string; startDate: string; endDate: string }>) => {
      state.loading = true;
      state.error   = null;
    },
    fetchAttendanceSuccess:   (state, action: PayloadAction<AttendanceRecord[]>) => {
      state.records = action.payload;
      state.loading = false;
    },
    fetchAttendanceFailure:   (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },
    markAttendanceRequest:    (state, _action: PayloadAction<any>) => { state.loading = true; state.error = null; },
    markAttendanceFailure:    (state, action: PayloadAction<string>) => { state.loading = false; state.error = action.payload; },
    markAttendanceSuccess:    (state, action: PayloadAction<AttendanceRecord[]>) => {
      action.payload.forEach(record => {
        const idx = state.records.findIndex(r => r.id === record.id);
        if (idx !== -1) state.records[idx] = record;
        else            state.records.push(record);
      });
      state.loading = false;
    },
    // Offline — add to pending sync queue
    addPendingRecord: (state, action: PayloadAction<AttendanceRecord>) => {
      state.pendingSync.push(action.payload);
    },
    clearPendingSync: (state) => { state.pendingSync = []; },
    setTodayRecords:  (state, action: PayloadAction<AttendanceRecord[]>) => {
      state.todayRecords = action.payload;
    },
  },
});

export const {
  fetchAttendanceRequest, fetchAttendanceSuccess, fetchAttendanceFailure,
  markAttendanceRequest, markAttendanceSuccess, markAttendanceFailure,
  addPendingRecord, clearPendingSync, setTodayRecords,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
