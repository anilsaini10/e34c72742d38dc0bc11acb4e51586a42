import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import {
  fetchStaffRequest, fetchStaffSuccess, fetchStaffFailure,
  addStaffRequest, addStaffSuccess, addStaffFailure,
  deleteStaffRequest, deleteStaffSuccess, deleteStaffFailure,
  updateStaffRequest, updateStaffSuccess, updateStaffFailure,
} from '../slices/staffSlice';
import {
  getOwnerStaff, addStaffMember, updateStaffMember,
  linkStaffToFirebaseUser, deleteStaffMember,
} from '../../services/firebase/firestoreService';
import { StaffMember } from '../../types';

function* handleFetchStaff(action: PayloadAction<string>) {
  try {
    const staff: StaffMember[] = yield call(getOwnerStaff, action.payload);
    yield put(fetchStaffSuccess(staff));
  } catch (e: any) {
    yield put(fetchStaffFailure(e?.message ?? 'Failed to fetch staff'));
  }
}

function* handleAddStaff(action: PayloadAction<any>): Generator {
  try {
    const { ownerId, password, ...data } = action.payload;
    const email = `${data.phone}@contractorapp.com`;

    // ── Step 1: Create Firebase Auth account first ────────────
    // Doing this before the Firestore write so a duplicate-phone error
    // fails cleanly without leaving an orphaned Firestore record.
    let firebaseUid: string;
    try {
      const cred = (yield call(
        [auth(), 'createUserWithEmailAndPassword'], email, password,
      )) as any;
      firebaseUid = cred.user.uid;
    } catch (authErr: any) {
      const code = authErr?.code ?? '';
      const msg  = code === 'auth/email-already-in-use'
        ? 'This phone number is already registered. Use a different number.'
        : code === 'auth/weak-password'
          ? 'Password must be at least 6 characters.'
          : authErr?.message ?? 'Failed to create login account.';
      yield put(addStaffFailure(msg));
      return;
    }

    // ── Step 2: Create Firestore staff record ─────────────────
    const member = (yield call(addStaffMember, ownerId, data)) as StaffMember;

    // ── Step 3: Save to users/ so login works every time ──────
    // staffMember.id (staff-collection key) is kept intact so
    // attendance / salary queries by staffId continue to work.
    yield call(linkStaffToFirebaseUser, firebaseUid, member);

    yield put(addStaffSuccess(member));
  } catch (e: any) {
    yield put(addStaffFailure(e?.message ?? 'Failed to add staff'));
  }
}

function* handleDeleteStaff(action: PayloadAction<{ staffId: string; phone: string }>): Generator {
  try {
    const { staffId, phone } = action.payload;
    yield call(deleteStaffMember, staffId, phone);
    yield put(deleteStaffSuccess(staffId));
  } catch (e: any) {
    yield put(deleteStaffFailure(e?.message ?? 'Failed to delete member'));
  }
}

function* handleUpdateStaff(action: PayloadAction<{ memberId: string; updates: any }>): Generator {
  try {
    const { memberId, updates } = action.payload;
    const updated = (yield call(updateStaffMember, memberId, updates)) as StaffMember;
    yield put(updateStaffSuccess(updated));
  } catch (e: any) {
    yield put(updateStaffFailure(e?.message ?? 'Failed to update member'));
  }
}

export function* staffSaga() {
  yield takeLatest(fetchStaffRequest.type,  handleFetchStaff);
  yield takeLatest(addStaffRequest.type,    handleAddStaff);
  yield takeLatest(deleteStaffRequest.type, handleDeleteStaff);
  yield takeLatest(updateStaffRequest.type, handleUpdateStaff);
}
