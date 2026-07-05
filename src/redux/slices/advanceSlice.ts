import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Advance } from '../../types';

interface AdvanceState {
  records: Advance[];
  loading: boolean;
  error:   string | null;
}

const initialState: AdvanceState = {
  records: [],
  loading: false,
  error:   null,
};

const advanceSlice = createSlice({
  name: 'advance',
  initialState,
  reducers: {
    fetchAdvancesRequest: (state, _: PayloadAction<{ ownerId: string; weekStart: string }>) => {
      state.loading = true;
      state.error   = null;
    },
    fetchAdvancesSuccess: (state, action: PayloadAction<Advance[]>) => {
      state.records = action.payload;
      state.loading = false;
    },
    fetchAdvancesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },

    addAdvanceRequest: (state, _: PayloadAction<Omit<Advance, 'id' | 'createdAt'>>) => {
      state.loading = true;
      state.error   = null;
    },
    addAdvanceSuccess: (state, action: PayloadAction<Advance>) => {
      state.records.push(action.payload);
      state.loading = false;
    },
    addAdvanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },

    deleteAdvanceRequest: (state, _: PayloadAction<string>) => {
      state.loading = true;
    },
    deleteAdvanceSuccess: (state, action: PayloadAction<string>) => {
      state.records = state.records.filter(a => a.id !== action.payload);
      state.loading = false;
    },
    deleteAdvanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },
  },
});

export const {
  fetchAdvancesRequest, fetchAdvancesSuccess, fetchAdvancesFailure,
  addAdvanceRequest,    addAdvanceSuccess,    addAdvanceFailure,
  deleteAdvanceRequest, deleteAdvanceSuccess, deleteAdvanceFailure,
} = advanceSlice.actions;

export default advanceSlice.reducer;
