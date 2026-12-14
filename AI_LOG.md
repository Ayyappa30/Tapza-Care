# AI Engineering Log — Tapza Care

## Entry 1: Stack & Modular Architecture Selection
- **Goal:** Establish a scalable project structure for the 48-hour Tapza Care sprint.
- **Accepted:** Selected Expo (TypeScript) and a **Feature-Based Modular Architecture** (`src/core`, `src/modules/{home,booking,prescriptions,profile}`, `src/shared`) so each domain encapsulates its own components, state hooks, screens, and tests.
- **Rejected:** Rejected horizontal type-based folder layering (`src/components`, `src/hooks`, `src/screens`) to prevent cross-feature coupling and make live code modifications easier during review.

## Entry 2: Expo Router & SDK 58 Toolchain Alignment
- **Goal:** Align navigation with `AGENTS.md` (Expo Router in `src/app/`) and verify SDK 58 / TypeScript 6.0 compatibility.
- **Accepted:** Configured `expo-router` (`main: "expo-router/entry"`, `scheme: "tapzacare"`, `experiments.tsconfigPaths: true`), used `expo-router/ui` (`Tabs`, `TabList`, `TabTrigger`, `TabSlot`) so tab labels and tab order come directly from `LayoutConfig.tabs`, kept `babel.config.js` resolved cleanly via `babel-preset-expo` (which automatically injects `react-native-worklets/plugin` in SDK 58), and removed deprecated `baseUrl` from `tsconfig.json` for TypeScript 6.0 strict mode.
- **Rejected:** Rejected a standalone `src/navigation/` React Navigation setup and manual `react-native-reanimated/plugin` Babel configuration (which duplicates SDK 58's automatic worklets plugin).

## Entry 3: Config-Driven Theme Derivation & Accessibility Contrast
- **Goal:** Enforce zero hard-coded colors, spacing, or font sizes in UI components while supporting Normal, Sankranti Festival, and Dark Mode variants.
- **Accepted:** Built `buildThemeTokens()` in `src/core/theme/tokens.ts` to derive `onPrimary`, `onAccent`, `surfaceAlt`, `border`, and semantic status surfaces algorithmically from `LayoutConfig.theme` (and optional `darkTheme`) using WCAG relative luminance contrast checks (`pickReadableTextColor`), enforcing `≥48pt` minimum interactive targets.
- **Rejected:** Rejected per-component color fallbacks or hard-coded hex strings inside `modules/*` and `shared/components/*`.

## Entry 4: SDK 58 Native APIs (Reanimated 4, RNGH 3, Notifications, RN 0.88)
- **Goal:** Avoid deprecated APIs and React 19 / React Compiler lint pitfalls across animations, gestures, and notifications.
- **Accepted:** Inspected installed `node_modules` definitions directly:
  - Used `usePanGesture` + `GestureDetector` from `react-native-gesture-handler` v3 and `scheduleOnRN` from `react-native-worklets` (instead of deprecated `runOnJS`) with `.get()`/`.set()` on Reanimated `SharedValue`s to satisfy `react-hooks/immutability`.
  - Used `SchedulableTriggerInputTypes.DAILY` + explicit Android `setNotificationChannelAsync` in `expo-notifications`, and `shouldShowBanner`/`shouldShowList` instead of deprecated `shouldShowAlert`.
  - Updated `StyleSheet.absoluteFill` and removed `useRef` render mutations / synchronous `setState` in `useEffect` for React Native 0.88.2 and ESLint React Compiler rules.
- **Rejected:** Rejected copying older Reanimated 2/3 `runOnJS` + `Gesture.Pan()` snippets or Expo SDK <53 notification triggers from memory.

## Entry 5: Optimistic Booking Reconciliation & Verification
- **Goal:** Ensure booking confirmation feels instant while cleanly recovering from `409 Conflict` and offline network states.
- **Accepted:** Separated pure booking state transitions (`src/modules/booking/hooks/bookingState.ts`) from UI hooks so optimistic insertion, `201 Created` ID reconciliation, `409 Conflict` rollback, and `pending_sync` offline queuing are unit-tested alongside `validateLayoutConfig` and `SectionRenderer`.
- **Rejected:** Rejected blocking the booking sheet on a spinner before displaying feedback, or skipping rollback tests.
