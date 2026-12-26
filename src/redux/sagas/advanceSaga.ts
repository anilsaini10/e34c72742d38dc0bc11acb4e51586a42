import { call, put, takeLatest, takeEvery } from 'redux-saga/effects';
import { PayloadAction } from '@reduxjs/toolkit';
import { Advance } from '../../types';
import { AdvanceDB } from '../../services/local/database';
import {
  fetchAdvancesRequest, fetchAdvancesSuccess, fetchAdvancesFailure,
  addAdvanceRequest,    addAdvanceSuccess,    addAdvanceFailure,
  deleteAdvanceRequest, deleteAdvanceSuccess, deleteAdvanceFailure,
} from '../slices/advanceSlice';

function* handleFetchAdvances(
  action: PayloadAction<{ ownerId: string; weekStart: string }>,
) {
  try {
    const { ownerId, weekStart } = action.payload;
    const records: Advance[] = yield call([AdvanceDB, 'getByOwnerWeek'], ownerId, weekStart);
    yield put(fetchAdvancesSuccess(records));
  } catch (e: any) {
    yield put(fetchAdvancesFailure(e?.message ?? 'Failed to fetch advances'));
  }
}

function* handleAddAdvance(
  action: PayloadAction<Omit<Advance, 'id' | 'createdAt'>>,
) {
  try {
    const advance: Advance = yield call([AdvanceDB, 'add'], action.payload);
    yield put(addAdvanceSuccess(advance));
  } catch (e: any) {
    yield put(addAdvanceFailure(e?.message ?? 'Failed to add advance'));
  }
}

function* handleDeleteAdvance(action: PayloadAction<string>) {
  try {
    yield call([AdvanceDB, 'delete'], action.payload);
    yield put(deleteAdvanceSuccess(action.payload));
  } catch (e: any) {
    yield put(deleteAdvanceFailure(e?.message ?? 'Failed to delete advance'));
  }
}

export function* advanceSaga() {
  yield takeLatest(fetchAdvancesRequest.type, handleFetchAdvances);
  yield takeEvery(addAdvanceRequest.type,     handleAddAdvance);
  yield takeEvery(deleteAdvanceRequest.type,  handleDeleteAdvance);
}
