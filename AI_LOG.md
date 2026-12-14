# AI Engineering Log — Tapza Care

## Entry 1: Stack & Modular Architecture Selection
- **Goal:** Establish a scalable project structure for the 48-hour Tapza Care sprint.
- **Accepted:** Selected Expo (TypeScript) and a **Feature-Based Modular Architecture** (`src/core`, `src/modules/{home,booking,prescriptions,profile}`, `src/shared`) so each domain encapsulates its own components, state hooks, screens, and tests.
- **Rejected:** Rejected horizontal type-based folder layering (`src/components`, `src/hooks`, `src/screens`) to prevent cross-feature coupling and make live code modifications easier during review.

## Entry 2: Expo Router & SDK 58 Toolchain Alignment
- **Goal:** Align navigation with `AGENTS.md` (Expo Router in `src/app/`) and verify SDK 58 / TypeScript 6.0 compatibility.
- **Accepted:** Configured `expo-router` (`main: "expo-router/entry"`, `scheme: "tapzacare"`, `experiments.tsconfigPaths: true`), kept `babel.config.js` minimal with `babel-preset-expo` (which automatically injects `react-native-worklets/plugin` in SDK 58), and removed deprecated `baseUrl` from `tsconfig.json` for TypeScript 6.0 strict mode.
- **Rejected:** Rejected a standalone `src/navigation/` React Navigation setup and manual `react-native-reanimated/plugin` Babel configuration (which duplicates SDK 58's automatic worklets plugin).
