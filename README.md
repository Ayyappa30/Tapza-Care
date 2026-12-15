# Tapza Care — Patient App Slice

A calm, remote-config-driven React Native (Expo SDK 58 + Strict TypeScript) patient app slice for **Tapza Clinic**, designed for Indian patients and families (including older adults and Telugu/Hindi speakers) on mid-range Android devices.

---

## Features Implemented

### 1. Zepto-Style Config-Driven Home (`GET /config`)
- **Runtime Theme & Layout Switching:** Switch between **Normal Day** (`#0F766E` calm clinical teal) and **Sankranti Health Utsav** (`#B45309` warm marigold festival) live from the header pill or Profile screen—updating colors, greeting, tab labels/order, section order, and items with **zero code changes**.
- **Config-Driven Dark Mode:** Both `NORMAL_DAY_CONFIG` and `FESTIVAL_DAY_CONFIG` ship `darkTheme` palettes consumed by `ThemeProvider`, with WCAG AA foreground contrast computed dynamically.
- **Dynamic Bottom Tabs via `expo-router/ui`:** `TabList` renders tabs directly from `LayoutConfig.tabs` in the remote config's order and labels.
- **6 Section Renderers with Distinct Section Bands:**
  - `hero_banner` (scroll parallax + greeting + CTA)
  - `quick_actions` (4 accessible `≥48pt` tiles)
  - `category_chips` (horizontal filter chips syncing live with `service_grid`)
  - `doctor_carousel` (horizontal cards with clinic, ₹ fee, next available slot)
  - `offer_strip` (colored offer banner)
  - `service_grid` (2/3-column responsive cards with ₹ formatting, badges, and empty filter state)
- **Resilient Fallback:** Unknown `section.type` values validate cleanly and render `null` without crashing.

### 2. Booking Flow (`GET /doctors`, `GET /slots`, `POST /bookings`)
- 7-day horizontal date strip + clinic slots grid with loading skeleton, empty state (e.g., Sunday pediatric closure), and retryable error state.
- **Gesture-Driven Bottom Sheet:** Swipe-to-dismiss pan gesture (`react-native-gesture-handler` v3 + `react-native-reanimated` 4 + `react-native-worklets`).
- **Optimistic UI & Reconciliation:** Confirming a slot immediately shows a custom `react-native-svg` + Reanimated animated checkmark, then reconciles against `POST /bookings` (`201 Created` or `409 Conflict` rollback with slot refresh).
- **Offline Booking Queue:** Bookings placed while Offline Mode is active save as `pending_sync` and auto-sync when connectivity returns.

### 3. Prescriptions & Medicine Reminders (`GET /prescriptions`)
- Realistic Hyderabad & Vijayawada clinic prescriptions (`Dr. Kavitha Rao`, `Dr. Srinivas Reddy`, `Dr. Ananya Sharma`).
- Detail view grouping medicines into **Morning / Afternoon / Night** schedules with persistent `AsyncStorage` **Mark Taken** toggles and haptic feedback.
- Local scheduled daily reminders (`expo-notifications` with Android notification channel) + 5-second test notification trigger.

### 4. Resilience, Localization & Bonus Capabilities
- **Network Chaos Controls (Profile Tab):** Adjust simulated latency (`0ms`–`3000ms`), force API `503` failures, toggle Offline Mode, simulate empty lists, or force a `409 Conflict` on the next booking.
- **Last-Good Config Cache:** Validated `LayoutConfig` is cached in `AsyncStorage` so failed `/config` fetches keep the app usable with a non-blocking retry banner.
- **i18n (`en` / `te` / `hi`):** English, Telugu (`తెలుగు`), and Hindi (`हिन्दी`) UI translations.
- **In-App Live Config Editor (`/admin`) & Deep Links:** Edit `LayoutConfig` JSON live with schema validation, and test `tapzacare://doctor/doc-2` / `tapzacare://prescription/rx-1`.

---

## How to Run

