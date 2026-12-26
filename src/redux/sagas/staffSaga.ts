import { call, put, takeLatest } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import {
  fetchStaffRequest, fetchStaffSuccess, fetchStaffFailure,
  addStaffRequest, addStaffSuccess, addStaffFailure,
  deleteStaffRequest, deleteStaffSuccess, deleteStaffFailure,
  updateStaffRequest, updateStaffSuccess, updateStaffFailure,
} from '../slices/staffSlice';
import { StaffDB } from '../../services/local/database';
import { StaffMember } from '../../types';

function* handleFetchStaff(action: PayloadAction<string>) {
  try {
    const staff: StaffMember[] = yield call([StaffDB, 'getByOwner'], action.payload);
    yield put(fetchStaffSuccess(staff));
  } catch (e: any) {
    yield put(fetchStaffFailure(e?.message ?? 'Failed to fetch staff'));
  }
}

function* handleAddStaff(action: PayloadAction<any>): Generator {
  try {
    const { ownerId, ...data } = action.payload;
    const member = (yield call([StaffDB, 'add'], ownerId, data)) as StaffMember;
    yield put(addStaffSuccess(member));
  } catch (e: any) {
    yield put(addStaffFailure(e?.message ?? 'Failed to add staff'));
  }
}

function* handleDeleteStaff(action: PayloadAction<{ staffId: string }>): Generator {
  try {
    const { staffId } = action.payload;
    yield call([StaffDB, 'delete'], staffId);
    yield put(deleteStaffSuccess(staffId));
  } catch (e: any) {
    yield put(deleteStaffFailure(e?.message ?? 'Failed to delete member'));
  }
}

function* handleUpdateStaff(action: PayloadAction<{ memberId: string; updates: any }>): Generator {
  try {
    const { memberId, updates } = action.payload;
    const updated = (yield call([StaffDB, 'update'], memberId, updates)) as StaffMember;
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
