import { all, fork } from 'redux-saga/effects';
import { authSaga } from './authSaga';
import { staffSaga } from './staffSaga';

export function* rootSaga() {
  yield all([
    fork(authSaga),
    fork(staffSaga),
  ]);
}
