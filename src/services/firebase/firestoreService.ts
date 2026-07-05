import { db, now, firestore } from '../../config/firebase';
import { generateJoinCode } from '../../utils/helpers';
import {
  Owner, StaffMember, RegisterOwnerPayload, JoinWithCodePayload, Advance,
} from '../../types';

// ── Register Owner ────────────────────────────────────────────
export const registerOwner = async (
  uid: string,
  payload: RegisterOwnerPayload,
): Promise<Owner> => {
  const owner: Owner = {
    id:          uid,
    name:        payload.name,
    phone:       payload.phone,
    role:        'owner',
    companyName: payload.companyName ?? '',
    createdAt:   now(),
    updatedAt:   now(),
  };
  await db.users().doc(uid).set(owner);
  await db.owners().doc(uid).set(owner);
  return owner;
};

// ── Get User By UID ───────────────────────────────────────────
export const getUserByUid = async (uid: string): Promise<Owner | StaffMember | null> => {
  const doc = await db.users().doc(uid).get();
  if (!doc.exists) return null;
  return doc.data() as Owner | StaffMember;
};

// ── Add Staff Member ──────────────────────────────────────────
export const addStaffMember = async (
  ownerId: string,
  data: Omit<StaffMember, 'id' | 'joinCode' | 'createdAt' | 'updatedAt'>,
): Promise<StaffMember> => {
  const joinCode = generateJoinCode();
  const ref      = db.staff().doc();

  const member: StaffMember = {
    ...data,
    id:        ref.id,
    ownerId,
    joinCode,
    role:      'staff',
    isActive:  true,
    createdAt: now(),
    updatedAt: now(),
  };

  await ref.set(member);
  return member;
};

// ── Find Staff By Join Code ───────────────────────────────────
export const findStaffByJoinCode = async (
  joinCode: string,
): Promise<StaffMember | null> => {
  const snap = await db.staff()
    .where('joinCode', '==', joinCode)
    .where('isActive', '==', true)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0].data() as StaffMember;
};

// ── Delete Staff Member (all data) ───────────────────────────
// Deletes: staff doc, users doc (login blocked), all attendance records.
// Firebase Auth account cannot be deleted client-side; removing the users/
// doc is sufficient — login returns "User not found" and is blocked.
export const deleteStaffMember = async (staffId: string, phone: string): Promise<void> => {
  // Firestore batch supports up to 500 ops — enough for any realistic staff record.
  const batch = firestore().batch();

  // 1. Staff record
  batch.delete(db.staff().doc(staffId));

  // 2. users/ entry (linked during join — keyed by Firebase UID, found by phone)
  const userSnap = await db.users()
    .where('phone', '==', phone)
    .where('role', '==', 'staff')
    .get();
  userSnap.docs.forEach(d => batch.delete(d.ref));

  // 3. All attendance records for this staff member
  const attSnap = await db.attendance()
    .where('staffId', '==', staffId)
    .get();
  attSnap.docs.forEach(d => batch.delete(d.ref));

  await batch.commit();
};

// ── Link Staff Member to Firebase UID ────────────────────────
// Called once after the staff's first "Join with Code" login.
// Saves staff data into users/{firebaseUid} so getUserByUid works on
// every subsequent normal login. The staffMember.id (staff collection id)
// is preserved so all attendance / salary queries keep working.
export const linkStaffToFirebaseUser = async (
  firebaseUid: string,
  staffMember: StaffMember,
): Promise<void> => {
  await db.users().doc(firebaseUid).set({ ...staffMember });
};

// ── Update Owner Profile ──────────────────────────────────────
export const updateOwnerProfile = async (
  uid: string,
  updates: Partial<Pick<Owner, 'name' | 'email' | 'address' | 'companyName' | 'phone'>>,
): Promise<Owner> => {
  const data: Record<string, any> = { ...updates, updatedAt: now() };
  // Strip undefined so Firestore doesn't complain
  Object.keys(data).forEach(k => { if (data[k] === undefined) delete data[k]; });
  await db.users().doc(uid).update(data);
  await db.owners().doc(uid).update(data);
  const doc = await db.users().doc(uid).get();
  return doc.data() as Owner;
};

