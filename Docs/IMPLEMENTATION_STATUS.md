# SpeakBuddy Implementation Status

Last updated: 2026-11-29
Active branch: feat/android-frontend-foundation
Baseline: bd1a0b4128a0f42385513e1df8966b046b432f80
Current scope: Milestones 0–2.

## Accepted decisions
- Android-first React Native + Expo development build + TypeScript; Expo Router.
- Five tabs: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first visual system and Ivory light theme.
- Local-first SQLite source of truth. No remote auth, cloud sync, server AI or audio upload.
- No mandatory account. Admin console and Phase 2/3 features remain outside the MVP.

## Milestones
| Milestone | Status | Notes |
|---|---|---|
| 0 — Audit and architecture | Complete | Baseline audit and ADR-001 recorded |
| 1 — App foundation and navigation | In progress — build checks passed | Expo Doctor, TypeScript, ESLint, Android/web exports and a native Android debug APK build have passed in their recorded CI runs. Emulator, physical device and accessibility validation remain open |
| 2 — Welcome, privacy, onboarding, diagnostic | In progress — first slice and QA harness implemented | Five-answer onboarding and local draft persistence are implemented. A development-only isolated SQLite self-test and shared route-guard regression tests are added; Android process-restart validation remains unperformed |
| 3 — Learn dashboard, Path and lesson activities | Not started | Learn remains presentation-only starter content |
| 4 — Vocabulary, AI Talk and pronunciation | Not started | No speech runtime or vocabulary review engine |
| 5 — Progress, profile and settings | Not started | |
| 6 — Quality, accessibility and Android release readiness | Not started | |

## Verification evidence
- [x] Locked dependencies installed, Expo Doctor (18/18), TypeScript and ESLint in recorded CI runs.
- [x] Onboarding regression tests passed in CI run 46269526434 and run 46269818251.
- [x] Android JavaScript bundle export passed in CI run 46268257730 and run 46277274650.
- [x] Web bundle export passed in CI run 46277274650 after adding SQLite WASM asset handling to Metro.
- [x] Native Android debug APK successfully assembled and uploaded as speakbuddy-android-debug in CI run 46269818251 (58,897,027 bytes).
- [x] Onboarding and route-guard unit suites executed together in an isolated Node test harness: 9/9 cases passed. Full repository CI validation is still pending.
- [ ] Native isolated SQLite self-test run on Android development build.
- [ ] Process-restart persistence confirmed by force-stopping and relaunching the Android app.
- [ ] Android emulator and physical-device smoke tests.
- [ ] TalkBack and 200% font scaling checks.

A successful web export or native APK assembly is not equivalent to browser runtime, emulator or physical-device validation.

## Milestone 2 implementation evidence
- [x] Welcome and product-introduction route.
- [x] Privacy notice distinguishes current build behaviour from intended on-device speech processing.
- [x] Five parent-spec answers: goal, timeline, daily minutes, native language and speaking comfort.
- [x] Draft answers saved after each step to a local SQLite learner_profile table.
- [x] SQLite initialization enables WAL and foreign-key enforcement and sets schema version 1.
- [x] Startup and tab-route decisions use shared, unit-tested pure navigation guards.
- [x] Diagnostic briefing reflects the proposed five-task, approximately three-minute assessment sequence.
- [x] Diagnostic briefing states the speech engine/scoring pipeline is not connected; Continue to Learn records deferral.
- [x] Onboarding domain regression suite exists at scripts/test-onboarding.mjs and runs as npm run test:onboarding.
- [x] Route-guard regression suite exists at scripts/test-route-guards.mjs and runs as npm run test:route-guards.
- [x] Development-only QA screen at /dev/native-storage-check uses an isolated speakbuddy-native-qa.db and synthetic learner answers; it does not write to the production learner database.
- [ ] Native self-test execution and persistence across a force-stop/relaunch.
- [ ] Emulator/device smoke test of real onboarding save, resume and route guards.
- [ ] Native on-device microphone capture and speech-recognition proof of concept.
- [ ] Five-task diagnostic execution, evidence, confidence model and conservative A1–B2 placement.

## Web preview configuration
- metro.config.js preserves NativeWind and registers .wasm as a Metro asset extension for expo-sqlite web.
- Metro development middleware sets Cross-Origin-Embedder-Policy: credentialless and Cross-Origin-Opener-Policy: same-origin for SharedArrayBuffer.
- Web export passed in CI run 46277274650. Browser runtime on the user's Windows machine has not been directly observed.
- Production web hosting must provide the same headers; the local preview does not make web a supported product platform or establish web release readiness.

## Native storage QA instructions
1. Pull feat/android-frontend-foundation and install/build the Android development app.
2. Open the Me tab and select Open local storage checks.
3. Confirm the synthetic draft save/restore, incomplete-completion rejection, completed profile, diagnostic route, deferral and tab-gate checks pass.
4. For restart validation, wait for the first check to finish, force-stop SpeakBuddy in Android Settings, then relaunch the app and open the same check from Me. Do not use Fast Refresh or the reload button.
5. The result should report RESTART CHECK PASSED only when the prior QA profile and runtime checkpoint are both present after a new JavaScript runtime session.

The QA harness uses a dedicated persistent test database. It may overwrite its own synthetic QA profile; it does not touch the normal learner profile or contain a database reset/delete control.

## Known limitations
- The isolated unit execution used the exact committed test/source contents and passed 9/9 cases; it does not replace npm ci, Expo Doctor, TypeScript, ESLint, Android/web bundling or CI validation.
- The isolated native database runtime and process-restart flow have not yet been observed on an Android emulator or physical device.
- npm ci reported 17 audit findings (12 moderate, 5 high). Inspect package paths before changing pinned Expo/React Native dependencies; do not apply npm audit fix --force blindly.
- Speaking comfort is self-reported and must not determine CEFR placement.
- Hindi is the first reviewed MVP help language; additional stored language preferences do not guarantee translations.
- No raw audio is recorded by current onboarding. Future diagnostic must request microphone permission only when started and must not upload audio.
- SQLCipher/encryption-at-rest is not enabled or claimed.
- Automated CI checks do not replace emulator, real-device, TalkBack and large-font testing.
