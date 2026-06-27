import { all, fork } from 'redux-saga/effects';
import { authSaga }       from './authSaga';
import { staffSaga }       from './staffSaga';
import { attendanceSaga }  from './attendanceSaga';

export function* rootSaga() {
  yield all([
    fork(authSaga),
    fork(staffSaga),
    fork(attendanceSaga),
  ]);
}