// ── Update Staff Member ───────────────────────────────────────
export const updateStaffMember = async (
  memberId: string,
  updates: Partial<Pick<StaffMember, 'name' | 'phone' | 'staffType' | 'dailyWage' | 'weeklyOffDay' | 'isActive' | 'siteId'>>,
): Promise<StaffMember> => {
  const ref  = db.staff().doc(memberId);
  const data = { ...updates, updatedAt: now() };
  await ref.update(data);
  const doc = await ref.get();
  return doc.data() as StaffMember;
};

// ── Get Owner's Staff List ────────────────────────────────────
export const getOwnerStaff = async (ownerId: string): Promise<StaffMember[]> => {
  const snap = await db.staff()
    .where('ownerId', '==', ownerId)
    .get();
  return snap.docs
    .map(d => d.data() as StaffMember)
    .filter(s => s.isActive !== false);
};

// ── Mark Attendance (upsert) ──────────────────────────────────
// Doc ID = staffId_date  →  unique per staff per day.
// merge: true  →  creates the doc if it doesn't exist, updates it if it does.
// No pre-read needed — batch is pure writes, so nothing can block it.
export const markAttendance = async (records: {
  staffId:  string;
  ownerId:  string;
  date:     string;
  status:   string;
  siteId?:  string;
  notes?:   string;
  markedBy: string;
}[]): Promise<void> => {
  const batch     = firestore().batch();
  const timestamp = now();

  records.forEach(r => {
    const docId = `${r.staffId}_${r.date}`;
    const ref   = db.attendance().doc(docId);
    batch.set(
      ref,
      {
        id:        docId,
        staffId:   r.staffId,
        ownerId:   r.ownerId,
        date:      r.date,
        status:    r.status,
        markedBy:  r.markedBy,
        siteId:    r.siteId ?? null,
        notes:     r.notes ?? '',
        updatedAt: timestamp,
        createdAt: timestamp,
      },
      { merge: true },
    );
  });

  await batch.commit();
};

// ── Get Attendance For Date Range ─────────────────────────────
// Fetches by ownerId and filters dates client-side to avoid composite index.
export const getAttendance = async (
  ownerId: string,
  startDate: string,
  endDate: string,
): Promise<any[]> => {
  const snap = await db.attendance()
    .where('ownerId', '==', ownerId)
    .get();
  return snap.docs
    .map(d => d.data())
    .filter((r: any) => r.date >= startDate && r.date <= endDate);
};

// ── Advances ──────────────────────────────────────────────────
export const addAdvance = async (
  data: Omit<Advance, 'id' | 'createdAt'>,
): Promise<Advance> => {
  const ref     = db.advances().doc();
  const advance: Advance = { ...data, id: ref.id, createdAt: now() };
  await ref.set(advance);
  return advance;
};

export const getAdvances = async (
  ownerId: string,
  weekStart: string,
): Promise<Advance[]> => {
  const snap = await db.advances()
    .where('ownerId',   '==', ownerId)
    .where('weekStart', '==', weekStart)
    .get();
  return snap.docs.map(d => d.data() as Advance);
};

export const deleteAdvance = async (id: string): Promise<void> => {
  await db.advances().doc(id).delete();
};

// ── Get Staff Attendance ──────────────────────────────────────
export const getStaffAttendance = async (
  staffId: string,
  startDate: string,
  endDate: string,
): Promise<any[]> => {
  const snap = await db.attendance()
    .where('staffId', '==', staffId)
    .where('date', '>=', startDate)
    .where('date', '<=', endDate)
    .orderBy('date', 'desc')
    .get();
  return snap.docs.map(d => d.data());
};
