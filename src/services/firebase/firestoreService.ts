import { db, now } from '../../config/firebase';
import { generateJoinCode } from '../../utils/helpers';
import {
  Owner, StaffMember, RegisterOwnerPayload, JoinWithCodePayload,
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

// ── Get Owner's Staff List ────────────────────────────────────
export const getOwnerStaff = async (ownerId: string): Promise<StaffMember[]> => {
  const snap = await db.staff()
    .where('ownerId', '==', ownerId)
    .where('isActive', '==', true)
    .get();
    console.log('snap => ', snap)
  return snap.docs.map(d => d.data() as StaffMember);
};

// ── Mark Attendance ───────────────────────────────────────────
export const markAttendance = async (records: {
  staffId: string;
  ownerId: string;
  date:    string;
  status:  string;
  siteId?: string;
  notes?:  string;
  markedBy: string;
}[]): Promise<void> => {
  const batch = db.attendance()?.firestore?.batch();
  records.forEach(r => {
    const docId = `${r.staffId}_${r.date}`;
    const ref   = db.attendance().doc(docId);
    batch.set(ref, { ...r, id: docId, createdAt: now() }, { merge: true });
  });
  await batch.commit();
};

// ── Get Attendance For Date Range ─────────────────────────────
export const getAttendance = async (
  ownerId: string,
  startDate: string,
  endDate: string,
): Promise<any[]> => {
  const snap = await db.attendance()
    .where('ownerId', '==', ownerId)
    .where('date', '>=', startDate)
    .where('date', '<=', endDate)
    .get();
  return snap.docs.map(d => d.data());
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
