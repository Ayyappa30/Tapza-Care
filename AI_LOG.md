# AI Engineering Log — Tapza Care

This log captures the key prompts, architectural decisions, rejected alternatives, real-device fixes, and honest effort spent across the Tapza Care sprint.

---

## Decision Log

### Entry 1: Stack & Modular Architecture Selection
- **Prompt / Goal:** Establish a scalable project structure for the 48-hour Tapza Care sprint targeting mid-range Android devices.
- **Accepted:** Selected **Expo (Managed + Prebuild) + Strict TypeScript** and a **Feature-Based Modular Architecture** (`src/core`, `src/modules/{home,booking,prescriptions,profile}`, `src/shared`) so each domain encapsulates its own components, hooks, screens, and tests.
- **Rejected:** Rejected horizontal type-based folder layering (`src/components`, `src/hooks`, `src/screens`) to prevent cross-feature coupling and make live code modifications easier during review.

### Entry 2: Expo Router & SDK 58 Toolchain Alignment
- **Prompt / Goal:** *"please do go with expo router"* — align navigation with `AGENTS.md` (`src/app/`) while keeping bottom tabs driven by `LayoutConfig.tabs`.
- **Accepted:** Configured `expo-router` (`main: "expo-router/entry"`, `scheme: "tapzacare"`, `experiments.tsconfigPaths: true`), used `expo-router/ui` (`Tabs`, `TabList`, `TabTrigger`, `TabSlot`) so tab labels, icons, and tab order update live from `GET /config`, resolved `babel-preset-expo` in `babel.config.js` (which automatically wires `react-native-worklets/plugin` in SDK 58), removed deprecated `baseUrl` from `tsconfig.json` for TypeScript 6.0 strict mode, and pinned Node `22.19.0` in `.nvmrc` for Metro (`Promise.withResolvers`).
- **Rejected:** Rejected a standalone `src/navigation/` React Navigation setup and manual `react-native-reanimated/plugin` Babel configuration (which duplicates SDK 58's automatic worklets plugin).

### Entry 3: Config-Driven Theme Derivation & Accessibility Contrast
- **Prompt / Goal:** Enforce zero hard-coded colors, spacing, or font sizes in UI components while supporting Normal Day, Sankranti Festival, and Dark Mode variants.
- **Accepted:** Built `buildThemeTokens()` in `src/core/theme/tokens.ts` to derive `onPrimary`, `onAccent`, `surfaceAlt`, `border`, and semantic status surfaces algorithmically from `LayoutConfig.theme` (and optional `darkTheme`) using WCAG relative luminance contrast checks (`pickReadableTextColor`), enforcing `≥48pt` minimum touch targets and OS font scaling.
- **Rejected:** Rejected per-component color fallbacks or hard-coded hex strings inside `src/modules/*`, `src/shared/components/*`, and `src/app/*`.

### Entry 4: SDK 58 Native APIs (Reanimated 4, RNGH 3, Notifications, RN 0.88)
- **Prompt / Goal:** Avoid deprecated APIs and React 19 / React Compiler lint violations across animations, gestures, and notifications.
- **Accepted:** Inspected installed `node_modules` definitions directly:
  - Used `usePanGesture` + `GestureDetector` from `react-native-gesture-handler` v3 and `scheduleOnRN` from `react-native-worklets` (instead of deprecated `runOnJS`) with `.get()`/`.set()` on Reanimated `SharedValue`s to satisfy `react-hooks/immutability`.
  - Used `SchedulableTriggerInputTypes.DAILY` + explicit Android `setNotificationChannelAsync` in `expo-notifications`, and `shouldShowBanner`/`shouldShowList` instead of deprecated `shouldShowAlert`.
  - Updated `StyleSheet.absoluteFill` and removed `useRef` render mutations / synchronous `setState` in `useEffect` for React Native 0.88.2 and ESLint React Compiler rules.
- **Rejected:** Rejected copying older Reanimated 2/3 `runOnJS` + `Gesture.Pan()` snippets or Expo SDK <53 notification triggers from memory.

### Entry 5: Optimistic Booking Reconciliation & Automated Verification
- **Prompt / Goal:** Ensure booking confirmation feels instant while cleanly recovering from `409 Conflict` and offline network states.
- **Accepted:** Separated pure booking state transitions (`src/modules/booking/hooks/bookingState.ts`) from UI hooks so optimistic insertion, `201 Created` ID reconciliation, `409 Conflict` rollback, and `pending_sync` offline queuing are unit-tested alongside `validateLayoutConfig`, `buildThemeTokens`, `SectionRenderer`, and `usePrescriptions`.
- **Rejected:** Rejected blocking the booking sheet on a spinner before displaying feedback, or skipping rollback tests.

### Entry 6: On-Device Expo Go Fixes (Notifications NPE & Deep Linking)
- **Prompt / Goal:** Resolve Android Expo Go runtime rejections on startup (`setNotificationChannelAsync` `NullPointerException`) and deep-link buttons (`tapzacare://` not registered in Expo Go).
- **Accepted:** Wrapped `setNotificationHandler` and `setNotificationChannelAsync` in `try/catch` inside `configureMedicineNotifications()` with a `channelReady` flag so Expo Go Android falls back to the default channel while `.apk` builds still configure `medicine-reminders`. Updated `ProfileScreen` to generate deep-link URIs via `ExpoLinking.createURL()` (`exp://.../--/...` in Expo Go, `tapzacare://...` in APK) with `canOpenURL` + `router.push` fallback.
- **Rejected:** Rejected removing local notifications or hard-coding `exp://` URLs (which would break standalone `.apk` deep linking).

### Entry 7: Real-World Booking UX (Doctor Switcher & Past-Slot Cutoff)
- **Prompt / Goal:** *"need an option to change the doctor"* on the appointment screen and *"can able to select the past times and if 6:30 passed the date also no need to show or disable"*.
- **Accepted:** Added an inline **Choose Doctor** horizontal selector in `BookingScreen` backed by `activeDoctorId` in `useBookingFlow` that swaps the doctor card and reloads slots live. Added `isSlotInPast()` and `hasClinicDayEnded()` (`18:30` cutoff) in `src/shared/utils/formatters.ts` and `buildSlotsForDoctorAndDate()` so expired time slots on today are filtered out and today is omitted from the date strip after `6:30 PM`.
- **Rejected:** Rejected keeping past slots visible as disabled cards or leaving today selected after clinic hours with an empty slot grid.

### Entry 8: Reliable Android Haptics
- **Prompt / Goal:** *"vibration is not happening"* on tab presses (`Haptics.selectionAsync()`).
- **Accepted:** Inspected `expo-haptics` Android implementation (`HapticsTypes.kt`), where `selectionAsync()` uses `Vibrator` amplitude `30/255` (~11.7%), which is below motor spin-up on many mid-range Android devices. Created `src/shared/utils/haptics.ts` using `Haptics.performAndroidHapticsAsync(...)` (`Virtual_Key`, `Context_Click`, `Confirm`/`Reject` on API 30+, `Long_Press` fallback on older Android) with iOS `selectionAsync`/`impactAsync`/`notificationAsync`.
- **Rejected:** Rejected `Vibration.vibrate()` raw millisecond buzzes everywhere in favor of OS-calibrated `performAndroidHapticsAsync`.

### Entry 9: Functional Mock Backend Refactor
- **Prompt / Goal:** *"why this is class component any specific reason? can we go with function?"*
- **Accepted:** Refactored `MockBackend` in `src/core/api/mockApi.ts` from a TypeScript class into a closure-based factory function `createMockBackend()` keeping `controls`, `bookedSlotIds`, and `customConfigOverride` private in closure scope without `this` binding pitfalls, while retaining `ApiError extends Error` for `instanceof ApiError` checks.
- **Rejected:** Rejected exporting mutable module-level variables directly without closure encapsulation.

---

## Time & Effort Breakdown

| Phase | Dates (IST) | Focus & Deliverables | Estimated Effort |
| :--- | :--- | :--- | :---: |
| **1. Planning & Scaffolding** | Dec 14, 19:54 – 20:25 | Expo SDK 58 setup, Expo Router alignment, strict TypeScript & ESLint configuration, modular folder structure | **0.5 hrs** |
| **2. Core Engines** | Dec 14, 20:25 – 20:29 | `LayoutConfig` validator, Normal & Sankranti Festival configs, WCAG contrast theme engine, functional mock API, `AsyncStorage` cache & `en`/`te`/`hi` i18n | **0.75 hrs** |
| **3. Feature Verticals** | Dec 14, 20:29 – 20:38 | Zepto-style Home + 6 sections + parallax, gesture bottom sheet + optimistic booking + SVG success, prescriptions schedule + local reminders, Profile chaos controls & `/admin` JSON editor | **1.25 hrs** |
| **4. Testing & Tooling** | Dec 14, 20:38 – 21:15 | 5 Jest + RNTL test suites (17 tests), Jest Reanimated/Worklets mocks, `.nvmrc` Node 22 pin, `eas.json` & `README.md` | **0.5 hrs** |
| **5. Device Debugging & Refactors** | Dec 14 21:15 – Dec 15 11:50 | Expo Go notification channel & deep-link fixes, Booking doctor switcher & post-`18:30` past-slot filtering, Android `performAndroidHapticsAsync` fix, `createMockBackend()` functional refactor & verification | **1.0 hr** |
| **Total Engineering Effort** | — | **15+ incremental commits, zero lint/TS errors, 17/17 tests passing** | **~4.0 hrs** |
