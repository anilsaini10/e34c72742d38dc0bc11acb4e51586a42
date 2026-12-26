import { open } from '@op-engineering/op-sqlite';
import { Owner, StaffMember, AttendanceRecord, Advance, MemberType, PaymentType } from '../../types';

let _db: any = null;

function getDb(): any {
  if (!_db) {
    _db = open({ name: 'fieldbook.db' });
    createTables(_db);
  }
  return _db;
}

function createTables(db: any) {
  db.executeSync(`
    CREATE TABLE IF NOT EXISTS owners (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      companyName TEXT DEFAULT '',
      address TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  db.executeSync(`
    CREATE TABLE IF NOT EXISTS member_types (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL,
      icon TEXT DEFAULT 'hard-hat',
      createdAt TEXT NOT NULL
    )
  `);

  db.executeSync(`
    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      staffType TEXT NOT NULL,
      joinCode TEXT DEFAULT '',
      ownerId TEXT NOT NULL,
      dailyWage REAL NOT NULL,
      weeklyOffDay INTEGER DEFAULT 0,
      isActive INTEGER DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  db.executeSync(`
    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      staffId TEXT NOT NULL,
      ownerId TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      markedBy TEXT NOT NULL,
      siteId TEXT,
      notes TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  db.executeSync(`
    CREATE TABLE IF NOT EXISTS advances (
      id TEXT PRIMARY KEY,
      ownerId TEXT NOT NULL,
      staffId TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      weekStart TEXT NOT NULL,
      note TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    )
  `);

  // migrations
  migrateSchema(db);

  seedDefaultMemberTypes(db);
}

function migrateSchema(db: any) {
  const cols = (table: string): Set<string> => {
    const { rows } = db.executeSync(`PRAGMA table_info(${table})`);
    return new Set((rows ?? []).map((r: any) => r.name));
  };

  const staffCols = cols('staff');
  if (!staffCols.has('paymentType')) {
    db.executeSync("ALTER TABLE staff ADD COLUMN paymentType TEXT DEFAULT 'daily'");
  }
  if (!staffCols.has('profileImage')) {
    db.executeSync("ALTER TABLE staff ADD COLUMN profileImage TEXT DEFAULT ''");
  }
  if (!staffCols.has('joinCode')) {
    db.executeSync("ALTER TABLE staff ADD COLUMN joinCode TEXT DEFAULT ''");
  }

  const ownerCols = cols('owners');
  if (!ownerCols.has('profileImage')) {
    db.executeSync("ALTER TABLE owners ADD COLUMN profileImage TEXT DEFAULT ''");
  }
}

function seedDefaultMemberTypes(db: any) {
  const { rows } = db.executeSync('SELECT COUNT(*) as cnt FROM member_types');
  if (rows && rows.length > 0 && (rows[0] as any).cnt > 0) return;

  const ts = new Date().toISOString();
  const defaults = [
    { id: 'labour',     name: 'labour',     label: 'Labour',     icon: 'hard-hat' },
    { id: 'mistri',     name: 'mistri',     label: 'Mistri',     icon: 'hammer' },
    { id: 'supervisor', name: 'supervisor', label: 'Supervisor', icon: 'clipboard-list' },
  ];
  for (const t of defaults) {
    db.executeSync(
      'INSERT OR IGNORE INTO member_types (id, name, label, icon, createdAt) VALUES (?, ?, ?, ?, ?)',
      [t.id, t.name, t.label, t.icon, ts],
    );
  }
}

function uid(): string {
  return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function now(): string {
  return new Date().toISOString();
}

// ── Owner ────────────────────────────────────────────────────

export const OwnerDB = {
  get(): Owner | null {
    const { rows } = getDb().executeSync('SELECT * FROM owners LIMIT 1');
    if (!rows || rows.length === 0) return null;
    const r = rows[0] as any;
    return { ...r, role: 'owner', profileImage: r.profileImage ?? '' } as Owner;
  },

  create(data: { name: string; phone?: string; email?: string; companyName?: string; address?: string }): Owner {
    const id = uid();
    const ts = now();
    const owner: Owner = {
      id,
      name: data.name,
      phone: data.phone ?? '',
      email: data.email ?? '',
      role: 'owner',
      companyName: data.companyName ?? '',
      address: data.address ?? '',
      createdAt: ts,
      updatedAt: ts,
    };
    getDb().executeSync(
      'INSERT INTO owners (id, name, phone, email, companyName, address, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [owner.id, owner.name, owner.phone, owner.email ?? '', owner.companyName ?? '', owner.address ?? '', ts, ts],
    );
    return owner;
  },

  update(id: string, updates: Partial<Pick<Owner, 'name' | 'phone' | 'email' | 'companyName' | 'address' | 'profileImage'>>): Owner {
    const ts = now();
    const fields: string[] = [];
    const values: any[] = [];
    for (const [k, v] of Object.entries(updates)) {
      if (v !== undefined) { fields.push(`${k} = ?`); values.push(v); }
    }
    fields.push('updatedAt = ?');
    values.push(ts);
    values.push(id);
    getDb().executeSync(`UPDATE owners SET ${fields.join(', ')} WHERE id = ?`, values);
    return OwnerDB.get()!;
  },
};

// ── Member Types ─────────────────────────────────────────────

export const MemberTypeDB = {
  getAll(): MemberType[] {
    const { rows } = getDb().executeSync('SELECT * FROM member_types ORDER BY createdAt');
    return (rows ?? []) as MemberType[];
  },

  create(data: { name: string; label: string; icon?: string }): MemberType {
    const id = uid();
    const ts = now();
    const mt: MemberType = {
      id,
      name: data.name.toLowerCase().replace(/\s+/g, '_'),
      label: data.label,
      icon: data.icon ?? 'hard-hat',
      createdAt: ts,
    };
    getDb().executeSync(
      'INSERT INTO member_types (id, name, label, icon, createdAt) VALUES (?, ?, ?, ?, ?)',
      [mt.id, mt.name, mt.label, mt.icon, ts],
    );
    return mt;
  },

  delete(id: string): void {
    getDb().executeSync('DELETE FROM member_types WHERE id = ?', [id]);
  },
};

// ── Staff ────────────────────────────────────────────────────

export const StaffDB = {
  getByOwner(ownerId: string): StaffMember[] {
    const { rows } = getDb().executeSync(
      'SELECT * FROM staff WHERE ownerId = ? AND isActive = 1 ORDER BY createdAt',
      [ownerId],
    );
    return (rows ?? []).map((r: any) => ({
      ...r,
      role: 'staff' as const,
      isActive: r.isActive === 1,
      dailyWage: Number(r.dailyWage),
      paymentType: (r.paymentType ?? 'daily') as PaymentType,
      weeklyOffDay: Number(r.weeklyOffDay),
      profileImage: r.profileImage ?? '',
    }));
  },

  add(ownerId: string, data: {
    name: string; phone?: string; email?: string; staffType: string;
    dailyWage: number; paymentType?: PaymentType; weeklyOffDay?: number;
  }): StaffMember {
    const id = uid();
    const ts = now();
    const payType = data.paymentType ?? 'daily';
    const member: StaffMember = {
      id,
      name: data.name,
      phone: data.phone ?? '',
      email: data.email ?? '',
      role: 'staff',
      staffType: data.staffType as any,
      ownerId,
      dailyWage: data.dailyWage,
      paymentType: payType,
      weeklyOffDay: data.weeklyOffDay ?? 0,
      isActive: true,
      createdAt: ts,
      updatedAt: ts,
    };
    getDb().executeSync(
      `INSERT INTO staff (id, name, phone, email, staffType, ownerId, dailyWage, paymentType, weeklyOffDay, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [id, member.name, member.phone, member.email ?? '', member.staffType,
       ownerId, member.dailyWage, payType, member.weeklyOffDay, ts, ts],
    );
    return member;
  },

  update(memberId: string, updates: Partial<Pick<StaffMember, 'name' | 'phone' | 'email' | 'staffType' | 'dailyWage' | 'paymentType' | 'weeklyOffDay' | 'isActive' | 'profileImage'>>): StaffMember {
    const ts = now();
    const fields: string[] = [];
    const values: any[] = [];
    for (const [k, v] of Object.entries(updates)) {
      if (v !== undefined) {
        fields.push(`${k} = ?`);
        values.push(k === 'isActive' ? (v ? 1 : 0) : v);
      }
    }
    fields.push('updatedAt = ?');
    values.push(ts);
    values.push(memberId);
    getDb().executeSync(`UPDATE staff SET ${fields.join(', ')} WHERE id = ?`, values);

    const { rows } = getDb().executeSync('SELECT * FROM staff WHERE id = ?', [memberId]);
    const r = (rows ?? [])[0] as any;
    return {
      ...r,
      role: 'staff' as const,
      isActive: r.isActive === 1,
      dailyWage: Number(r.dailyWage),
      paymentType: (r.paymentType ?? 'daily') as PaymentType,
      weeklyOffDay: Number(r.weeklyOffDay),
      profileImage: r.profileImage ?? '',
    };
  },

  delete(staffId: string): void {
    const db = getDb();
    db.executeSync('DELETE FROM staff WHERE id = ?', [staffId]);
    db.executeSync('DELETE FROM attendance WHERE staffId = ?', [staffId]);
    db.executeSync('DELETE FROM advances WHERE staffId = ?', [staffId]);
  },
};

// ── Attendance ───────────────────────────────────────────────

export const AttendanceDB = {
  getByOwner(ownerId: string, startDate: string, endDate: string): AttendanceRecord[] {
    const { rows } = getDb().executeSync(
      'SELECT * FROM attendance WHERE ownerId = ? AND date >= ? AND date <= ? ORDER BY date DESC',
      [ownerId, startDate, endDate],
    );
    return (rows ?? []) as AttendanceRecord[];
  },

  getByStaff(staffId: string, startDate: string, endDate: string): AttendanceRecord[] {
    const { rows } = getDb().executeSync(
      'SELECT * FROM attendance WHERE staffId = ? AND date >= ? AND date <= ? ORDER BY date DESC',
      [staffId, startDate, endDate],
    );
    return (rows ?? []) as AttendanceRecord[];
  },

  markBatch(records: {
    staffId: string; ownerId: string; date: string;
    status: string; markedBy: string; siteId?: string; notes?: string;
  }[]): AttendanceRecord[] {
    const db = getDb();
    const ts = now();
    const result: AttendanceRecord[] = [];

    for (const r of records) {
      const docId = `${r.staffId}_${r.date}`;
      db.executeSync(
        `INSERT OR REPLACE INTO attendance (id, staffId, ownerId, date, status, markedBy, siteId, notes, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [docId, r.staffId, r.ownerId, r.date, r.status, r.markedBy, r.siteId ?? null, r.notes ?? '', ts, ts],
      );
      result.push({
        id: docId,
        staffId: r.staffId,
        ownerId: r.ownerId,
        date: r.date,
        status: r.status as any,
        markedBy: r.markedBy,
        siteId: r.siteId,
        notes: r.notes,
        createdAt: ts,
      });
    }
    return result;
  },
};

// ── Advances ─────────────────────────────────────────────────

export const AdvanceDB = {
  getByOwnerWeek(ownerId: string, weekStart: string): Advance[] {
    const { rows } = getDb().executeSync(
      'SELECT * FROM advances WHERE ownerId = ? AND weekStart = ? ORDER BY date',
      [ownerId, weekStart],
    );
    return (rows ?? []).map((r: any) => ({ ...r, amount: Number(r.amount) }));
  },

  add(data: Omit<Advance, 'id' | 'createdAt'>): Advance {
    const id = uid();
    const ts = now();
    const advance: Advance = { ...data, id, createdAt: ts };
    getDb().executeSync(
      'INSERT INTO advances (id, ownerId, staffId, amount, date, weekStart, note, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, data.ownerId, data.staffId, data.amount, data.date, data.weekStart, data.note ?? '', ts],
    );
    return advance;
  },

  delete(id: string): void {
    getDb().executeSync('DELETE FROM advances WHERE id = ?', [id]);
  },
};

// ── Local Seed Data (2 months) ──────────────────────────────

function fmtDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const SEED_STAFF = [
  { name: 'Ramesh Kumar',   staffType: 'labour',     dailyWage: 600,   paymentType: 'daily' as PaymentType },
  { name: 'Suresh Yadav',   staffType: 'mistri',     dailyWage: 5400,  paymentType: 'weekly' as PaymentType },
  { name: 'Mukesh Singh',   staffType: 'labour',     dailyWage: 14300, paymentType: 'monthly' as PaymentType },
  { name: 'Dinesh Sharma',  staffType: 'supervisor', dailyWage: 800,   paymentType: 'daily' as PaymentType },
];

const SEED_STATUSES: Array<'present' | 'half_day' | 'absent' | 'holiday' | 'overtime'> =
  ['present', 'present', 'present', 'present', 'half_day', 'absent', 'holiday', 'present', 'overtime', 'present'];

export function seedLocalData(ownerId: string): { staffCount: number; attendanceCount: number; advanceCount: number } {
  const db = getDb();
  const ts = now();

  const { rows: existingStaff } = db.executeSync('SELECT COUNT(*) as cnt FROM staff WHERE ownerId = ?', [ownerId]);
  if (existingStaff?.[0] && (existingStaff[0] as any).cnt > 0) {
    return { staffCount: 0, attendanceCount: 0, advanceCount: 0 };
  }

  const staffIds: string[] = [];

  for (const s of SEED_STAFF) {
    const id = uid();
    db.executeSync(
      `INSERT INTO staff (id, name, phone, email, staffType, ownerId, dailyWage, paymentType, weeklyOffDay, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?)`,
      [id, s.name, '', '', s.staffType, ownerId, s.dailyWage, s.paymentType, ts, ts],
    );
    staffIds.push(id);
  }

  const today = new Date();
  let attCount = 0;

  for (let monthOff = -2; monthOff <= 0; monthOff++) {
    const target = new Date(today.getFullYear(), today.getMonth() + monthOff, 1);
    const year = target.getFullYear();
    const month = target.getMonth();
    const endDay = monthOff === 0
      ? today.getDate()
      : new Date(year, month + 1, 0).getDate();

    for (let day = 1; day <= endDay; day++) {
      const d = new Date(year, month, day);
      if (d.getDay() === 0) continue;
      const dateStr = fmtDate(d);

      for (let si = 0; si < staffIds.length; si++) {
        const seed = (day * 7 + si * 13 + month * 3) % SEED_STATUSES.length;
        const status = SEED_STATUSES[seed];
        const docId = `${staffIds[si]}_${dateStr}`;

        db.executeSync(
          `INSERT OR REPLACE INTO attendance (id, staffId, ownerId, date, status, markedBy, siteId, notes, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [docId, staffIds[si], ownerId, dateStr, status, ownerId, null, '', ts, ts],
        );
        attCount++;
      }
    }
  }

  let advCount = 0;
  const getMonday = (d: Date) => {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.getFullYear(), d.getMonth(), diff);
  };
  const thisMonday = getMonday(today);
  const lastMonday = new Date(thisMonday);
  lastMonday.setDate(lastMonday.getDate() - 7);

  for (let si = 0; si < staffIds.length; si++) {
    for (const ws of [fmtDate(thisMonday), fmtDate(lastMonday)]) {
      const amount = (si + 1) * 200 + Math.floor(Math.random() * 300);
      const advDate = new Date(ws);
      advDate.setDate(advDate.getDate() + 2);
      const id = uid();
      db.executeSync(
        'INSERT INTO advances (id, ownerId, staffId, amount, date, weekStart, note, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [id, ownerId, staffIds[si], amount, fmtDate(advDate), ws, si % 2 === 0 ? 'chai paani' : 'travel', ts],
      );
      advCount++;
    }
  }

  return { staffCount: staffIds.length, attendanceCount: attCount, advanceCount: advCount };
}

export function resetAllExceptOwner(): void {
  const db = getDb();
  db.executeSync('DELETE FROM staff');
  db.executeSync('DELETE FROM attendance');
  db.executeSync('DELETE FROM advances');
  db.executeSync('DELETE FROM member_types');
  seedDefaultMemberTypes(db);
}

export { now };
