import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import {
  loginRequest, loginSuccess, loginFailure,
  registerOwnerRequest, registerOwnerSuccess,
  joinWithCodeRequest, joinWithCodeSuccess,
  logoutRequest, logoutSuccess, setError,
  updateProfileRequest, updateProfileSuccess, updateProfileFailure,
} from '../slices/authSlice';
import {
  getUserByUid, registerOwner, findStaffByJoinCode,
  updateOwnerProfile, linkStaffToFirebaseUser,
} from '../../services/firebase/firestoreService';
import { AuthLocalStorage } from '../../services/local/mmkvStorage';
import { Owner, StaffMember, UserRole } from '../../types';

// ── Login ─────────────────────────────────────────────────────
function* handleLogin(action: PayloadAction<{ phone: string; password: string; role: UserRole }>): Generator {
  try {
    const { phone, password, role } = action.payload;
    const email = `${phone}@contractorapp.com`;
    const cred  = (yield call([auth(), 'signInWithEmailAndPassword'], email, password)) as any;
    const user  = (yield call(getUserByUid, cred.user.uid)) as Owner | StaffMember | null;

    if (!user) {
      yield call([auth(), 'signOut']);
      yield put(loginFailure('Account not found. Please register first.'));
      return;
    }

    // Role mismatch — user picked the wrong tab
    if (user.role !== role) {
      yield call([auth(), 'signOut']);
      const correct = user.role === 'owner' ? 'Owner / Contractor' : 'Labour / Mistri';
      yield put(loginFailure(`This number is registered as "${correct}". Please select the correct tab and try again.`));
      return;
    }

    AuthLocalStorage.setUser(user);
    AuthLocalStorage.setRole(user.role);
    AuthLocalStorage.setLoggedIn(true);
    yield put(loginSuccess(user));
  } catch (e: any) {
    yield put(loginFailure(e?.message ?? 'Login failed'));
  }
}

// ── Register Owner ────────────────────────────────────────────
function* handleRegisterOwner(action: PayloadAction<any>): Generator {
  try {
    const { phone, password, name, companyName } = action.payload;
    const email = `${phone}@contractorapp.com`;
    const cred = (yield call([auth(), 'createUserWithEmailAndPassword'], email, password)) as any;
    const owner = (yield call(registerOwner, cred.user.uid, { name, phone, password, companyName })) as Owner;
    AuthLocalStorage.setUser(owner);
    AuthLocalStorage.setRole('owner');
    AuthLocalStorage.setLoggedIn(true);
    yield put(registerOwnerSuccess(owner));
  } catch (e: any) {
    yield put(setError(e?.message ?? 'Registration failed'));
  }
}

// ── Staff Join With Code ──────────────────────────────────────
function* handleJoinWithCode(action: PayloadAction<any>): Generator {
  try {
    const { phone, password, joinCode } = action.payload;
    // Find staff by join code
    const staffMember: StaffMember | null = yield call(findStaffByJoinCode, joinCode);
    if (!staffMember) { yield put(setError('Invalid join code')); return; }
    if (staffMember.phone !== phone) { yield put(setError('Phone number does not match')); return; }
    // Create (or sign in to) the Firebase Auth account for this staff member
    const email = `${phone}@contractorapp.com`;
    let firebaseUid: string;
    try {
      const cred = (yield call([auth(), 'createUserWithEmailAndPassword'], email, password)) as any;
      firebaseUid = cred.user.uid;
    } catch {
      // Account already exists — just sign in to get the UID
      const cred = (yield call([auth(), 'signInWithEmailAndPassword'], email, password)) as any;
      firebaseUid = cred.user.uid;
    }

    // Save staff data into users/{firebaseUid} so future logins via handleLogin work.
    // staffMember.id (staff-collection key) is preserved for attendance / salary queries.
    yield call(linkStaffToFirebaseUser, firebaseUid, staffMember);

    AuthLocalStorage.setUser(staffMember);
    AuthLocalStorage.setRole('staff');
    AuthLocalStorage.setLoggedIn(true);
    yield put(joinWithCodeSuccess(staffMember));
  } catch (e: any) {
    yield put(setError(e?.message ?? 'Failed to join'));
  }
}

// ── Update Owner Profile ──────────────────────────────────────
function* handleUpdateProfile(
  action: PayloadAction<{ updates: any; oldPhone: string; newPhone?: string; password?: string }>,
): Generator {
  try {
    const { updates, oldPhone, newPhone, password } = action.payload;
    const currentUser = auth().currentUser;
    if (!currentUser) { yield put(updateProfileFailure('Not logged in')); return; }

    // Phone number changed → re-auth + update Firebase Auth email
    if (newPhone && newPhone !== oldPhone && password) {
      const oldEmail = `${oldPhone}@contractorapp.com`;
      const newEmail = `${newPhone}@contractorapp.com`;
      const credential = auth.EmailAuthProvider.credential(oldEmail, password);
      yield call([currentUser, 'reauthenticateWithCredential'], credential);
      yield call([currentUser, 'updateEmail'], newEmail);
    }

    const updated = (yield call(updateOwnerProfile, currentUser.uid, updates)) as Owner;
    AuthLocalStorage.setUser(updated);
    yield put(updateProfileSuccess(updated));
  } catch (e: any) {
    // Make the Firebase error message more user-friendly
    const msg = e?.message ?? 'Failed to update profile';
    const friendly = msg.includes('wrong-password') || msg.includes('invalid-credential')
      ? 'Incorrect password. Please try again.'
      : msg.includes('email-already-in-use')
        ? 'That phone number is already registered to another account.'
        : msg.includes('requires-recent-login')
          ? 'Session expired. Please log out and log back in to change your phone number.'
          : msg;
    yield put(updateProfileFailure(friendly));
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
  yield takeLatest(updateProfileRequest.type,  handleUpdateProfile);
}
