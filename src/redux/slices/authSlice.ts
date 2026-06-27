import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, Owner, StaffMember, UserRole } from '../../types';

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
    // Login
    loginRequest: (state, _action: PayloadAction<{ phone: string; password: string; role: UserRole }>) => {
      state.loading = true;
      state.error   = null;
    },
    loginSuccess: (state, action: PayloadAction<Owner | StaffMember>) => {
      state.isLoggedIn = true;
      state.user       = action.payload;
      state.role       = action.payload.role;
      state.loading    = false;
      state.error      = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error   = action.payload;
    },

    // Register Owner
    registerOwnerRequest: (state, _action: PayloadAction<any>) => {
      state.loading = true;
      state.error   = null;
    },
    registerOwnerSuccess: (state, action: PayloadAction<Owner>) => {
      state.isLoggedIn = true;
      state.user       = action.payload;
      state.role       = 'owner';
      state.loading    = false;
    },

    // Staff join with code
    joinWithCodeRequest: (state, _action: PayloadAction<any>) => {
      state.loading = true;
      state.error   = null;
    },
    joinWithCodeSuccess: (state, action: PayloadAction<StaffMember>) => {
      state.isLoggedIn = true;
      state.user       = action.payload;
      state.role       = 'staff';
      state.loading    = false;
    },

    // Logout
    logoutRequest: (state) => { state.loading = true; },
    logoutSuccess: ()      => ({ ...initialState }),

    // Update user (local patch)
    updateUser: (state, action: PayloadAction<Partial<Owner | StaffMember>>) => {
      if (state.user) state.user = { ...state.user, ...action.payload } as any;
    },

    // Update owner profile (name / email / address / companyName / phone)
    updateProfileRequest: (state, _action: PayloadAction<{
      updates:   Partial<Owner>;
      oldPhone:  string;
      newPhone?: string;
      password?: string;
    }>) => {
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
  loginRequest, loginSuccess, loginFailure,
  registerOwnerRequest, registerOwnerSuccess,
  joinWithCodeRequest, joinWithCodeSuccess,
  logoutRequest, logoutSuccess,
  updateUser, setLoading, setError, clearError,
  updateProfileRequest, updateProfileSuccess, updateProfileFailure,
} = authSlice.actions;

export default authSlice.reducer;
