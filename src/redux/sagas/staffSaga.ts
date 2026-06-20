import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import {
  fetchStaffRequest, fetchStaffSuccess, fetchStaffFailure,
  addStaffRequest, addStaffSuccess,
} from '../slices/staffSlice';
import { getOwnerStaff, addStaffMember } from '../../services/firebase/firestoreService';
import { StaffMember } from '../../types';

function* handleFetchStaff(action: PayloadAction<string>) {
  try {
    const staff: StaffMember[] = yield call(getOwnerStaff, action.payload);
    yield put(fetchStaffSuccess(staff));
  } catch (e: any) {
    yield put(fetchStaffFailure(e?.message ?? 'Failed to fetch staff'));
  }
}

function* handleAddStaff(action: PayloadAction<any>) {
  try {
    const { ownerId, ...data } = action.payload;
    const member: StaffMember = yield call(addStaffMember, ownerId, data);
    yield put(addStaffSuccess(member));
  } catch (e: any) {
    yield put(fetchStaffFailure(e?.message ?? 'Failed to add staff'));
  }
}

export function* staffSaga() {
  yield takeLatest(fetchStaffRequest.type, handleFetchStaff);
  yield takeLatest(addStaffRequest.type,   handleAddStaff);
}
