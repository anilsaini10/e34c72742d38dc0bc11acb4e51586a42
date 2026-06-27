import { createMMKV } from 'react-native-mmkv';

// ── Instances ─────────────────────────────────────────────────
export const authStorage       = createMMKV({ id: 'auth-storage' });
export const cacheStorage      = createMMKV({ id: 'cache-storage' });
export const pendingStorage    = createMMKV({ id: 'pending-storage' }); // offline queue
export const preferenceStorage = createMMKV({ id: 'pref-storage' });

// ── Auth Storage ──────────────────────────────────────────────
const AUTH_KEYS = {
  USER:         'auth_user',
  ROLE:         'auth_role',
  IS_LOGGED_IN: 'is_logged_in',
  TOKEN:        'auth_token',
} as const;

export const AuthLocalStorage = {
  setUser: <T>(user: T): void =>
    authStorage.set(AUTH_KEYS.USER, JSON.stringify(user)),

  getUser: <T>(): T | null => {
    const data = authStorage.getString(AUTH_KEYS.USER);
    if (!data) return null;
    try { return JSON.parse(data) as T; } catch { return null; }
  },

  setRole: (role: string): void =>
    authStorage.set(AUTH_KEYS.ROLE, role),

  getRole: (): string | undefined =>
    authStorage.getString(AUTH_KEYS.ROLE),

  setLoggedIn: (val: boolean): void =>
    authStorage.set(AUTH_KEYS.IS_LOGGED_IN, val),

  isLoggedIn: (): boolean =>
    authStorage.getBoolean(AUTH_KEYS.IS_LOGGED_IN) ?? false,

  clearAuth: (): void => authStorage.clearAll(),
};

// ── Pending Attendance (offline queue) ───────────────────────
export const PendingStorage = {
  add: (record: object): void => {
    const existing = PendingStorage.getAll();
    existing.push(record);
    pendingStorage.set('queue', JSON.stringify(existing));
  },

  getAll: (): object[] => {
    const data = pendingStorage.getString('queue');
    if (!data) return [];
    try { return JSON.parse(data); } catch { return []; }
  },

  clear: (): void => { pendingStorage.remove('queue'); },

  count: (): number => PendingStorage.getAll().length,
};

// ── Cache Storage ─────────────────────────────────────────────
export const CacheStorage = {
  set: <T>(key: string, value: T, ttlMinutes = 30): void => {
    const expiry = Date.now() + ttlMinutes * 60 * 1000;
    cacheStorage.set(key, JSON.stringify({ value, expiry }));
  },

  get: <T>(key: string): T | null => {
    const data = cacheStorage.getString(key);
    if (!data) return null;
    try {
      const { value, expiry } = JSON.parse(data);
      if (Date.now() > expiry) { cacheStorage.remove(key); return null; }
      return value as T;
    } catch { return null; }
  },

  delete: (key: string): void => { cacheStorage.remove(key); },
  clearAll: (): void => cacheStorage.clearAll(),
};

// ── Preferences ───────────────────────────────────────────────
export const PreferenceStorage = {
  setLanguage: (lang: string): void =>
    preferenceStorage.set('language', lang),
  getLanguage: (): string =>
    preferenceStorage.getString('language') ?? 'en',

  setTheme: (theme: 'light' | 'dark'): void =>
    preferenceStorage.set('theme', theme),
  getTheme: (): 'light' | 'dark' =>
    (preferenceStorage.getString('theme') as 'light' | 'dark') ?? 'light',

  setOnboardingDone: (): void =>
    preferenceStorage.set('onboarding_done', true),
  isOnboardingDone: (): boolean =>
    preferenceStorage.getBoolean('onboarding_done') ?? false,
};
