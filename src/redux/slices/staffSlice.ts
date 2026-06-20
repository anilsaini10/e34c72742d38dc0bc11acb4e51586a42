import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { StaffMember } from '../../types';

interface StaffState {
  list:     StaffMember[];
  selected: StaffMember | null;
  loading:  boolean;
  error:    string | null;
}

const initialState: StaffState = {
  list:     [],
  selected: null,
  loading:  false,
  error:    null,
};

const staffSlice = createSlice({
  name: 'staff',
  initialState,
  reducers: {
    fetchStaffRequest:   (state, _action: PayloadAction<string>) => { state.loading = true; state.error = null; },
    fetchStaffSuccess:   (state, action: PayloadAction<StaffMember[]>) => {
      state.list    = action.payload;
      state.loading = false;
    },
    fetchStaffFailure:   (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },
    addStaffRequest:     (state, _action: PayloadAction<any>) => { state.loading = true; },
    addStaffSuccess:     (state, action: PayloadAction<StaffMember>) => {
      state.list.push(action.payload);
      state.loading = false;
    },
    selectStaff:         (state, action: PayloadAction<StaffMember | null>) => {
      state.selected = action.payload;
    },
    removeStaff:         (state, action: PayloadAction<string>) => {
      state.list = state.list.filter(s => s.id !== action.payload);
    },
    updateStaffInList:   (state, action: PayloadAction<StaffMember>) => {
      const idx = state.list.findIndex(s => s.id === action.payload.id);
      if (idx !== -1) state.list[idx] = action.payload;
    },
  },
});

export const {
  fetchStaffRequest, fetchStaffSuccess, fetchStaffFailure,
  addStaffRequest, addStaffSuccess,
  selectStaff, removeStaff, updateStaffInList,
} = staffSlice.actions;

export default staffSlice.reducer;
