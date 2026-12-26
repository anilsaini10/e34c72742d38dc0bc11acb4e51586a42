import { call, put, select, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import {
  setupOwnerRequest, setupOwnerSuccess,
  logoutRequest, logoutSuccess,
  updateProfileRequest, updateProfileSuccess, updateProfileFailure,
} from '../slices/authSlice';
import { OwnerDB, seedLocalData } from '../../services/local/database';
import { AuthLocalStorage } from '../../services/local/mmkvStorage';
import { Owner, SetupOwnerPayload } from '../../types';

function* handleSetupOwner(action: PayloadAction<SetupOwnerPayload>): Generator {
  try {
    const owner = (yield call([OwnerDB, 'create'], action.payload)) as Owner;
    yield call(seedLocalData, owner.id);
    AuthLocalStorage.setUser(owner);
    AuthLocalStorage.setRole('owner');
    AuthLocalStorage.setLoggedIn(true);
    yield put(setupOwnerSuccess(owner));
  } catch (e: any) {
    yield put({ type: 'auth/setError', payload: e?.message ?? 'Setup failed' });
  }
}

function* handleUpdateProfile(
  action: PayloadAction<{ updates: Partial<Owner> }>,
): Generator {
  try {
    const currentUser = (yield select((s: any) => s.auth.user)) as Owner | null;
    const owner = currentUser ?? OwnerDB.get();
    if (!owner) { yield put(updateProfileFailure('No owner found')); return; }
    const updated = (yield call([OwnerDB, 'update'], owner.id, action.payload.updates)) as Owner;
    AuthLocalStorage.setUser(updated);
    yield put(updateProfileSuccess(updated));
  } catch (e: any) {
    yield put(updateProfileFailure(e?.message ?? 'Failed to update profile'));
  }
}

function* handleLogout() {
  AuthLocalStorage.clearAuth();
  yield put(logoutSuccess());
}

export function* authSaga() {
  yield takeLatest(setupOwnerRequest.type,    handleSetupOwner);
  yield takeLatest(logoutRequest.type,        handleLogout);
  yield takeLatest(updateProfileRequest.type, handleUpdateProfile);
}
