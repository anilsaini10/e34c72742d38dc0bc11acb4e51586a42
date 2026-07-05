// ─────────────────────────────────────────────────────────────
// Firebase is initialized via @react-native-firebase/app
// Add your google-services.json (Android) and GoogleService-Info.plist (iOS)
// ─────────────────────────────────────────────────────────────

import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export { firestore, auth };

// ── Collection names ──────────────────────────────────────────
export const COLLECTIONS = {
  USERS:       'users',
  OWNERS:      'owners',
  STAFF:       'staff',
  SITES:       'sites',
  ATTENDANCE:  'attendance',
  SALARY:      'salary',
  ADVANCES:    'advances',
} as const;

// ── Firestore helpers ─────────────────────────────────────────
export const db = {
  users:      () => firestore().collection(COLLECTIONS.USERS),
  owners:     () => firestore().collection(COLLECTIONS.OWNERS),
  staff:      () => firestore().collection(COLLECTIONS.STAFF),
  sites:      () => firestore().collection(COLLECTIONS.SITES),
  attendance: () => firestore().collection(COLLECTIONS.ATTENDANCE),
  salary:     () => firestore().collection(COLLECTIONS.SALARY),
  advances:   () => firestore().collection(COLLECTIONS.ADVANCES),
};

// ── Timestamp ─────────────────────────────────────────────────
export const serverTimestamp = () => firestore.FieldValue.serverTimestamp();
export const now = () => new Date().toISOString();
