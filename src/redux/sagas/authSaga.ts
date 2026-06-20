import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import {
  loginRequest, loginSuccess, loginFailure,
  registerOwnerRequest, registerOwnerSuccess,
  joinWithCodeRequest, joinWithCodeSuccess,
  logoutRequest, logoutSuccess, setError,
} from '../slices/authSlice';
import { getUserByUid, registerOwner, findStaffByJoinCode } from '../../services/firebase/firestoreService';
import { AuthLocalStorage } from '../../services/local/mmkvStorage';
import { Owner, StaffMember, UserRole } from '../../types';

// ── Login ─────────────────────────────────────────────────────
function* handleLogin(action: PayloadAction<{ phone: string; password: string; role: UserRole }>) {
  try {
    const { phone, password } = action.payload;
    // Firebase phone auth — for demo using email format
    const email = `${phone}@contractorapp.com`;
    const cred: any = yield call([auth(), 'signInWithEmailAndPassword'], email, password);
    const user: Owner | StaffMember | null = yield call(getUserByUid, cred.user.uid);
    if (!user) { yield put(loginFailure('User not found')); return; }
    AuthLocalStorage.setUser(user);
    AuthLocalStorage.setRole(user.role);
    AuthLocalStorage.setLoggedIn(true);
    yield put(loginSuccess(user));
  } catch (e: any) {
    yield put(loginFailure(e?.message ?? 'Login failed'));
  }
}

// ── Register Owner ────────────────────────────────────────────
function* handleRegisterOwner(action: PayloadAction<any>) {
  try {
    const { phone, password, name, companyName } = action.payload;
    const email = `${phone}@contractorapp.com`;
    const cred: any = yield call([auth(), 'createUserWithEmailAndPassword'], email, password);
    const owner: Owner = yield call(registerOwner, cred.user.uid, { name, phone, password, companyName });
    AuthLocalStorage.setUser(owner);
    AuthLocalStorage.setRole('owner');
    AuthLocalStorage.setLoggedIn(true);
    yield put(registerOwnerSuccess(owner));
  } catch (e: any) {
    yield put(setError(e?.message ?? 'Registration failed'));
  }
}

// ── Staff Join With Code ──────────────────────────────────────
function* handleJoinWithCode(action: PayloadAction<any>) {
  try {
    const { phone, password, joinCode } = action.payload;
    // Find staff by join code
    const staffMember: StaffMember | null = yield call(findStaffByJoinCode, joinCode);
    if (!staffMember) { yield put(setError('Invalid join code')); return; }
    if (staffMember.phone !== phone) { yield put(setError('Phone number does not match')); return; }
    // Create firebase auth account for staff
    const email = `${phone}@contractorapp.com`;
    try {
      yield call([auth(), 'createUserWithEmailAndPassword'], email, password);
    } catch {
      // Account exists, just sign in
      yield call([auth(), 'signInWithEmailAndPassword'], email, password);
    }
    AuthLocalStorage.setUser(staffMember);
    AuthLocalStorage.setRole('staff');
    AuthLocalStorage.setLoggedIn(true);
    yield put(joinWithCodeSuccess(staffMember));
  } catch (e: any) {
    yield put(setError(e?.message ?? 'Failed to join'));
  }
}

// ── Logout ────────────────────────────────────────────────────
function* handleLogout() {
  try {
    yield call([auth(), 'signOut']);
    AuthLocalStorage.clearAuth();
    yield put(logoutSuccess());
  } catch {
    yield put(logoutSuccess());
  }
}

export function* authSaga() {
  yield takeLatest(loginRequest.type,          handleLogin);
  yield takeLatest(registerOwnerRequest.type,  handleRegisterOwner);
  yield takeLatest(joinWithCodeRequest.type,   handleJoinWithCode);
  yield takeLatest(logoutRequest.type,         handleLogout);
}
