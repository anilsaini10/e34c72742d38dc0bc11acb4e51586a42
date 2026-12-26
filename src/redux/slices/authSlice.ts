import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, Owner, SetupOwnerPayload } from '../../types';

const initialState: AuthState = {
  isLoggedIn: false,
  user:       null,
  role:       null,
  loading:    false,
  error:      null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Setup owner (first time)
    setupOwnerRequest: (state, _action: PayloadAction<SetupOwnerPayload>) => {
      state.loading = true;
      state.error   = null;
    },
    setupOwnerSuccess: (state, action: PayloadAction<Owner>) => {
      state.isLoggedIn = true;
      state.user       = action.payload;
      state.role       = 'owner';
      state.loading    = false;
      state.error      = null;
    },

    // Restore session from local storage
    restoreSession: (state, action: PayloadAction<Owner>) => {
      state.isLoggedIn = true;
      state.user       = action.payload;
      state.role       = 'owner';
      state.loading    = false;
    },

    // Logout / reset
    logoutRequest: (state) => { state.loading = true; },
    logoutSuccess: ()      => ({ ...initialState }),

    // Update user (local patch)
    updateUser: (state, action: PayloadAction<Partial<Owner>>) => {
      if (state.user) state.user = { ...state.user, ...action.payload } as any;
    },

    // Update owner profile
    updateProfileRequest: (state, _action: PayloadAction<{ updates: Partial<Owner> }>) => {
      state.loading = true;
      state.error   = null;
    },
    updateProfileSuccess: (state, action: PayloadAction<Owner>) => {
      state.user    = action.payload;
      state.loading = false;
    },
    updateProfileFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error   = action.payload;
      state.loading = false;
    },
    clearError: (state) => { state.error = null; },
  },
});

export const {
  setupOwnerRequest, setupOwnerSuccess,
  restoreSession,
  logoutRequest, logoutSuccess,
  updateUser, setLoading, setError, clearError,
  updateProfileRequest, updateProfileSuccess, updateProfileFailure,
} = authSlice.actions;

export default authSlice.reducer;
