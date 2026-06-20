# FeildBook — React Native CLI

Attendance & Salary management app for Contractors / Owners and their Labour / Mistri team.

---

## Project Structure

```
src/
├── components/
│   └── common/
│       ├── AppInput.tsx          ← Reusable input field
│       ├── AppModal.tsx          ← Success/Error/Confirm modals
│       ├── AttendanceBadge.tsx   ← Attendance status badges + selector
│       └── GradientButton.tsx    ← Gradient button (all variants)
│
├── config/
│   └── firebase.ts               ← Firebase init + collection helpers
│
├── navigation/
│   ├── AppNavigator.tsx          ← Root navigator (Auth/Owner/Staff)
│   ├── BottomTabBar.tsx          ← Dynamic bottom tab bar
│   └── tabConfig.ts              ← Tab configs per role
│
├── redux/
│   ├── slices/
│   │   ├── authSlice.ts          ← Login/Register/Logout state
│   │   ├── staffSlice.ts         ← Staff list state
│   │   └── attendanceSlice.ts    ← Attendance records state
│   ├── sagas/
│   │   ├── authSaga.ts           ← Firebase auth operations
│   │   └── rootSaga.ts           ← Combines all sagas
│   ├── store/index.ts            ← Redux store + saga middleware
│   └── hooks/index.ts            ← Typed hooks + all selectors
│
├── screens/
│   ├── Auth/
│   │   ├── Login/LoginScreen.tsx
│   │   └── Register/
│   │       ├── RegisterScreen.tsx     ← Owner registration
│   │       └── JoinWithCodeScreen.tsx ← Staff join with 6-digit code
│   ├── Owner/
│   │   ├── Dashboard/OwnerDashboardScreen.tsx
│   │   ├── AddMember/AddMemberScreen.tsx
│   │   ├── Attendance/MarkAttendanceScreen.tsx
│   │   └── Salary/SalaryReportScreen.tsx
│   └── Staff/
│       └── Dashboard/StaffDashboardScreen.tsx
│
├── services/
│   ├── firebase/firestoreService.ts  ← Firestore CRUD operations
│   └── local/mmkvStorage.ts          ← MMKV local storage
│
├── theme/
│   ├── colors.ts      ← All color tokens
│   ├── typography.ts  ← Font sizes, weights, spacing, radius
│   └── index.ts       ← Barrel export
│
├── types/index.ts     ← All TypeScript interfaces + SCREEN_NAMES
│
└── utils/
    ├── dateUtils.ts   ← Date formatting helpers
    └── helpers.ts     ← Currency, WhatsApp share, join code gen
```

---

## Install

```bash
npm install
cd ios && pod install  # iOS only
```

---

## Firebase Setup

1. Create Firebase project → https://console.firebase.google.com
2. Enable **Authentication** → Sign-in method → **Email/Password**
3. Enable **Firestore Database**
4. Download `google-services.json` → place in `android/app/`
5. Download `GoogleService-Info.plist` → place in `ios/ContractorApp/`

---

## How Join Code Works

```
Owner adds staff member
  → 6-digit unique code generated (e.g. 482917)
  → Stored in Firestore under staff.joinCode

Staff opens app → "Join with Code"
  → Enters their phone + code + sets password
  → App finds staff record by code + verifies phone matches
  → Staff logged in → sees their own attendance & salary
```

---

## Run

```bash
# Android
npm run android

# iOS
npm run ios
```

---

## Key Features

- ✅ Owner registers, adds Labour/Mistri with 6-digit code
- ✅ Staff joins with code — sees their own data only
- ✅ Daily attendance marking (Present/Absent/Half Day/Holiday)
- ✅ Weekly salary calculation
- ✅ WhatsApp/SMS share weekly report
- ✅ Offline support via MMKV (pending sync queue)
- ✅ Dynamic bottom tabs per role (Owner 5 tabs, Staff 4 tabs)
- ✅ Firebase Firestore backend
- ✅ Session restore on app restart
