import { all, fork } from 'redux-saga/effects';
import { authSaga }       from './authSaga';
import { staffSaga }      from './staffSaga';
import { attendanceSaga } from './attendanceSaga';
import { advanceSaga }    from './advanceSaga';

export function* rootSaga() {
  yield all([
    fork(authSaga),
    fork(staffSaga),
    fork(attendanceSaga),
    fork(advanceSaga),
  ]);
}