### Prerequisites
- Node.js `>= 22.13.0` (Expo SDK 58; `.nvmrc` is pinned to `22.19.0` — run `nvm use`)
- Expo Go or Android Emulator / Device

```bash
nvm use
npm install
npx expo start
```

### Verification Commands
```bash
npm run typecheck   # npx tsc --noEmit (Strict TypeScript)
npm run lint        # npx expo lint (ESLint)
npm test            # Jest + React Native Testing Library
```

### Download & Install Android APK
1. Open the [GitHub Releases](https://github.com/Ayyappa30/Tapza-Care/releases) page and download **`app-release.apk`** from the latest release.
2. On your Android device, tap the downloaded `.apk` file (allow **"Install unknown apps"** for your browser/file manager if prompted) and confirm **Install**.
3. Alternatively, install via USB debugging from your laptop:
   ```bash
   adb install android/app/build/outputs/apk/release/app-release.apk
   ```

### Building the Android `.apk` Yourself
Option A — **EAS Build (Cloud, no Android Studio required):**
```bash
npx eas-cli@latest build --platform android --profile preview
```
Option B — **Local Prebuild + Gradle:**
```bash
nvm use
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

---

## Folder Structure & Architecture

We adopted a **Feature-Based Modular Architecture** combined with **Expo Router** (`src/app/`):

```text
src/
├── app/                   # Thin Expo Router route wrappers & dynamic TabList layout
├── core/
│   ├── api/               # Mock backend (/config, /doctors, /slots, /bookings, /prescriptions)
│   ├── config/            # Runtime LayoutConfig validator + Normal & Festival configs
│   ├── i18n/              # English, Telugu, Hindi translation dictionaries
│   ├── store/             # AppStore state, AsyncStorage cache, offline queue, chaos flags
│   └── theme/             # Config-derived ThemeProvider (zero hard-coded UI tokens)
├── modules/
│   ├── home/              # Zepto-style scroll home, collapsible header & 6 section renderers
│   ├── booking/           # Date strip, gesture bottom sheet, optimistic booking & SVG success
│   ├── prescriptions/     # Morning/Afternoon/Night schedule, dose persistence & reminders
│   └── profile/           # Theme/preset switcher, language toggle, chaos controls & /admin editor
└── shared/
    ├── components/        # AccessibleButton (≥48pt), SkeletonBox, StateNotice
    ├── types/             # Strict domain & LayoutConfig contracts
    └── utils/             # ₹ currency formatter, date helpers, WCAG contrast & icon resolver
```

**Why this structure?**
- **Strict domain isolation:** `src/app/` contains only route definitions (`_layout.tsx`, tabs, dynamic routes), while all business logic, hooks, UI, and tests stay encapsulated inside `src/modules/*`.
- **Zero hard-coded visual tokens:** Every color, spacing step, border radius, and typography size inside components comes from `useTheme()`, derived directly from the active `LayoutConfig`.

---

## What Was Cut & Why
- **Real backend / WhatsApp webhook / Razorpay checkout:** Mocked cleanly behind `src/core/api/mockApi.ts` with realistic Indian clinic data so the assignment's exact endpoint contracts and chaos scenarios can be demonstrated deterministically offline or on-device.
- **Detox/Maestro E2E suite:** Prioritized fast Jest + React Native Testing Library unit/component suites (`validator`, `SectionRenderer`, `bookingState`, `ThemeTokens`, `prescriptions`) for CI reliability within the sprint window.

---

## Honest Time Spent & Demo Artifacts
- **Time Spent:** ~4.0 hours across architecture setup, core theme/config/mock engines, Home/Booking/Prescriptions/Profile modules, real-device Expo Go debugging & refactors, Jest verification, and documentation (detailed breakdown in [`AI_LOG.md`](./AI_LOG.md)).
- **Demo Video & Screenshots:** Real-device screenshots (Normal & Sankranti Festival themes, Dark Mode, Booking flow, Prescriptions & Reminders, Profile/Chaos controls) and the demo walkthrough video are included in [`/docs`](./docs).
