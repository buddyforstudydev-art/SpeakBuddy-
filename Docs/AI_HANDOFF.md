# SpeakBuddy — AI Development Handoff

Updated: 2026-11-29
Repository: buddyforstudydev-art/SpeakBuddy-
Active branch: feat/android-frontend-foundation

## Read first
1. Docs/Product & Engineering Documentation Pack.md — authoritative product and engineering source.
2. Docs/UI-UX-Instructions.md — accepted visual system and five-tab navigation decision.
3. Docs/FEATURES_AND_USER_FLOWS.md — five-answer onboarding, first-launch journey and phase boundaries.
4. Docs/Diagnostic_Assessment_and_Learner_Placement_Specification.md — onboarding answers and proposed five-task diagnostic.
5. Docs/Languages_Accessibility_and_Privacy_Specification.md — language support, microphone timing, audio handling and accessibility.
6. Docs/Technical_Architecture_and_Database_Specification.md — SQLite and storage boundaries.
7. Docs/TESTING_AND_ACCEPTANCE_CRITERIA.md — proposed test strategy and acceptance gates.
8. Docs/DECISIONS/ADR-001-android-app-foundation.md — accepted foundation decisions.
9. Docs/IMPLEMENTATION_STATUS.md — current milestone state and evidence.

## Approved decisions
- Android-first React Native + Expo development build + TypeScript, using Expo Router.
- Five bottom tabs: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first tokens and Ivory light palette.
- Local-first product; SQLite is the local source of truth.
- No mandatory remote account, cloud sync, cloud inference or speech/audio upload in MVP.
- Hindi is the first reviewed MVP help language; other stored language preferences do not imply translated-content availability.
- Admin web console, iOS parity and Phase 2/3 experiences are outside the current MVP implementation.

## Current code baseline
Milestone 1 provides Expo configuration, package manifest and npm lockfile, strict TypeScript, NativeWind/Tailwind configuration, Expo Router root and five tabs, design tokens/theme hook and reusable UI primitives. Practice, Words, Progress and Me remain feature-incomplete.

Milestone 2 includes welcome/privacy screens, five-answer onboarding, SQLite learner-profile persistence, startup and tab-route guards, and a transparent diagnostic briefing/deferral. Draft answers save after each step and resume at the first unanswered question. Speaking comfort is self-reported context, not a placement score.

Navigation decisions are centralized in src/navigation/guards.ts and are used by app/index.tsx and app/(tabs)/_layout.tsx. Pure regression coverage is in scripts/test-route-guards.mjs.

## Native SQLite QA harness
A development-only route /dev/native-storage-check is linked from the Me tab in development builds. It opens only the isolated speakbuddy-native-qa.db and reuses the same learner repository SQL through createLearnerProfileRepository. It never opens or modifies speakbuddy.db.

The harness validates:
- Save and restore an incomplete five-question draft.
- Reject completing onboarding when required answers are missing.
- Persist all five synthetic onboarding answers and the completion flag.
- Resolve the initial destination to the diagnostic before deferral.
- Persist diagnostic deferral and resolve to Learn.
- Apply the same incomplete-profile learner-tab gate used by the actual tab layout.

For an actual Android process-restart check, complete the run, force-stop SpeakBuddy from Android Settings, relaunch and open Me → Open local storage checks. Do not use Fast Refresh or developer reload: those can recreate the JavaScript runtime without proving an Android process restart. The screen reports restart success only when a previous checkpoint, different runtime-session ID and the previous completed/deferred synthetic profile are all present.

This is a harness, not proof that Android persistence has passed. The test must still be run on an Android emulator or physical development build. It uses synthetic data and the separate QA database; it does not use personal learner data.

## SQLite web bundling fix
The command npx expo start --web --clear previously failed because Metro did not recognize the WASM asset imported by expo-sqlite/web/worker.ts.

metro.config.js now:
- Adds .wasm to config.resolver.assetExts.
- Preserves NativeWind's Metro configuration.
- Wraps existing Metro development middleware and sets Cross-Origin-Embedder-Policy: credentialless plus Cross-Origin-Opener-Policy: same-origin, required by the SQLite web worker for SharedArrayBuffer.

The workflow runs npx expo export --platform web --output-dir dist/web. That step passed in CI run 46277274650, confirming the previous WASM module resolution error no longer blocks Expo web bundling. Production hosting must set the same COEP/COOP headers; Metro development headers do not configure production hosting.

For local Windows verification after pulling the branch:
1. Stop Metro with Ctrl+C.
2. git fetch origin
3. git switch feat/android-frontend-foundation
4. git pull --ff-only origin feat/android-frontend-foundation
5. npx expo start --web --clear

This is a developer web preview only. The product remains Android-first; web release parity is not implied.

## Diagnostic boundary — do not fake completion
The current build does not contain native microphone capture, offline STT, tutor runtime or calibrated scoring. The diagnostic screen therefore does not request microphone access, record audio, score the learner or assign a CEFR level. It presents the planned task structure and lets the learner continue to Learn while recording that the diagnostic was deferred.

The parent specification proposes five tasks: personal response (20s), read aloud (25s), listening response (30s), description (45s), and follow-up (40s), with remaining time for instructions and transitions. These are proposed timings, not validated performance data.

## CI evidence
- CI run 46268257730 passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- CI run 46269270153 passed npm ci, Expo Doctor, TypeScript, ESLint and Android bundle export.
- CI run 46269526434 passed onboarding regression tests and standard checks.
- CI run 46269818251 successfully assembled and uploaded native debug APK artifact speakbuddy-android-debug.
- CI run 46277274650 passed Android and web bundle export steps, including SQLite WASM resolution, but was later cancelled during Android Gradle APK assembly; no artifact was uploaded.
- The onboarding and route-guard suites were executed together in an isolated Node harness using the committed source/test contents: 9/9 passed. This is not a substitute for running the repo's full CI workflow.
- The new route-guard test and native-storage QA harness have been pushed; full repository CI for the latest branch state is not confirmed.

## Known limitations
- No emulator or physical-device smoke test has been performed; the isolated native SQLite persistence and app-process restart checks remain pending.
- Native QA harness has not yet been run on an Android runtime; process-restart persistence is unverified.
- No on-device speech runtime, audio capture, model pack manager, diagnostic scoring, plan generator or lesson workflow is implemented.
- npm ci reported 17 audit findings (12 moderate, 5 high); inspect dependency paths before changing pinned Expo/React Native versions or applying automatic fixes.
- SQLCipher and encryption-at-rest are not enabled or claimed.
- No remote account, cloud sync, server AI or learner-data API is part of this implementation.

## Next tasks
1. Verify the new CI run, route-guard tests, TypeScript, lint, Expo Doctor, Android/web bundles and APK build.
2. Run Me → Open local storage checks on Android; confirm the synthetic SQLite checks pass, then force-stop/relaunch to verify persistence.
3. Complete emulator/physical-device foundation checks, TalkBack and large-font validation.
4. Run a native speech/runtime feasibility spike on a representative low-end Android device before implementing the actual diagnostic.
5. Implement diagnostic execution only after local audio/STT adapters and evidence/confidence contracts are proven. Never infer CEFR from self-reported comfort or low-confidence transcripts.
6. Keep all changes on feat/android-frontend-foundation; no merge or deployment has been authorized.
