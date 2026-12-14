# AI Engineering Log — Tapza Care

## Entry 1: Stack & Modular Architecture Selection
- **Goal:** Establish a scalable project structure for the 48-hour Tapza Care sprint.
- **Accepted:** Selected Expo (TypeScript) and a **Feature-Based Modular Architecture** (`src/core`, `src/modules/{home,booking,prescriptions,profile}`, `src/shared`, `src/navigation`) so each domain encapsulates its own components, state hooks, screens, and tests.
- **Rejected:** Rejected horizontal type-based folder layering (`src/components`, `src/hooks`, `src/screens`) to prevent cross-feature coupling and make live code modifications easier during review.
