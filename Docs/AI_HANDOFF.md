# SpeakBuddy — AI Development Handoff

Updated: 2026-11-29  
Repository: buddyforstudydev-art/SpeakBuddy-  
Active branch: feat/android-frontend-foundation

## Read first
1. Docs/Product & Engineering Documentation Pack.md — authoritative product and engineering source.
2. Docs/UI-UX-Instructions.md — page-by-page learner UI and accepted navigation specification.
3. Docs/ROUTES_AND_NAVIGATION.md — proposed logical route catalogue; its six-destination suggestion conflicts with the accepted five-tab UI navigation decision.
4. Docs/FEATURES_AND_USER_FLOWS.md — MVP journeys and phase boundaries.
5. Docs/USER_AND_ADMIN_EXPERIENCE_SPECIFICATION.md — learner journeys and explicit open decisions.
6. Docs/TESTING_AND_ACCEPTANCE_CRITERIA.md — proposed test strategy and acceptance gates.
7. Docs/DECISIONS/ADR-001-android-app-foundation.md — accepted implementation decisions.
8. Docs/IMPLEMENTATION_STATUS.md — current milestone state and evidence.

## Approved decisions
- Android-first React Native + Expo development build + TypeScript.
- Expo Router.
- Five bottom tabs exactly as UI-UX-Instructions: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first tokens and Ivory light palette.
- Local-first product; SQLite is intended source of truth.
- No mandatory remote account, cloud sync, cloud inference or speech/audio upload in MVP.
- Admin web console, iOS parity and Phase 2/3 features excluded from current scope.

## Current code baseline
Milestone 1 adds Expo config, package manifest and npm lockfile, strict TypeScript config, NativeWind/Tailwind Metro and Babel config, Expo Router root and five tab routes, shared design tokens/theme hook, reusable screen/text/glass card/primary button/feature placeholder components, and a presentation-only Learn starter screen.

The root route app/index.tsx redirects / to /(tabs)/learn.

A GitHub Actions workflow at .github/workflows/android-foundation.yml now runs npm ci, Expo Doctor, TypeScript, ESLint and an Android JavaScript bundle export on pushes to this branch and pull requests targeting main. Review the actual workflow run before marking these checks complete.

The starter is not a completed product feature. Practice, Words, Progress and Me are placeholders.

## Known limitations
- No native Android Gradle build or emulator/device test is confirmed.
- No SQLite schema/repository, onboarding persistence, authentication, AI runtime, audio capture, model pack manager or real learning flows are implemented.
- Start lesson is intentionally inert until its destination/workflow is implemented.
- CI Android bundle export does not replace a native debug APK build.
- Validate Expo SDK and NativeWind compatibility from Expo Doctor and runtime results; do not infer success from the manifest.

## Next task
Complete Milestone 1 verification using the workflow results. Fix all install, Expo Doctor, TypeScript, lint and bundle failures. Then generate/build the native Android debug app and run emulator/device smoke tests for the root redirect, five tabs, safe areas, theme, Android back behaviour and accessibility. Update this handoff and implementation status with actual evidence. Begin Milestone 2 only after Milestone 1 is verified.
