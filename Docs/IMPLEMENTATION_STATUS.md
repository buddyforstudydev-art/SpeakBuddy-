# SpeakBuddy Implementation Status

Last updated: 2026-12-10
Active branch: feat/android-frontend-foundation
Baseline: bd1a0b4128a0f42385513e1df8966b046b432f80
Current scope: Android-first frontend continuation FE-UX-33, existing Milestones 0–6, and development-only Android speech input feasibility spike.

## Current continuation — FE-UX-33 — 10 December 2026

- Active frontend branch: feat/android-frontend-foundation. Latest app/test source checkpoint: f41590802418a0b58022e5dbd5864af104b3faaa.
- FE-UX-33A–33D are complete at source/automated-test scope; each still has physical-device acceptance items where called out in the branch checklist.
- FE-UX-33E Settings, Reminders, Privacy & Data and Pack Manager route review is TESTED at source/CI scope. Android learner-evidence/settings contract tests passed in workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330.
- Backend regression workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400 completed SUCCESS: 47/47 registered suites and 11/11 workflow steps.
- Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330 completed SUCCESS (82/82 steps) on app/test checkpoint f41590802418a0b58022e5dbd5864af104b3faaa. It passed TypeScript, ESLint, all registered learner/domain/UI regressions, Android/web bundle exports, native project generation and local speech-module autolinking, Gradle debug APK assembly and artifact upload. Artifact speakbuddy-android-debug ID 16435259494 (59,666,348 bytes; archive SHA-256 fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f; expires 17 December 2026 18:08:57 UTC).
- The TypeScript fixes in src/application/speechCaptureDiagnostics.ts and src/application/streaks.ts preserve their existing validation and result contracts. The streak, local learner-data, local session and async-resource test corrections affect test expectations/synchronization only. No SQLite schema or learner-facing production behavior was changed in this repair.
- CI dependency output reported 30 advisories (23 moderate, 6 high, 1 critical) for the unchanged lockfile. Track reconciliation and compatible remediation separately under BL-54; do not use forced upgrades.
- Physical Android/emulator, TalkBack, 200% text-scale, notification delivery, SQLite restart and shared-device acceptance remain open and must not be inferred from CI.

## Latest Android package — 11 December 2026

- CI workflow: 48610073330 — SUCCESS, 82/82 steps.
- App/test commit: f41590802418a0b58022e5dbd5864af104b3faaa.
- Artifact: speakbuddy-android-debug, ID 16435259494, 59,666,348 bytes.
- Archive SHA-256: fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f.
- Artifact expiry: 17 December 2026 18:08:57 UTC.
- Backend regression: workflow 48610073400 — SUCCESS, 47/47 suites.
- The build is a CI debug APK only. It does not close physical installation, cold-start, notification, SQLite restart, TalkBack, 200% font-scale or hardware gates.

## Accepted decisions
- Android-first React Native + Expo development build + TypeScript; Expo Router.
- Five tabs: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first visual system and Ivory light theme.
- Local-first SQLite source of truth. No remote auth, cloud sync, server AI or audio upload.
- No mandatory account. Admin console and Phase 2/3 features remain outside the MVP.
- The native audio capture work is a development-only feasibility spike; it does not enable the learner diagnostic or AI Talk.

## Milestones
| Milestone | Status | Notes |
|---|---|---|
| 0 — Audit and architecture | Complete | Baseline audit and ADR-001 recorded |
| 1 — App foundation and navigation | Source/CI complete; device acceptance open | Latest Android foundation workflow 47668675021 completed all 78 steps and uploaded debug APK artifact 15996204278. Emulator, physical device and accessibility validation remain open |
| 2 — Welcome, privacy, onboarding, diagnostic | In progress — first slice and QA harness implemented | Five-answer onboarding and local draft persistence are implemented. Development-only SQLite recovery tests are available. The learner-facing diagnostic remains a briefing/deferral only |
| 3 — Learn dashboard, Path and lesson activities | In progress — UI preview slice implemented | Today, fixed four-week path/plan preview and six activity-type lesson preview are in source. Sample lesson activity position/completion is now persisted locally; no adaptive plan, production curriculum, assessed learning progress or learner scoring is implemented |
| 4 — Vocabulary, AI Talk and pronunciation | In progress — preview UI only | Sample vocabulary and scripted Free Talk/Role-play UI exist. Spaced review and VAD/STT/tutor LLM/TTS/pronunciation inference are not integrated |
| 5 — Progress, profile and settings | In progress — FE-UX-33 source/CI review | Progress now shows a read-only summary of required activity completion in approved lesson attempts, with sample preview history kept separate and competency skills still NOT YET MEASURED; Profile reads and edits local onboarding answers; Settings includes a persisted System/Dark/Light app preference plus actual system readouts and availability notices |
| 6 — Quality, accessibility and Android release readiness | Android CI and debug APK packaging passed (82/82); physical-device acceptance open | Browser workflow 47668615698 and Android workflow 47668675021 passed. Physical-device install, TalkBack, visual contrast, 200% font, SQLite restart and hardware acceptance remain open |

## Verification evidence
- [x] Locked dependencies installed, Expo Doctor (18/18), TypeScript and ESLint in recorded CI runs.
- [x] Onboarding regression tests passed in CI run 46269526434 and run 46269818251.
- [x] Android JavaScript bundle export passed in CI run 46268257730 and run 46277274650.
- [x] Web bundle export passed in CI run 46277274650 after adding SQLite WASM asset handling to Metro.
- [x] Native Android debug APK successfully assembled and uploaded as speakbuddy-android-debug in CI run 46269818251 (58,897,027 bytes).
- [x] Onboarding and route-guard unit suites executed together in an isolated Node test harness: 9/9 cases passed. Full repository CI validation is still pending.
- [x] CI run 46294174339 completed successfully, including Android Gradle APK assembly and artifact upload.
- [x] CI run 46295805278 passed Expo Doctor, TypeScript, ESLint, onboarding and route-guard suites, Android/web exports, native Prebuild, local speech-module autolinking, Android Gradle APK assembly and artifact upload. Artifact `speakbuddy-android-debug`: 58,903,659 bytes.
- [ ] Native isolated SQLite self-test run on Android development build.
- [ ] Process-restart persistence confirmed by force-stopping and relaunching the Android app.
- [ ] PCM capture-format check on a Tier L physical device.
- [ ] PCM capture-format check on a Tier M physical device.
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
- [ ] Native SQLite self-test execution and persistence across a force-stop/relaunch.
- [ ] Emulator/device smoke test of real onboarding save, resume and route guards.
- [ ] Five-task diagnostic execution, evidence, confidence model and conservative A1–B2 placement.

## Android speech input feasibility spike
- [x] Reviewed Expo SDK 54's bundled Expo Audio package. Its file-based recorder preset does not directly supply the parent pipeline's live 16 kHz mono PCM frames.
- [x] Added local Android Expo module modules/speakbuddy-audio using Android AudioRecord.
- [x] Added development-only route /dev/speech-capture-check, linked from Me.
- [x] Capture permission is requested only after the developer explicitly taps Start.
- [x] Capture is bounded to five seconds; the screen requests 4.8 seconds (160 complete frames) at 16 kHz mono, 16-bit PCM in 480-sample / 30 ms chunks.
- [x] Native module returns summary statistics only; raw PCM is not returned to JavaScript and no audio file is created.
- [x] Module cancels capture on explicit stop, screen exit, app backgrounding and module destruction.
- [x] Android 11/API 30+ uses AudioRecord's privacy-sensitive capture option.
- [x] Expo Autolinking verification and native Gradle build in CI (runs 46294174339 and 46295805278).
- [ ] Capture-format test on a Tier L physical Android device.
- [ ] Capture-format test on a Tier M physical Android device.
- [ ] Permission-denial and background-stop behaviour observed on-device.
- [ ] Whisper.cpp / sherpa-onnx model evaluation; no ASR runtime or speech model has been added yet.

The spike is input-capture feasibility only. It does not implement VAD, transcription, tutor inference, TTS, pronunciation scoring, diagnostic placement or learner-facing speaking functionality. Android 16 kHz capture is not guaranteed on every device and must be measured on representative hardware.

## Native project generation policy (CNG)
- `android/` and `ios/` are generated native project directories and are ignored by Git.
- The repository tracks app configuration and local Expo modules under `modules/`; Expo Prebuild regenerates the Android project from those sources.
- CI runs Expo Doctor before Prebuild, then runs `npx expo prebuild --platform android --non-interactive --no-install`, verifies local module autolinking and assembles the debug APK.
- CI run 46293732360 exposed the generated-project/CNG mismatch. Generated `android/` was removed from source control and `android/`/`ios/` are ignored. The corrected pipeline passed in CI run 46295805278.
- Local native development uses `npx expo run:android`, which regenerates `android/` when needed. Native module code remains tracked under `modules/speakbuddy-audio`.

## Web preview configuration
- metro.config.js preserves NativeWind and registers .wasm as a Metro asset extension for expo-sqlite web.
- Metro development middleware sets Cross-Origin-Embedder-Policy: credentialless and Cross-Origin-Opener-Policy: same-origin for SharedArrayBuffer.
- Web export passed in CI run 46295805278. A browser runtime error exposed resolution of the native audio entry on web; the developer screen now imports the explicit module entry so Metro can select `index.web.ts`. The user still needs to confirm the local browser runtime after pulling the fix.
- Production web hosting must provide the same headers; the local preview does not make web a supported product platform or establish web release readiness.

## Native storage QA instructions
1. Pull feat/android-frontend-foundation and install/build the Android development app.
2. Open the Me tab and select Open local storage checks.
3. Confirm the synthetic draft save/restore, incomplete-completion rejection, completed profile, diagnostic route, deferral and tab-gate checks pass.
4. For restart validation, wait for the first check to finish, force-stop SpeakBuddy in Android Settings, then relaunch the app and open the same check from Me. Do not use Fast Refresh or the reload button.
5. The result should report RESTART CHECK PASSED only when the prior QA profile and runtime checkpoint are both present after a new JavaScript runtime session.

The QA harness uses a dedicated persistent test database. It may overwrite its own synthetic QA profile; it does not touch the normal learner profile or contain a database reset/delete control.

## Speech input QA instructions
1. Pull feat/android-frontend-foundation and rebuild the Android development app because the spike adds native Kotlin code.
2. Open Me → Open speech input feasibility.
3. Review the notice and tap Start 5-second microphone test. The system permission prompt should appear only after this action.
4. Speak normally for five seconds. Review the actual reported sample rate, frame count, RMS/peak values and stop reason.
5. Repeat on at least one Tier L and one Tier M physical device.
6. Deny permission in a separate run and verify that capture does not start. Start another run and background the app to verify automatic stop.
7. Record device model, Android version, RAM tier, results and errors. Do not record or share spoken content.

A successful result requires 16,000 Hz, mono 16-bit PCM, complete 30 ms frames, no partial trailing samples, no persisted audio and no raw PCM sent to JavaScript. Do not mark the device gate complete from a build-only result.

## Known limitations
- Latest full repository CI passed in run 46295805278, including the native Android build and web export.
- The isolated unit execution used the exact committed test/source contents and passed 9/9 cases. Full CI validation has since passed in run 46295805278; device QA remains separate.
- The isolated native database runtime and process-restart flow have not yet been observed on an Android emulator or physical device.
- The new PCM capture spike has not yet been run on a physical Android device; 16 kHz may not be supported on every device.
- No VAD, speech-recognition runtime, tutor model, TTS, model pack manager, diagnostic scoring, plan generator or lesson workflow is implemented.
- npm ci reported 17 audit findings (12 moderate, 5 high). Inspect package paths before changing pinned Expo/React Native dependencies; do not apply npm audit fix --force blindly.
- Speaking comfort is self-reported and must not determine CEFR placement.
- Hindi is the first reviewed MVP help language; additional stored language preferences do not guarantee translations.
- Raw audio is not recorded during onboarding. Only the development-only capture screen currently opens the microphone, after an explicit tap; it keeps PCM in native memory and does not persist or upload it.
- SQLCipher/encryption-at-rest is not enabled or claimed.
- Automated CI checks do not replace emulator, real-device, TalkBack and large-font testing.


## Frontend implementation slice — 4 December 2026

**Branch:** feat/android-frontend-foundation  
**Source baseline at this update:** a1be2bacbe7d16e8e29fc60449da12dad8224fdc

### Shared UI and navigation
- [IMPLEMENTED] Added reusable SectionHeader, OptionCard, ProgressBar and StatePanel components.
- [IMPLEMENTED] Enhanced PrimaryButton with primary/secondary/danger/ghost variants, loading and accessible state.
- [IMPLEMENTED] AppText now supports system font scaling up to 200%; Screen supports keyboard-aware scrolling and safe-area spacing.
- [IMPLEMENTED] Refined the five approved tabs with active icon treatment, accessibility labels and keyboard hide behaviour.
- [IMPLEMENTED] Existing onboarding and learner-tab route guards retained.

### Today, Path, Plan and lesson preview
- [IMPLEMENTED] Today dashboard loads the local learner profile's saved daily practice-minute preference.
- [IMPLEMENTED] Added a separate typed deterministic preview repository for a fixed four-week learning outline.
- [IMPLEMENTED] Added learning path and plan overview screens with authored reasons and explicit content availability.
- [IMPLEMENTED] Added lesson detail, six activity pattern previews and a clear preview summary.
- [IMPLEMENTED] Text answers remain temporary in component state; they are not persisted or represented as learner progress.
- [IMPLEMENTED] Repeat and read-aloud activities are text-only previews; no microphone or speech scoring is invoked.

### Verification evidence — CI run 47305020597
- [TESTED] Expo Doctor passed.
- [TESTED] TypeScript passed.
- [TESTED] ESLint passed.
- [TESTED] Onboarding and route-guard regression suites passed.
- [TESTED] Deterministic demo-learning regression suite passed.
- [TESTED] Android and web JavaScript bundle exports passed.
- [TESTED] Android Prebuild passed.
- [TESTED] Existing SpeakBuddyAudio native module autolinking passed.
- [OPEN] Android Gradle debug APK assembly was still running when this status was written. Check Actions before recording its conclusion.
- [OPEN] Emulator/device, TalkBack, large-font and actual native microphone tests have not been performed.

### Explicit learner feature boundaries
- The four-week plan is a fixed demonstration outline, not an AI-generated or personalized plan.
- The six activity types are preview interactions, not the production lesson orchestration engine.
- The diagnostic still records deferral; there is no speech-based CEFR placement.
- Practice, vocabulary review, progress and full profile/settings workflows remain unfinished.


## Frontend implementation status — 4 December 2026

**Active branch:** feat/android-frontend-foundation  
**Source baseline before this documentation-only update:** 4c5cae3200f892a66130151f8d3526684ae1b1f1

### Implemented in source

- [IMPLEMENTED] Shared UI components: SectionHeader, OptionCard, ProgressBar, StatePanel and ProfileValueRow.
- [IMPLEMENTED] PrimaryButton variants and loading state; AppText scalable typography and heading semantics; keyboard-aware/safe-area Screen.
- [IMPLEMENTED] Five-tab navigation: Learn, Practice, Words, Progress and Me.
- [IMPLEMENTED] Today dashboard reads the saved daily-practice preference.
- [IMPLEMENTED] Deterministic four-week sample Path and Plan screens with authored lesson rationale.
- [IMPLEMENTED] Lesson detail, six text-only activity previews and non-persistent summary.
- [IMPLEMENTED] Free Talk and Role-play scenario selection, scripted text-only conversation preview and transparent summary.
- [IMPLEMENTED] Searchable sample vocabulary, word details and truthful review-unavailable state.
- [IMPLEMENTED] Evidence-aware Progress and skill detail pages; no scores or CEFR level are fabricated.
- [IMPLEMENTED] Read-only local Profile and six Settings categories.
- [IMPLEMENTED] Learner Pack Manager distinguishes bundled preview, unintegrated production lessons and blocked speech-model packs.
- [IMPLEMENTED] Five-question onboarding recovery/accessibility improvements without changing the approved questions or SQLite schema.
- [IMPLEMENTED] Shared heading, radio-group, progress, loading/error announcement and 44dp touch-target improvements.

### CI verification evidence

Latest root Android foundation workflow run: [47314329748](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47314329748)

- [TESTED] Expo Doctor, TypeScript and ESLint.
- [TESTED] Onboarding and navigation-guard regression suites.
- [TESTED] Demo learning, practice, vocabulary and progress regression suites.
- [TESTED] Profile presentation and learner pack availability regression suites.
- [TESTED] Shared accessibility contract regression suite.
- [TESTED] Android and web JavaScript bundle exports.
- [TESTED] Android Prebuild and existing SpeakBuddyAudio module autolinking.
- [OPEN] Android Gradle debug APK assembly and artifact upload — workflow conclusion: in_progress. Verify the linked run for the artifact result.

### Not yet verified on Android hardware

- [ ] Install and launch on a physical Android device.
- [ ] TalkBack navigation and announcements across all learner screens.
- [ ] 200% font scale and layout clipping/reflow.
- [ ] Contrast and reduced-motion behaviour across light/dark appearance.
- [ ] Local SQLite process-restart persistence.
- [ ] Native PCM capture on representative Tier L and Tier M hardware.
- [ ] Offline/low-storage/permission-denial lifecycle checks.

### Explicit production gaps

The new screens are frontend previews and truthful read-only surfaces. Production diagnostic scoring, CEFR placement, real lesson content, persistent lesson attempts, spaced-review scheduling, VAD/STT/tutor LLM/TTS, pronunciation feedback, adaptive planning and a learner-connected pack registry remain unimplemented or blocked. No cloud backend, mandatory authentication, cloud AI or audio upload was introduced.


## FE-11 integration audit — 4 December 2026

**Branch:** feat/android-frontend-foundation  
**Latest validation workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47312984933

- [IMPLEMENTED] Fixed learner-tab profile-read failure so it displays a retryable error instead of redirecting to Welcome.
- [IMPLEMENTED] Added busy and recoverable save-error handling to diagnostic deferral.
- [IMPLEMENTED] Added semantic colour contrast helper; adjusted the light-theme tertiary, gold text/icon accent and success text colours; split gold text/icon accent from primary button surface.
- [IMPLEMENTED] Added Expo Router route-registry regression checks.
- [IMPLEMENTED] Added WCAG AA token contrast regression checks for light/dark semantic text colours and primary button label contrast.
- [TESTED] On the latest workflow: Expo Doctor, TypeScript, ESLint, all existing and new domain/accessibility/profile/pack regression suites, route-registry and theme-contrast tests passed; Android and web JS exports passed.
- [OPEN] Android SDK, Prebuild, native autolinking and Gradle packaging result not yet confirmed in this record.
- [OPEN] Physical-device, TalkBack, 200% font scale, keyboard/focus, reduced-motion and local SQLite restart gates remain pending.
- [IMPLEMENTED — NOT VERIFIED] Added a clear no-results message for onboarding language search while preserving the Other language option; this small source correction is staged for the next source validation commit.


## FE-11 tab-loading accessibility refinement — 4 December 2026

**Latest source commit:** 9391d74ef18876db0e5f8e5862c486fc3e397209  
**Current CI run:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47316409959

- [IMPLEMENTED — NOT VERIFIED] Learner-tab startup now renders the shared StatePanel loading state instead of a standalone ActivityIndicator. The shared component exposes a polite live-region and busy state.
- [IMPLEMENTED — NOT VERIFIED] Route-registry regression coverage now asserts that the learner-tab guard uses shared loading and recoverable error panels and does not regress to an ActivityIndicator-only gate.
- [IN PROGRESS] The current CI run has passed dependency installation and Expo configuration checks; TypeScript was running at the last check. Do not infer later checks, APK assembly or artifact upload until the run concludes.
- [HISTORICAL] Run 47314329748 was cancelled during Gradle APK assembly after the new source commit triggered a replacement run.
- [OPEN] Physical Android visual QA, TalkBack, large-text, SQLite process restart, native capture and Tier L/Tier M validation remain unverified.
- No merge, deployment or changes to main were made.


## FE-11 literal navigation destination audit — 4 December 2026

**Source commit:** `ce3f27d548f406ef3e502e6078b835ca2dfa9ae2`  
**Current CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47323845810

- [IMPLEMENTED — NOT VERIFIED] Route-registry coverage now scans literal navigation targets throughout the app screen tree and checks each target against a real Expo Router screen.
- [IMPLEMENTED — NOT VERIFIED] Route matching supports group segments, query strings and concrete values for dynamic screen parameters.
- [TESTED] The corrected route-registry suite passed; TypeScript, ESLint, all domain/accessibility/profile/pack regression suites, contrast, Android/web exports, Expo Prebuild and SpeakBuddyAudio autolinking also passed in run 47323845810.
- [IN PROGRESS] Gradle Android debug APK assembly is running; artifact upload is pending. Do not claim APK packaging passed until the run concludes.
- [OPEN] Physical Android install/launch, TalkBack, 200% font scale, SQLite restart, offline/low-storage lifecycle and Tier L/Tier M audio checks remain manual gates.


## Frontend coverage and data-boundary update — 4 December 2026

**Source commit under validation:** `66000a622f98b05ff8e6b8bdbbbd4c9b9d7dfc16`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47328382388

- [IMPLEMENTED — NOT VERIFIED] Practice provides Free Talk, Role-play, Grammar in Use, Listening and Pronunciation entry points.
- [IMPLEMENTED — NOT VERIFIED] Three-question grammar sample interactions include answer explanations and remain temporary; no proficiency or progress record is written.
- [IMPLEMENTED — NOT VERIFIED] Listening and Pronunciation readiness screens do not expose fake audio or recording actions.
- [IMPLEMENTED — NOT VERIFIED] Vocabulary review supports a five-word sample reveal/next/finish flow; no mastery or due dates are saved.
- [IMPLEMENTED — NOT VERIFIED] Demo learning, progress and vocabulary repositories return defensive copies.
- [IMPLEMENTED — NOT VERIFIED] Shared Screen applies both top and bottom safe-area insets while retaining keyboard-aware scrolling.
- [TESTED] Latest run passed Expo Doctor, TypeScript, ESLint, onboarding/navigation/domain/profile/pack/accessibility/layout/route/contrast suites, Android/web exports, Android SDK setup, Prebuild and SpeakBuddyAudio autolinking.
- [IN PROGRESS] Gradle APK assembly is running and artifact upload is pending.
- [OPEN] Device/TalkBack/large-text, SQLite restart, offline/low-storage, privacy network capture and Tier L/Tier M audio gates remain open.

See `Docs/FRONTEND_COMPLETION_MATRIX.md` for the complete route inventory and integration handoff.


## Application boundary and asynchronous screen-state update — 4 December 2026

**Source commit:** `ca46cde6df9f319d0259754d609afa3a1c1b0475`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47333659567

- [IMPLEMENTED — NOT VERIFIED] Added typed application facades for learner profile/onboarding, learning previews, practice previews, vocabulary, progress and pack availability.
- [IMPLEMENTED — NOT VERIFIED] Migrated learner presentation routes to application facades. Learner screens no longer import `@/data/` repositories directly; developer-only `app/dev/**` routes remain explicitly exempt because they exercise native/storage QA.
- [TESTED] A CI dependency-boundary test enforces Presentation → Application → Data.
- [IMPLEMENTED — NOT VERIFIED] Added typed `Result<T>`, stable application error codes/categories/recoverability and allowlisted diagnostic context without raw learner text, audio or stack traces.
- [IMPLEMENTED — NOT VERIFIED] Added `useAsyncResource` for reusable loading/error/retry and unmount-safe async reads in root startup, Today, Me and Profile.
- [TESTED] CI run 47333659567 passed TypeScript, ESLint, all learner regression suites, accessibility/layout, dependency-boundary, typed error/result, route and contrast tests, Android/web exports, Android SDK setup, Expo Prebuild and speech-module autolinking.
- [IN PROGRESS] Android debug APK assembly; artifact upload pending. Verify the linked run before recording a successful artifact.
- [OPEN] Physical-device install, TalkBack, 200% font scale, keyboard/safe-area visual QA, SQLite process restart, offline/low-storage, privacy network inspection and Tier L/Tier M audio remain manual gates.


## Frontend visual quality programme — 4 December 2026

**Status:** IN PROGRESS  
**Active task:** FE-UX-01 — Design-system maturity and reusable visual primitives  
**Plan:** `Docs/FRONTEND_DESIGN_QUALITY_PLAN.md`

- [TESTED] Audited existing shared tokens, components, five-tab shell, representative learner screens and UI/UX specifications against the active frontend branch.
- [IN PROGRESS] Establishing token-driven typography, semantic card surfaces and button sizing while preserving current defaults and accessibility contracts.
- [NOT STARTED] Navigation/layout polish, core learning-screen redesign, Buddy/practice identity and supporting learner-screen redesign remain separate tasks in the approved sequence.
- Existing CI and device verification results remain unchanged; this planning entry does not upgrade prior implementation statuses or claim visual validation.


## FE-UX-01 — Shared design-system maturity — 4 December 2026

**Source commit:** `362485ef7370810925d8c0d8e77fd8cd22b885c0`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47338051070

- [IMPLEMENTED — NOT VERIFIED] Centralized font weights in the shared design tokens and consumed them from AppText without changing the current size/line-height scale.
- [IMPLEMENTED — NOT VERIFIED] Added theme-aware GlassCard variants: default, soft and raised. Existing default call sites preserve the default glass treatment.
- [IMPLEMENTED — NOT VERIFIED] Added large, medium and compact PrimaryButton sizes; current call sites keep the existing 52dp medium default and all sizes have a minimum 48dp height.
- [IMPLEMENTED — NOT VERIFIED] Added `test:design-system-contract` and a CI step to validate typography, button sizing and semantic surfaces.
- [IN PROGRESS] CI run 47338051070 is queued; no test/build outcome is claimed yet.
- [OPEN] Visual QA in both themes, TalkBack and 200% font scaling remain device acceptance gates.


## FE-UX-01 verification and FE-UX-02 start — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Latest source commit:** `58e32c68140c0fc21b727ead19dec2af1265218a`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47338440760

### FE-UX-01 — IMPLEMENTED — NOT VERIFIED

- [IMPLEMENTED] Centralized shared AppText font weights without changing the existing font-size/line-height scale.
- [IMPLEMENTED] Added semantic default/soft/raised GlassCard surfaces backed by both existing theme palettes.
- [IMPLEMENTED] Added large/medium/compact PrimaryButton size tokens; 52dp medium remains the default and all sizes remain at least 48dp.
- [TESTED] Expo Doctor, TypeScript, ESLint, all regression suites including the corrected layout contract and new design-system contract, Android/web exports, Android SDK setup, Expo Prebuild and SpeakBuddyAudio autolinking passed in run 47338440760.
- [IN PROGRESS] Gradle APK assembly and artifact upload are still running; do not claim artifact availability until confirmed.
- [BLOCKED] Physical Android visual review, TalkBack, 200% font scale, focus and safe-area validation remain unavailable under the existing device-test deferral.

### FE-UX-02 — IN PROGRESS

- [TESTED] Audited the five tab-root screen headers, tab shell and shared Screen safe-area/keyboard behaviour.
- [IN PROGRESS] Standardizing the five tab-root header pattern and refining the existing navigation shell.
- [NOT STARTED] Reusable header implementation, tab-root migration, interaction contracts and final documentation synchronization.

The app's routes, five-tab order, data boundaries, SQLite persistence and local-first constraints remain unchanged.


## FE-UX-02 — Shared tab-root headers and navigation shell — 4 December 2026

**Source commit:** `b714320dc6adf41315b6aa24779d31fd148876a1`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47339640464

- [IMPLEMENTED — NOT VERIFIED] Added a reusable ScreenHeader with optional eyebrow/description/trailing slots and a semantic h1 title.
- [IMPLEMENTED — NOT VERIFIED] Migrated Learn, Practice, Words, Progress and Me tab roots while preserving current copy and screen actions.
- [IMPLEMENTED — NOT VERIFIED] Refined bottom-tab spacing and active icon treatment without changing the five routes, labels, order, keyboard handling or safe-area use.
- [IN PROGRESS] Added contract assertions for header composition, tab-root adoption and navigation invariants. CI run 47339640464 is in progress; verification is not claimed yet.
- [BLOCKED] Android visual review in dark/light themes, TalkBack, 200% font scale, focus order and physical hit-target checks remain deferred pending device availability.


## FE-UX-02 automated verification and FE-UX-03 start — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Latest code commit:** `b714320dc6adf41315b6aa24779d31fd148876a1`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47339640464

### FE-UX-02 — IMPLEMENTED — NOT VERIFIED

- [TESTED] Shared ScreenHeader implementation and five-tab migration passed TypeScript, ESLint, all regression suites including layout/header/navigation contracts, route registry, contrast, Android/web exports, Expo Prebuild and native speech-module autolinking.
- [IN PROGRESS] Gradle debug APK assembly/artifact upload are the outstanding native CI steps.
- [BLOCKED] Android visual, TalkBack, large-font, focus and touch-target validation remains deferred pending device availability.

### FE-UX-03 — IN PROGRESS

- [TESTED] Audited Today, Path, Plan, Lesson detail/player/summary source, preview facade contracts and relevant UI specifications.
- [IN PROGRESS] Redesigning these six learner experiences using only the existing deterministic preview content and local daily-goal preference.
- [NOT STARTED] Path/Plan visual hierarchy, focused lesson workspace and truthful sample summary, plus focused regression coverage and documentation synchronization.

No learning-engine behaviour, backend, AI inference, scoring, progress persistence or new routes are introduced by this visual workstream.


## FE-UX-03 — Today, Path, Plan and Lesson experience — 4 December 2026

**Source commit:** `7ced1acb140a9491d20405280cbebad7043774f0`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47341654669

- [IMPLEMENTED — NOT VERIFIED] Today foregrounds the sample next action, saved daily-practice preference, four-week Path preview and practice shortcuts. The old 0% sample-path progress bar was removed.
- [IMPLEMENTED — NOT VERIFIED] Path uses a four-week connected sequence with source-backed availability labels and recommendation reasons.
- [IMPLEMENTED — NOT VERIFIED] Plan overview is a clear fixed sample outline with weekly summaries and no adaptive/personalized claim.
- [IMPLEMENTED — NOT VERIFIED] Lesson detail presents authored objective/skill/duration and the six activity patterns; Lesson Player is a focused sample activity workspace; Summary lists previewed patterns without learner result/score claims.
- [TESTED] TypeScript, ESLint, the new learner-experience UI contract, all root regression tests, accessibility/layout, application-boundary, route registry, theme contrast, design-system tests and Android/web JS exports passed in run 47341654669.
- [IN PROGRESS] Android SDK platform/native toolchain installation is underway; Expo Prebuild, native speech autolinking and APK assembly remain to be confirmed for this head.
- [BLOCKED] Physical Android visual review, TalkBack, 200% font scale, keyboard/safe-area, focus and touch-target checks remain deferred pending device availability.

FE-UX-03 remains IMPLEMENTED — NOT VERIFIED overall; source and automated checks are not device acceptance.


## FE-UX-04 — Practice, conversation previews and Buddy identity — 4 December 2026

**Status:** IN PROGRESS  
**Scope:** Visual refinement of Practice, Free Talk, Role-play, the shared text-only Session and Summary routes. Existing scenario repository and temporary response behaviour remain authoritative.

- [TESTED] Audited the Practice hub, Free Talk, Role-play, Session and Summary source, demo scenario repository and speaking/privacy specifications.
- [IN PROGRESS] Refining Practice hierarchy and beginning a clearer visual distinction between Free Talk and Role-play.
- [NOT STARTED] Shared conversation presentation, scenario-card refinement, truthful preview Summary, Buddy visual language and focused contract tests.
- [PROPOSED] Bespoke Buddy illustration/pose assets remain subject to product-owner approval; current work uses existing design tokens and iconography only.
- [OPEN] No speech, audio, microphone, live inference or cloud capability is added by this workstream.


## FE-UX-04 — Practice and scripted conversation visual refinement — 4 December 2026

**UI source commit:** `47bd97d7ff2d422405701475ec1a20c9771913b9`  
**Contract-test commit:** `8ef8a4ae1da8657bb10d4517ae8dc5a94d75354c`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47343119321

- [IMPLEMENTED — NOT VERIFIED] Practice hub hierarchy now separates speaking previews from language-skill activities and keeps all five routes. A concise privacy note replaces the oversized global unavailable-state notice.
- [IMPLEMENTED — NOT VERIFIED] Free Talk and Role-play use shared headers and distinct purpose framing. Role-play cards expose scenario setting, objective, stable scenario identity and text-preview action.
- [IMPLEMENTED — NOT VERIFIED] Session separates the scripted Buddy prompt, temporary learner response and authored fixed example dialogue. No sample Buddy line reacts to user-entered text.
- [IMPLEMENTED — NOT VERIFIED] Summary describes only the preview that was explored and states that no learner result was recorded.
- [IMPLEMENTED — NOT VERIFIED] Existing iconography/token primitives provide a restrained Buddy mark. No new artwork, microphone, audio playback, STT/TTS, LLM or network capability was introduced.
- [IMPLEMENTED — NOT VERIFIED] Added `test:practice-experience-contract` to Android foundation CI.
- [IN PROGRESS] Run 47343119321 is queued/running against the current FE-UX-04 source and test commits; typecheck, lint, regression and bundle/native outcomes remain pending.
- [BLOCKED] Physical Android visual/accessibility QA remains deferred pending device availability.


## FE-UX-04 and FE-UX-05 continuation — 4 December 2026

### FE-UX-04 — IMPLEMENTED — NOT VERIFIED

- [IMPLEMENTED — NOT VERIFIED] Practice hub, Free Talk, Role-play, scripted Session and Summary have a refreshed hierarchy using shared headers, cards and theme tokens.
- [IMPLEMENTED — NOT VERIFIED] Existing Free Talk/Role-play scenario IDs and authored lines are unchanged. Buddy prompt, temporary learner text and fixed example reply are visually distinct.
- [IMPLEMENTED — NOT VERIFIED] Added `test:practice-experience-contract`; corrected exact-copy assertions in test commit `62e5dfdcb3b7bbe71ee1c027016ced2857bed0e7` after run 47343119321 exposed wording mismatches in the test itself.
- [TESTED] Run 47343516014 passed TypeScript, ESLint, the corrected practice contract, all regression suites, Android/web JS exports, Expo Prebuild and SpeakBuddyAudio autolinking. Gradle APK assembly is the remaining automated step.
- [BLOCKED] Physical Android visual/accessibility review remains deferred.

### FE-UX-05 — IN PROGRESS; AUDIT COMPLETE

- [TESTED] Audited Words list/detail/review, Progress/skill detail, Me/Profile and Settings home/sections plus vocabulary/progress/profile application facades and the Personalization & Progress Tracking specification.
- [IN PROGRESS] Preparing a focused visual pass across these six areas while preserving sample vocabulary, evidence-first progress, read-only local profile and informational Settings boundaries.
- [NOT STARTED] Source implementation, focused UI contract tests and full CI validation.
- No mastery, due review, streak, skill score, CEFR result, profile mutation, fake Settings toggle, export/delete action or new network/data capability is to be introduced.


## FE-UX-05 — Vocabulary, Progress, Profile and Settings — 4 December 2026

**Source commits:** `abd2353b97dcc0f30f6abb9ce7dff437624e3458`, `c7b9bddc72f3801ec93200b43e0da72751ead9e0`, test commit `1ece5a0e00206598a073ecdb8d08376d6b138931`, follow-up fixes `5b751432cc7b0a6f4d868216dc84586d2663288f` and `999ce5a3085cf6abfcc63e4a1957d6ffead07640`.

- [IMPLEMENTED — NOT VERIFIED] Words/search/detail/review have clearer sample-catalogue, meaning/example and temporary review hierarchy.
- [IMPLEMENTED — NOT VERIFIED] Progress and skill detail present evidence-first “NOT YET MEASURED” states without synthetic scores or proficiency estimates.
- [IMPLEMENTED — NOT VERIFIED] Me/Profile retain device-local read-only onboarding values with clearer profile hierarchy.
- [IMPLEMENTED — NOT VERIFIED] Settings home and all six information sections use shared headers/compact surfaces while retaining actual Android text-scale/reduced-motion values and capability boundaries.
- [IMPLEMENTED — NOT VERIFIED] Added `test:learner-evidence-settings-contract` to Android foundation CI.
- [TESTED] Combined CI run 47345313357 passed TypeScript, ESLint, all FE-UX-01–05 contract tests and root regression suites, route/accessibility/layout/contrast, Android/web JS exports, Expo Prebuild and native module autolinking.
- [IN PROGRESS] Gradle debug APK assembly remains active; artifact availability is not yet confirmed.
- [BLOCKED] Physical Android visual/accessibility checks remain open.

FE-UX-05 remains IMPLEMENTED — NOT VERIFIED overall until the APK workflow and manual device acceptance gates are complete.


## Combined FE-UX-01 through FE-UX-05 verification — 4 December 2026

- [TESTED] Run 47345313357 on branch commit `999ce5a3085cf6abfcc63e4a1957d6ffead07640` passed TypeScript, ESLint, design-system, navigation/header, learner-experience, practice-experience and learner evidence/profile/settings contract tests plus every existing root regression group.
- [TESTED] Route registry, accessibility/layout, application-boundary, typed result, theme contrast and design-system tests passed.
- [TESTED] Android and web JavaScript exports, Android SDK/toolchain, Expo Prebuild and SpeakBuddyAudio autolinking passed.
- [IN PROGRESS] Gradle debug APK assembly is the final active CI step. No APK artifact has been confirmed as uploaded.
- [BLOCKED] Manual Android dark/light visual review, TalkBack, 200% text scale, keyboard/focus, safe-area and physical touch-target acceptance remain open.

## Current branch verification and active source development — 4 December 2026

- [x] Workflow 47345313357 completed successfully against code commit 999ce5a3085cf6abfcc63e4a1957d6ffead07640.
- [x] TypeScript, ESLint, FE-UX-01–05 contracts, root regression suites, accessibility/layout, application boundary, route registry, theme contrast and design-system tests passed.
- [x] Android/web JavaScript exports, Expo Prebuild and SpeakBuddyAudio autolinking passed.
- [x] Gradle debug APK assembled and uploaded as speakbuddy-android-debug (58,903,665 bytes).
- [ ] Device installation, TalkBack, 200% font scale, visual, keyboard/safe-area, SQLite restart, Tier L/Tier M PCM and privacy network checks are DEFERRED in Docs/ANDROID_STUDIO_DEFERRED_WORK.md.
- FE-12 adds a policy-injected vocabulary review scheduling core; its tests are now wired into the root CI. Production intervals, persistence and UI connection remain open.
- Continue source implementation without waiting for device checks. Keep curriculum, assessment, mastery, review-interval, schema and retention decisions open until approved.

---

## CONTENT-01 — Educational content validation foundation — 4 December 2026

**Branch:** `feat/android-frontend-foundation`  
**Current source head:** `67fc44093369814bfedadd152a0598aec3174d95`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47393256932

### Implemented source scope

- [IMPLEMENTED] Domain validators exist for vocabulary, grammar, lessons, exercises, phrases, speaking tasks, assessments, conversation scenarios and dialogues.
- [IMPLEMENTED] Source-rights and versioned content-pack manifest validators exist.
- [IMPLEMENTED] Pack preflight combines structure, mandatory review, source-rights and measured asset-integrity checks.
- [IMPLEMENTED] End-to-end content-pack validation requires explicit content-type declarations and returns a pack-build readiness decision only; it does not release, download or install a pack.
- [IMPLEMENTED] FE-12 policy-injected vocabulary scheduler remains independent and disconnected from sample review UI, SQLite and production intervals.

### Verification state at this update

- [TESTED] Workflow 47393256932 passed Expo Doctor (18/18), TypeScript, ESLint, configured root regression suites (including all listed content validators, rights, manifest, preflight and orchestration), Android/web JS exports, Android SDK/toolchain setup, Expo Prebuild and SpeakBuddyAudio autolinking.
- [IN PROGRESS] Gradle debug APK assembly is still active; artifact upload has not run and the workflow has no final conclusion.
- [DEFERRED] Device installation, Android visual/accessibility, SQLite force-stop/relaunch, Tier L/Tier M PCM capture and privacy network inspection remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

### Boundaries

- [SOURCE] `Docs/Educational_Content_Library_Specification (1).md` remains Version 0.1, Proposed for review and approval.
- [OPEN] Final content schema governance, editorial acceptance policy, content data, exact source/legal decisions and pack-release policy are not approved by this implementation.
- [NOT IMPLEMENTED] No pack publication, download, installation, learner-facing content-catalogue integration or production content corpus is claimed.
- [NOT IMPLEMENTED] No assessment scoring, CEFR placement, audio inference, tutor model or pronunciation feedback is added by CONTENT-01.


---

## FE-15 — Read-only local progress projection — 4 December 2026

**Branch:** `feat/android-frontend-foundation`  
**Source implementation commit:** `81333aa000027ccc6d94f230787b8372777931f6`  
**Focused test commit:** `58714809c4ade0a01b4b55957006b501ae1e7876`  
**CI registration commits:** `586eed721bf268943e04484bc3a4e6169d804835`, `07d5bcb2c157fb6546c373ed134c90b60a3a0684`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47396233850

- [IMPLEMENTED — NOT VERIFIED] Added a pure application projection that composes the lesson activity completion metric, caller-policy-driven evidence quality and competency evidence summary.
- [IMPLEMENTED — NOT VERIFIED] Normalizes explicit timezone observation time to UTC and rejects missing/duplicate evidence event IDs.
- [IMPLEMENTED — NOT VERIFIED] Completion is reported independently from evidence eligibility; a completed activity is not automatically treated as competency evidence.
- [IMPLEMENTED — NOT VERIFIED] Empty/inconclusive evidence does not produce zero skill estimates, scores, mastery or CEFR output.
- [IMPLEMENTED — NOT VERIFIED] Added a focused regression harness and registered it in the root package scripts and Android foundation workflow.
- [IN PROGRESS] Final CI run 47396233850 has started against commit 07d5bcb2c157fb6546c373ed134c90b60a3a0684. At the time of this update the runner is in setup; test/typecheck results and APK assembly remain pending.
- [DEFERRED] No SQLite integration or learner UI wiring is added. The schema/event/assignment data model remains proposed in the architecture documents; no product scoring or learner-facing evidence semantics have been approved.

### Next exact step

Inspect workflow 47396233850. Fix any real TypeScript/test failures, then update FE-15 status based on executed evidence. Do not add persistence tables or UI integration until the source schemas and product evidence policies are approved.


---

## FE-15 verification update — 4 December 2026

- [IMPLEMENTED] Added a pure read-only progress projection composing required lesson activity completion, caller-policy-driven evidence quality and competency evidence summaries.
- [TESTED] Workflow 47396706196 passed Expo Doctor, TypeScript, ESLint, the focused progress projection suite and all configured existing root/domain/UI/content regression suites.
- [TESTED] Android and web JavaScript exports, Expo Prebuild and SpeakBuddyAudio autolinking passed.
- [IN PROGRESS] Gradle debug APK assembly is still running; artifact upload and final workflow conclusion remain pending.
- [OPEN] SQLite/event/assignment persistence and learner-facing evidence presentation remain blocked on approval of the proposed schemas and assessment policy.


## FE-16 — Application error envelope validation

- Status: IMPLEMENTED — NOT VERIFIED.
- Added strict runtime validation to the existing application error contract and restricted context to the currently declared allowlist.
- Added regression cases for malformed envelopes and unexpected/sensitive context fields.
- Implementation commit: `989abdae23084e83a7e4854ef80515f8779dfb10`.
- Test commit: `c3a60c3c11e0e5cb0d52fec564e614b8e0d72cc9`.
- Automated verification is pending the workflow triggered by these source changes. No native recovery behaviour or product retry policy is claimed.


### FE-16 verification correction

- Workflow `47398214209` exposed one TypeScript narrowing error for the optional feature field; it was not a runtime test failure.
- Corrected in `cc777c23bfb96a1393aaf7d2caea38c5fa01c257`.
- Corrected verification is running in workflow `47398390133`; FE-16 remains IMPLEMENTED — NOT VERIFIED.


## FE-15 and FE-16 — verification closeout

- FE-15 read-only progress projection: TESTED. Its focused tests and the complete configured CI suite passed in workflow `47398390133`; no SQLite schema or learner UI integration was added.
- FE-16 application error envelope validation: TESTED. Runtime allowlist guard, descriptor validation and regression cases passed in workflow `47398390133`.
- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47398390133.
- Verified Android debug artifact: `speakbuddy-android-debug`, 58,903,664 bytes; artifact digest `sha256:69336052495eec991b2294e561b0f6e13f978156299e728c01257d714df89b5e`.
- Android installation, device behavior, TalkBack and native capture acceptance remain deferred; CI packaging does not close those gates.
- The older CONTENT-01 and FE-15 workflow entries above are historical snapshots; the later successful full workflow also reran the registered content and progress suites.


## FE-17 — Atomic onboarding completion persistence

- Status: IN PROGRESS.
- Existing onboarding completion performs a profile upsert followed by a separate completion-marker update. The two writes will be moved into one transaction using the already-approved learner-profile schema v1.
- No schema changes or new product rules are included.
- Automated repository-level transaction tests are planned; native SQLite interruption/rollback remains deferred to Android device QA.


### FE-17 implementation update — 5 December 2026

- Refactored onboarding profile upsert into a helper that accepts the already-open SQLite connection.
- `completeOnboarding` now performs the profile upsert and completion-marker update inside one `withTransactionAsync` transaction.
- Standalone draft save remains a single upsert.
- Added a deterministic fake-database test suite covering commit, rollback, single-connection use, invalid-draft rejection and preserving the completion marker during later draft updates.
- Source commit: `75ebc4e8a2e7ff705ad02fdb966a8f1a6a9f1aa1`; focused test follow-up: `9c3331262922b76e9964684345e3c50f69a84467`.
- CI workflow `47481951136` is queued. FE-17 remains IMPLEMENTED — NOT VERIFIED until the full workflow passes.


## FE-17 — Atomic onboarding completion persistence — TESTED

- completeOnboarding now writes the existing profile fields and completion marker inside one SQLite transaction on the same connection.
- Standalone draft save remains one upsert; invalid drafts are rejected before database access.
- Focused fake-database tests cover commit, rollback, single-connection use, invalid drafts and preservation of an existing completion marker.
- Corrected workflow 47482054920 passed TypeScript, ESLint, the focused suite, all configured regression tests, Android/web exports, Expo Prebuild, native audio autolinking, Gradle APK assembly and artifact upload.
- CI success does not replace native SQLite force-stop/restart/rollback validation (AND-06/AND-07).

## FE-18 — Lesson player interaction state machine — IN PROGRESS

- Active frontend task: complete the existing six-activity sample lesson player interaction contract.
- Scope is explicitly limited to front-end preview behavior and in-memory state. No real audio, AI, scoring, saved attempts or learner progress.
- Acceptance criteria and ordered subtasks are in Docs/tasks/feat-android-frontend-foundation.md.


### FE-18 implementation checkpoint — 5 December 2026

- Added a typed in-memory lesson-preview interaction state machine for the six sample activity types.
- Wired the lesson player to the state machine and added a dedicated regression suite registered in CI.
- Workflow 47488336865 is running; do not mark FE-18 TESTED until all configured suites and Android packaging pass.


## FE-18 lesson player interaction state machine — 5 December 2026

- [IMPLEMENTED] Added the typed in-memory preview session state machine for the six sample activity types, including response/choice reset, accepted-answer retry behavior, explanation, temporary text acknowledgement and guarded advance/completion.
- [IMPLEMENTED] Connected the lesson player UI to the state machine with duplicate-action protection and accessible choice/feedback semantics.
- [TESTED] Workflow `47488696511` passed TypeScript, ESLint, all configured regression suites including the dedicated lesson preview state-machine tests and learning-experience UI contract, Android/web exports, Expo Prebuild and native speech-module autolinking.
- [TESTED] Gradle assembled and uploaded `speakbuddy-android-debug` (58,903,658 bytes), SHA-256 `1ed2b99e983c3a2244c66107f66c3477c31e03c7c9641c8c9b455145fb1f1980`; artifact expires 12 December 2026.
- [DEFERRED] Physical Android installation, keyboard behavior, Back navigation, TalkBack, 200% font scale, visual QA and native lifecycle validation remain deferred. See `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Boundary: FE-18 remains a temporary sample preview. It adds no microphone/audio, AI, durable attempts, assessment, learner progress or proficiency scoring.

## FE-19 — durable lesson-attempt persistence (5 December 2026)

**Status:** TESTED at source/automated-CI level; Android native persistence remains a device gate.

- Added SQLite schema migration v2 with `lesson_attempts` and `lesson_attempt_events`, including status constraints, per-attempt event-ID uniqueness, foreign-key cleanup and a resumable-attempt index.
- Added a typed local repository to create, load and resume active/interrupted attempts and append domain events.
- Event append and resulting snapshot update run in one SQLite transaction. Exact duplicate delivery is idempotent; invalid transitions do not write.
- Persisted definitions and event payloads use explicit field allowlists. Transcript, audio URI, raw answers and score fields are not persisted.
- Added an application service and connected the six-activity sample player to open/resume attempts and persist activity/attempt lifecycle transitions.
- Sample response text and selected choices remain temporary. Preview completion is not assessment or competency evidence.
- Repository and application integration regression suites are registered in CI.
- Full workflow `47497933446` passed TypeScript, ESLint, all configured regression suites, Android/web exports, Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload for the FE-19/FE-21 source.
- Native SQLite migration, force-stop/relaunch and process-interruption behavior remain Android device gates.

## FE-19 — lesson-attempt persistence and preview integration (5 December 2026)

**Status:** TESTED at source/automated-CI level by workflow `47497933446`; Android SQLite restart and migration checks remain open.

- Added SQLite schema migration v2 with lesson-attempt snapshots and append-only event records.
- Added a typed local repository with transactional event/snapshot updates, duplicate-event idempotency, resumable-attempt lookup and explicit persisted-field allowlists.
- Added an application service to open/resume the six-activity sample lesson and persist activity-start, activity-completion and attempt-completion lifecycle events. It rejects out-of-order transitions and validates the next activity against the saved sequence.
- Connected the sample lesson player to the local attempt service. On reopening, the player restores its activity position; sample response text and selected choices remain transient and are never persisted.
- Added focused repository and application integration regression suites to the Android foundation CI workflow. Application tests cover stale definitions, invalid ordering and recovery after a simulated process stop between activity lifecycle commits.
- Preview completion is not assessment evidence, competency evidence, mastery, a score or CEFR placement. The summary remains a sample preview.
- Android SQLite migration, force-stop/relaunch and lifecycle interruption checks remain device gates under AND-06/AND-07.

## FE-20 — resumable lesson entry point (5 December 2026)

**Status:** TESTED at source/automated-CI level by workflow `47497933446`; physical SQLite restart remains deferred.

- Added `getResumableLessonPreview`, a read-only application query returning only lesson/activity labels and completion counts for the most recently active supported sample lesson.
- The Learn dashboard now shows a Continue sample lesson card with the saved activity, completed/total activity count and an explicit on-device persistence note.
- The resume card routes into the existing player, which restores the saved activity through FE-19.
- Added application-service coverage for safe resume-summary projection and a learner-experience contract asserting the dashboard affordance and privacy copy.
- No sample answer, selected choice, transcript, audio or assessment result is exposed by the resume summary.
- Android force-stop/relaunch and native SQLite behavior remain deferred device gates.

## FE-21 — explicit sample-attempt abandonment (5 December 2026)

**Status:** TESTED at source/automated-CI level by workflow `47497933446`; physical SQLite lifecycle remains deferred.

- Added `abandonLessonPreviewAttempt` in the application layer. It only ends a supported `preview-v1` attempt that is currently active or interrupted.
- Added a confirmation-gated **End this attempt** action in the sample player. The learner can cancel and continue, or confirm to end the attempt and return to lesson detail.
- Abandoned attempts are terminal lifecycle records and are excluded from the resumable query. Starting the lesson again creates a new attempt ID; existing attempt history is not silently deleted.
- Added application regression coverage for active/interrupted abandonment, repeat-abandon rejection, completed-attempt protection and new-attempt creation. Added a UI contract for the confirmation affordance.
- This is sample navigation lifecycle only. It does not create a score, assessment result, competency evidence, mastery or CEFR update.
- Native SQLite behavior and force-stop/relaunch remain AND-06/AND-07 device gates.

## FE-22 — local sample activity history

- Added bounded local history reads across active, interrupted, completed and abandoned lesson attempts; the resumable-attempt query remains separate.
- Added `getLessonPreviewHistory`, which projects only supported `preview-v1` lesson labels, lifecycle state, completed/total activity counts and last-event time.
- Progress shows loading, error, empty and populated history states. Skill areas remain NOT YET MEASURED; sample completion is not assessed learning evidence.
- Repository, application and UI contract suites passed in workflow `47497933446`. Android/web exports, Prebuild and native autolinking also passed.
- Workflow `47497933446` completed successfully, including Android debug APK assembly and artifact upload. FE-22 is TESTED at source/automated-CI level; Android SQLite force-stop/relaunch remains a separate device gate.

## Latest FE-22 automated build evidence

- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47497933446
- Result: SUCCESS — TypeScript, ESLint, all configured regression suites, Android/web exports, Expo Prebuild, speech-module autolinking, Gradle APK assembly and artifact upload.
- Artifact: `speakbuddy-android-debug`, ID `15923658999`, 58,903,660 bytes, expires 12 December 2026.
- Artifact archive digest: `sha256:07eb59eeac557c8467e74347f7b6053c6c758b79b78475abda4d0a0f8f3829a1`.
- This does not close Android process-restart, TalkBack, large-font or physical-device speech-capture checks.


## FE-23 — Progress history refresh on tab re-entry (5 December 2026)

**Status:** TESTED at source/automated-CI level by workflow `47501072448`; Android SQLite process-restart remains deferred.

- Progress uses Expo Router focus lifecycle to refresh the bounded local history query after the first screen focus.
- The initial mount relies on the existing async-resource load and is not duplicated.
- Added a UI contract asserting the one-time focus guard and retry behavior.
- Full workflow passed TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native module autolinking, Gradle debug APK assembly and artifact upload.
- Artifact `speakbuddy-android-debug`, ID `15925176412`, 58,903,670 bytes; digest `sha256:d7bd6a72a3f3df92742439e3cc8c47b6bb80fe09d234878c4db2f6e9fd315`; expires 12 December 2026.
- This source/CI verification does not establish Android process-restart, TalkBack, large-font or physical-device acceptance.

## FE-24 — Persisted lesson-attempt snapshot validation

**Status:** IN PROGRESS

The next source task hardens the existing schema-v2 local attempt repository. Current `parseSnapshot` performs JSON parsing plus a shallow presence check and then casts to `LessonAttemptSnapshot`. FE-24 will validate the existing domain shape and lifecycle invariants on all reads, reject corrupt records with a safe storage error, and add pure/repository regression tests. It will not modify schema, persisted fields, lifecycle semantics or preview-only boundaries.


## FE-24 — Persisted lesson-attempt snapshot validation (5 December 2026)

**Status:** IMPLEMENTED — NOT VERIFIED (source changes committed; repository tests, TypeScript/ESLint, all configured regressions, Android/web exports, Expo Prebuild and native autolinking passed in workflow 47522196911; Gradle APK assembly remains in progress).

- Added a runtime validator for the exact schema-v2 LessonAttemptSnapshot object shape.
- The validator checks IDs, enums, explicit-time-zone timestamps, nested activity state, sequence numbers, assessment ID sets, receipt uniqueness, terminal state and current-activity invariants.
- It reconstructs the existing starting definition and replays each receipt fingerprint through the established lifecycle reducer. The reconstructed snapshot must exactly match the persisted snapshot.
- All lesson-attempt repository reads use this validation: load, append, resumable list and bounded recent-history list.
- Malformed JSON or impossible persisted state returns a safe DATABASE_CORRUPT application error with feature-only context. No corrupt record is deleted, reset or silently overwritten.
- Added focused tests for valid snapshots, tampering, malformed JSON, invalid shapes, safe error envelopes and no writes/deletes on rejected reads.
- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47522196911


## FE-24 verification closeout — 5 December 2026

**Status:** TESTED at source/automated-CI level. Physical-device acceptance remains deferred.

- Source commit: `d26ce80de6321c4c77e766cf8f62b2bcbdb3ab9e`.
- Workflow `47522196911` completed SUCCESS. TypeScript, ESLint, all configured regression tests, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle debug APK assembly and artifact upload passed.
- Artifact `speakbuddy-android-debug`, ID `15934491435`, 58,903,660 bytes; SHA-256 `67d8fa9c9ba66f7dc3929fe6279807f90a617670b51c6ad2b51dfe8374d60313`; expires 12 December 2026.
- FE-24 is closed for source and automated CI acceptance only. SQLite corruption injection, process restart and Android UI/device acceptance remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

## FE-25 implementation checkpoint — 5 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED.

- Source commit: `9468895baefedfd56e48ff67af6bf776549f070c`.
- Added `src/domain/asyncResourceErrorPolicy.ts` to reject raw Error objects/non-plain values, validate application-error envelopes, copy only allowlisted fields and freeze the result. Unknown failures remain represented by an error state without attaching raw rejection data.
- Extended `useAsyncResource` error state with an optional validated ApplicationError snapshot.
- Progress now removes Retry for DATABASE_CORRUPT and other typed non-retryable errors; unknown and explicitly retryable application errors retain the Retry action.
- Added `scripts/test-async-resource-recovery.mjs`, registered as `test:async-resource-recovery` in package scripts and Android foundation CI.
- [IN PROGRESS] Workflow `47524747556` is the verification run. FE-25 must remain IMPLEMENTED — NOT VERIFIED until every CI step and APK artifact upload succeeds.
- No schema, database mutation, repair/reset, cloud service, account, audio upload or learning-score behavior was added.


- The initial FE-25 CI attempt 47524498183 failed in the focused test because the validator/test harness used strict cross-realm object prototype identity; no typecheck or lint failure was reported. The safe normalizer now accepts cross-realm plain records while rejecting Error/class instances, and the assertion normalizes nested test objects across VM realms. Corrected workflow 47524747556 is the active verification run.


## FE-25 verification closeout — 5 December 2026

**Status:** TESTED at source/automated-CI level. Physical-device acceptance remains deferred.

- Corrected source commit: `286e889666473629862808b9c65a497b2bb50c25`.
- Workflow `47524747556` completed SUCCESS: TypeScript, ESLint, all configured regression tests including `test:async-resource-recovery`, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload passed.
- Artifact `speakbuddy-android-debug`, ID `15935213691`, 58,903,664 bytes; SHA-256 `aaa0c7439d461b1dcc5c63ffafd33fe46ce074d9583f0ec689b76aefb7de9ea2`; expires 12 December 2026.
- Physical-device corruption, restart, TalkBack, large-font and keyboard checks remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


## FE-26 implementation checkpoint — 5 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED.

- Added `src/data/learnerProfileValidator.ts` to validate exact persisted learner-profile fields and allowed enum/value domains before application mapping.
- Updated `learnerProfileRepository.ts` to treat SQLite row data as unknown and validate it before returning state. Invalid data produces a safe `DATABASE_CORRUPT` error with feature-only profile context; reads remain non-destructive.
- Added `scripts/test-learner-profile-validation.mjs` and registered `test:learner-profile-validation` in package scripts and Android foundation CI.
- Workflow `47527201836` is the verification run. Do not mark FE-26 TESTED until the full workflow and APK artifact upload succeed.


## FE-26 verification closeout — 5 December 2026

**Status:** TESTED at source/automated-CI level. Physical-device acceptance remains deferred.

- Source commit: `1fb3d563c7c1d2442135839f36d1776b8c180d5e`.
- Workflow `47527286422` completed SUCCESS. The learner-profile validator suite, TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle debug APK assembly and artifact upload passed.
- Artifact `speakbuddy-android-debug`, ID `15935564896`, 58,903,661 bytes; SHA-256 `e218487c50a8be7e041c318ff1f864756cb9f497232b6e45f19992a1fa4883d5`; expires 12 December 2026.
- The repository read path rejects malformed profile records without repair, deletion, reset or raw-value error leakage.
- Device SQLite corruption/restart, TalkBack, large-font and keyboard checks remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

## FE-UX-06 frontend checkpoint — 5 December 2026

**Status:** IN PROGRESS.

- Focus: learner-facing Grammar, Listening, Pronunciation and Pack Manager route presentation.
- Scope: visual hierarchy, consistent navigation, truthful readiness/blocker communication, accessible interaction contracts and focused regression tests.
- No inactive controls or simulated capabilities will be added for speech, AI, offline audio or pack installation.


## FE-UX-06 verification closeout — 5 December 2026

**Status:** TESTED at source/automated-CI level. Physical-device visual/accessibility acceptance remains deferred.

- Source commit: `74eaaaaeca2945fed88e6f7e831984cd3d899e6e`.
- Workflow `47528920172` completed SUCCESS with TypeScript, ESLint, the focused practice-skill route contract, all configured regressions, Android/web exports, Expo Prebuild, native-module autolinking, Gradle APK assembly and artifact upload.
- Artifact `speakbuddy-android-debug`, ID `15937061430`, 58,903,664 bytes; SHA-256 `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`; expires 12 December 2026.

## FE-UX-07 implementation checkpoint — 5 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED.

- Refined Welcome, current-build Privacy notice, the exact five-step onboarding flow and Diagnostic briefing/deferral.
- Privacy notice is reachable from Settings and returns to Settings; no mandatory account, cloud sync, telemetry, microphone, speech processing or fabricated placement was added.
- Added `test:first-launch-experience-contract`. In workflow `47540374098`, TypeScript, ESLint, the new first-launch contract, all configured regression suites, Android/web exports, Expo Prebuild and native-module autolinking passed.
- Gradle APK assembly was still in progress at the last check; artifact upload had not started. Keep FE-UX-07 open until a complete successful workflow and artifact upload are confirmed.

## FE-UX-08 implementation checkpoint — 5 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED.

- Added a pure Android Back decision helper for the five learner tab roots; nested/non-tab routes delegate to Expo Router.
- Tab-root Back behaviour returns non-Learn tabs to Learn and requires a second Back press within two seconds to exit from Learn.
- Active lesson-player Back opens Keep learning / Save and exit / End attempt choices. Save and exit preserves the active local attempt; explicit End attempt uses the existing abandonment use case.
- Added `test:android-back-navigation` and registered it in Android foundation CI. TypeScript, lint, regression and native APK validation for this slice are pending the combined workflow.


## FE-UX-09 implementation checkpoint — 5 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED.

- Added a pure learner-route access policy covering public entry routes, incomplete onboarding, diagnostic briefing/deferral and completed learner access.
- Added a root-level Expo Router guard that reads the existing local learner profile before protected learner routes render. Corrupt or unreadable profile data is not reset or bypassed.
- Added an allowlist for same-app return destinations and rejects external URLs, scheme-relative paths, traversal, encoded path separators, query/hash injection, onboarding/privacy/setup paths and development-only routes.
- Direct learner links now carry a validated internal destination through Welcome, Privacy, Onboarding and Diagnostic so a learner returns to the intended route after completing setup and deferring the current inactive assessment.
- Added `test:learner-route-access`, updated `test:first-launch-experience-contract`, and registered the new suite in Android foundation CI.
- Full CI and APK artifact upload are pending. Do not mark FE-UX-09 TESTED before the combined workflow completes successfully.


## FE-UX-07 / FE-UX-08 / FE-UX-09 verified closeout — 5 December 2026

**Status:** TESTED at source/automated-CI level. Physical Android acceptance remains deferred.

- FE-UX-07: Welcome, current-build Privacy notice, exactly five onboarding answers, local draft resume, and diagnostic briefing/deferral. No microphone, recording, placement score, cloud sync or live AI was introduced.
- FE-UX-08: Android hardware-Back policy for learner tab roots and active lesson Keep learning / Save and exit / End attempt flow. Nested routes retain Expo Router navigation; explicit End attempt uses the existing abandonment use case.
- FE-UX-09: Root guard protects learner routes using the local learner profile; corrupt/unreadable profile state is not bypassed. Safe internal return destinations are allowlisted and retained through Welcome → Privacy → Onboarding → Diagnostic.
- Workflow `47543376464` completed SUCCESS on commit `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`. TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload passed.
- Artifact `speakbuddy-android-debug`, ID `15943411074`, 58,903,660 bytes; archive SHA-256 `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`; expires 12 December 2026 at 16:53:51 UTC.
- [DEFERRED] Device first-launch/deep-link cold-start, hardware-Back and Android Alert behaviour, TalkBack, large fonts, keyboard/safe area, restart and real-device lifecycle checks remain separately tracked in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


## FE-UX-10 — Daily local reminder (source implementation)

**Status:** IMPLEMENTED — NOT VERIFIED

- New protected `/reminders` route is linked from Settings → Learning.
- SQLite schema v3 stores enabled/time/notification identifier in `local_reminder_settings`; persisted values are runtime-validated and malformed rows are rejected without data repair/reset.
- Expo Notifications schedules a repeating local notification for Android/iOS. Android channel setup precedes permission request; permission is requested only after the learner enables the reminder.
- Denial keeps the reminder off; changing an active time schedules a replacement before cancellation of the old schedule, and cancels the replacement if persistence fails.
- Disabling cancels the recorded schedule and persists the off state. Notification taps with the app-generated Learn payload open the Learn tab.
- No remote push token, backend, cloud sync, analytics or learner activity upload was added. Streak tracking/repair remains NOT STARTED under BL-23.
- Workflow `47547477986` on corrected source commit `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6` passed TypeScript and focused local-reminder regressions; all remaining workflow/APK steps are pending.
- [DEFERRED] Real Android permission, delivery timing, reboot/Doze, app restart, cancellation, notification tap and TalkBack acceptance remains separate.


## FE-UX-10 verification closeout — 6 December 2026

**Status:** TESTED — source and automated CI acceptance; device acceptance remains deferred.

- Reminder source implementation includes schema v3 local settings, strict persisted-row validation, permission-on-enable, local repeating schedule, safe schedule replacement/rollback, disable cancellation and Learn notification-tap routing.
- Workflow 47547477986 on source commit 46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6 completed SUCCESS. All 65 numbered workflow steps passed, including TypeScript, ESLint, all configured regression tests (including `test:local-reminders`), Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and upload.
- Artifact: `speakbuddy-android-debug`, ID `15945285473`, 59,667,020 bytes; SHA-256 `5154aea226523b703c6225ca68ad458a210fcb04e510eb780a3a028a2402c708`; expires 12 December 2026 at 17:43:13 UTC.
- [DEFERRED] Actual Android notification permissions/delivery, timezone accuracy, cancellation, reboot/Doze, process restart, notification-tap launch paths, TalkBack and large-font behaviour remain AND-18a–AND-18g. Build success is not device acceptance.
- [SUPERSEDED] Streak calculation and missed-day recovery are now tracked under FE-UX-11/BL-23 and ADR-003. Reminder state does not award practice or streak credit.

**Subsequent source tasks:** FE-UX-11 streak/recovery, FE-UX-12 privacy data controls and FE-UX-13 responsive navigation were selected under the user's delegated engineering decision authority. Their latest verification state is recorded in the appended task sections.


## FE-UX-11 — Local practice streak and weekly recovery (6 December 2026)

**Status:** IMPLEMENTED — NOT VERIFIED; CI/device acceptance pending.

- ADR-003 records the delegated MVP decision: one completed required activity in an approved versioned lesson qualifies the local date; sample previews, app opens and reminders never qualify.
- One learner-claimed, free recovery day is available per ISO week, only for the preceding missed date after a real practice day. Recovery records never count as practice and cannot chain.
- SQLite schema v4 adds local streak activity and recovery ledgers. A qualifying lesson activity is written in the same transaction as its accepted attempt event. Events are idempotent; persisted rows are validated before use.
- Progress shows actual practice and recovery days separately, with an honest empty state until approved learning events exist. Existing sample preview lessons do not create a streak.
- Source checkpoint: `bde70590e9b6803fce5ed16ff83deff242300706`; subsequent corrections include typed application-error handling, action naming/callback cleanup and weekly recovery edge-case tests.
- Workflow `47622517669` is the current full Android foundation CI run for the source checkpoint at this documentation update. Its final conclusion has not yet been confirmed.
- [DEFERRED] Android SQLite migration/restart, timezone/DST, recovery date, TalkBack and large-font checks are tracked as AND-19a–AND-19f. No device acceptance is claimed.
- [NOT IMPLEMENTED] Vocabulary review and speaking sessions do not yet emit eligible streak events. Configurable weekly practice schedules remain a separate P-04 decision.



## FE-UX-11 — Local practice streak and weekly recovery

**Status:** IMPLEMENTED — NOT VERIFIED; full CI and device acceptance pending.

- ADR-003 defines the user-delegated v1 rule: one completed required activity in an approved lesson version qualifies the date; previews, app opens and reminders never qualify.
- One free learner-claimed recovery is available per ISO week for yesterday only after a real practice day; it is a separate record and cannot chain.
- SQLite v4, strict local streak repositories/domain rules, accepted lesson-attempt transaction integration and Progress UI are in source.
- Practice and protected rest days are displayed separately; the streak is not competency or CEFR evidence.
- Workflow 47623762514 is the CI run for the streak and local-data slice before the responsive pass; it was superseded by the newer responsive commit and did not complete full APK verification.

## FE-UX-12 — Local learner data export and deletion

**Status:** TESTED in automated CI (workflow 47629933249); Android device acceptance remains DEFERRED.

- ADR-004 defines the local-only data inventory and deletion boundary.
- Versioned JSON includes allowlisted profile, full attempt/activity metadata, reminder preference, practice dates/time zones and protected rest days. A 2 MB cap prevents oversized native share-sheet payloads.
- Settings → Privacy & Data previews categories/counts before the native Android share sheet. The app does not upload the JSON.
- Deletion requires destructive confirmation, cancels the local reminder first, then transactionally deletes six learner-owned SQLite tables while preserving schema and separate app/content assets.
- Full regression tests cover privacy allowlist, internal identifiers, size cap, cancel-before-delete ordering and failure safety. All passed in workflow 47629933249; Android share/delete/TalkBack checks remain AND-20.

## FE-UX-13 — Responsive tablet/foldable navigation and reading width

**Status:** IMPLEMENTED — NOT VERIFIED; CI and real device/window acceptance pending.

- At 768dp and wider, the five existing tabs move to a 216dp left material navigation rail; compact windows retain bottom navigation.
- `useWindowDimensions` responds to runtime window-size changes. Shared screens use a 960dp maximum width and responsive 20/32dp gutters.
- Expo orientation is no longer portrait-locked so landscape/tablet/foldable postures are possible.
- Master-detail screen composition and physical foldable/hinge behavior remain outstanding; AND-21a–AND-21c track device acceptance.


## FE-UX-14 — Editable device-local learner preferences (6 December 2026)

**Status:** TESTED in automated CI (workflow 47629933249); Android device acceptance remains DEFERRED.

- Profile and Settings → Learning link to a five-step editor prefilled from the saved learner profile.
- The editor covers goal/optional detail, target timeline, daily minutes, native language and self-reported comfort.
- The repository validates allowed enum values, language constraints and goal-detail bounds before storage access. It updates the existing learner row inside one SQLite transaction.
- The update preserves onboarding completion, original onboarding completion timestamp, diagnostic status and profile creation time.
- Unsaved changes remain local to the editor; Cancel/back discards them. Successful save returns to the originating route.
- ADR-005 explicitly prohibits automatic plan rebuild, diagnostic rerun or CEFR inference. The current four-week plan remains a sample outline.
- New regression suites `test:profile-editing` and `test:profile-editing-ui` cover transaction, rollback, invalid input, route exposure and capability copy.
- Full CI/APK passed in workflow 47629933249; physical Android save/cancel/navigation/TalkBack/large-font checks remain deferred under AND-22.


## FE-UX-15 — Responsive vocabulary master/detail workspace (6 December 2026)

**Status:** TESTED in automated CI (workflow 47629933249); Android tablet/foldable acceptance remains DEFERRED.

- The Words tab now switches to a side-by-side master list and selected-word detail panel at 1024dp and wider.
- Below 1024dp, the existing phone list and dedicated /word/[wordId] detail route remain unchanged.
- Wide-screen selection is stateful and accessible. Search changes the filtered list; if a selection disappears, the first remaining result is shown.
- The detail panel continues to label entries as sample words and does not imply pronunciation audio, Core-3000 coverage, spaced review, retention or mastery.
- The 1024dp breakpoint and route integration are covered in the responsive layout regression suite. Full suite passed in workflow 47629933249; physical tablet/foldable acceptance remains AND-21.
- Physical tablet/foldable, split-screen, TalkBack and 200% font acceptance remains deferred under AND-21d–AND-21e.



## Browser end-to-end profile acceptance supplement — 6 December 2026

- The standalone Playwright smoke workflow now exercises Welcome → Privacy → five-step onboarding → diagnostic deferral → persisted Profile → five preference edits → save → return to Profile.
- It asserts the edited goal, target timeline, daily minutes, native language, speaking-comfort value and unchanged diagnostic status.
- It reopens the editor, changes the goal and cancels; the test asserts the unsaved value is absent from the persisted profile.
- Runs at 390×844 and 1280×900 with horizontal-overflow and browser runtime-error checks, and captures profile-editor/profile-summary screenshots.
- The workflow result for this expanded journey is pending; BL-26 remains IN PROGRESS until the current run succeeds. Pixel-diff baselines are not implemented.


## Browser learner E2E verification boundary — 6 December 2026

- [SUPERSEDED — HISTORICAL] An earlier browser attempt encountered a web SQLite open failure. The later full browser E2E run demonstrates that the current Expo web SQLite path can persist and read the learner profile within a single browser session.
- [TESTED — BROWSER] Workflow 47658076938 completed SUCCESS. It exercised Welcome → Privacy → five-step Onboarding → diagnostic deferral → Learn, all five tabs, local Profile read, all five preference edits, save/return verification and a second edit cancelled without persistence.
- Browser checks include axe WCAG 2.2 AA on Welcome/Privacy and learner-tab accessibility/overflow checks at the recorded viewports. Screenshots are artifact 15991590588.
- [LIMIT] Browser-session persistence is not proof of native SQLite process-restart durability, Android migration behavior, native notifications/share sheet, TalkBack or hardware navigation. Those remain AND-18–AND-22 device gates.


## FE-UX-14 validation hardening — 6 December 2026

- Profile preference writes now validate non-`other` language codes against the onboarding language allowlist, rather than accepting any syntactically valid two/three-letter code.
- Existing English-only language display names and current localized labels are both accepted for supported codes, preserving backward compatibility for saved profiles.
- Added regression cases for unsupported codes, mismatched language names, localized labels, legacy names and learner-entered `other` values.
- Existing transaction, rollback, onboarding-completion and diagnostic-preservation rules are unchanged.


## Combined frontend CI verification — 6 December 2026

- Branch head `6ef917367e80e6e62f4523f945af4458fa145bf1` passed Android workflow [47629933249](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933249): Expo Doctor/configuration, TypeScript, ESLint, all registered regression tests, Android/web exports, Prebuild, native module autolinking, Gradle APK assembly and artifact upload.
- Android debug artifact `15979602894` (`speakbuddy-android-debug`, 59,667,029 bytes; expires 13 December 2026 09:10:39 UTC).
- Browser workflow [47629933155](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933155) passed web export, DB-independent Welcome/Privacy interactions at phone/tablet/desktop widths, overflow/runtime checks and screenshot upload. UI artifact `15979287647` (`speakbuddy-web-ui-smoke`, 441,017 bytes; expires 13 December 2026 08:51:44 UTC).
- FE-UX-11–FE-UX-15 / BL-23–BL-26 are TESTED at automated CI level. Physical Android acceptance AND-19–AND-22 remains DEFERRED. No live AI/STT/TTS, approved curriculum or Phase 2 behavior is claimed.

## Automated browser accessibility verification — 6 December 2026

- Added axe-core WCAG 2.0 A/AA, WCAG 2.1 A/AA and WCAG 2.2 AA scans to the standalone browser smoke suite.
- Audited Welcome at 360/768/1280px and expanded Privacy at 390/1280px, alongside accessible-control, runtime-error and horizontal-overflow checks.
- The first scan exposed a 4.44:1 gold-text contrast ratio on the nested Privacy card. Light-theme gold and tertiary tokens were darkened, and a focused contrast regression now checks both colours against the observed nested-card surface.
- Browser workflow [47635194308](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47635194308) completed SUCCESS; screenshot artifact 15980893471.
- Android workflow 47635204338 has passed the design-token contrast regression and is completing the native build gate.
- This is automated web-DOM coverage only. Android TalkBack, 200% text scale, focus/keyboard behavior and physical-device acceptance remain open.

## FE-UX-16 shared accessibility contract expansion — 6 December 2026

- Added source-level regression checks for scalable heading semantics, named buttons and disabled/busy states, 48dp minimum button heights, radio selection semantics, progressbar values, live/busy state announcements, keyboard-aware scrolling and explicit accessibility labels for the five learner tabs.
- Expanded browser axe and overflow scans to the opened Welcome explainer state at 360/768/1280px. Browser workflow 47637106329 passed.
- The shared accessibility contract step passed in Android workflow 47637173411. Final APK assembly was still in progress at the last status check.
- FE-UX-16/BL-47 remain pending full Android workflow success. Native TalkBack, 200% text scale, keyboard/focus and device acceptance remain deferred.

## FE-UX-17 — NativeWind, SQLite startup and learner route continuity — 6 December 2026

- [IMPLEMENTED] NativeWind is configured with `darkMode: "class"` in `tailwind.config.js`; the configuration regression test is registered in Android foundation CI.
- [IMPLEMENTED] SQLite v3 reminder table CHECK syntax was corrected. `scripts/test-database-migrations.mjs` executes the current schema statements against Node SQLite and asserts six tables and two indexes.
- [IMPLEMENTED] Privacy → Onboarding and Onboarding → Diagnostic use structured Expo Router route/params objects.
- [IMPLEMENTED] Root Expo Router Stack remains mounted while a protected-route access check runs. An opaque overlay blocks interaction and assistive-technology access until a decision is resolved, preserving navigation state.
- [IMPLEMENTED] Profile refreshes its local presentation when returning from the preference editor.
- [TESTED — BROWSER] Browser E2E workflow 47658076938 completed SUCCESS, with artifact 15991590588. It covers first-launch routing, profile read/edit/save/cancel and responsive learner navigation.
- [TESTED — ANDROID CI STEPS] Workflow 47658089787 passed the NativeWind and SQLite migration regression steps, TypeScript/ESLint, registered test suites, Android/web JS exports, Prebuild and native autolinking. APK assembly is still in progress; do not mark the full native workflow complete until that run succeeds.
- [DEFERRED — DEVICE] Native migration/restart, TalkBack, hardware Back, 200% font size, keyboard/focus, notifications, share/delete and physical-device acceptance remain open.

## FE-UX-18 — Device-local appearance preference (6 December 2026)

**Status:** IN PROGRESS — browser verification passed; full Android foundation CI/APK gate pending.  
**Tracking:** BL-49.  
**Active source branch:** `feat/android-frontend-foundation`.

- [IMPLEMENTED] SQLite schema v5 adds `local_appearance_settings`, a separate app-preference table with the allowlisted `system`, `light` and `dark` values. It is not learner-progress data.
- [IMPLEMENTED] Repository/application facade reads and transactionally saves the preference. A missing row defaults to System; unsupported values are rejected.
- [IMPLEMENTED] Root `AppearancePreferenceProvider` applies saved choices through NativeWind. A read failure falls back to System and exposes a retryable error state; failed saves preserve the previous preference.
- [IMPLEMENTED] Settings → Appearance exposes System, Dark and Light as a radio group with names, hints and explicit `aria-checked` state.
- [TESTED — SOURCE SUITE] `test:appearance-settings` is registered in Android foundation CI and covers migration, default, all three persisted values, invalid-value rejection, provider wiring and Settings contracts.
- [TESTED — BROWSER] Workflow [47661313286](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661313286) completed SUCCESS on source commit `220e9fbd3a868217e651edebf43f048811cf6233`. Playwright selected Dark, Light and System, confirmed checked state and rendered theme surfaces, reloaded to verify System persistence, and passed axe/overflow checks. Artifact `speakbuddy-web-ui-smoke`, ID `15993355811`.
- [IN PROGRESS — ANDROID CI] Workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is the current-head Android foundation run for source/test head `eaa2927443227e57978df932e56d412cf6d5406b`; its full regression and APK result are pending. Previous run 47663164954 was cancelled by the newer push before APK upload.
- [DEFERRED — DEVICE] AND-23 covers OS theme changes, explicit Light/Dark overrides, process-restart persistence, accessibility selection announcements, font scaling and real Android surface contrast. Browser and CI evidence do not close device acceptance.
- No backend, mandatory account, synchronization, telemetry or cloud preference service was introduced.

## FE-UX-19 — Route-level browser accessibility and responsive acceptance (6 December 2026)

**Status:** IN PROGRESS — browser route coverage TESTED; Android CI/APK verification pending. **Tracking:** BL-50.

- [TESTED — SOURCE AUDIT] Confirmed the existing browser journey covers Welcome/Privacy, onboarding and diagnostic deferral, the five learner tab roots, Profile edit/save/cancel, and Settings → Appearance; detailed lesson, speaking, vocabulary review, skill-detail, reminder, Pack Manager and other Settings routes were not all included in rendered axe scans.
- [IMPLEMENTED — NOT VERIFIED] Added a reusable route audit to `scripts/test-ui-smoke.mjs` after learner onboarding. It navigates 23 existing secondary learner routes and checks rendered heading availability, runtime exceptions, configured axe WCAG 2.2 A/AA rules and horizontal overflow at 390×844.
- [IMPLEMENTED — NOT VERIFIED] Added 768×1024 and 1280×900 route checks for Learning Path, Lesson Player, Grammar, Words, Progress and Learning Settings. A per-route screenshot is saved; failures include the route URL, visible text, runtime error detail and screenshot.
- [TESTED — BROWSER] Workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) completed SUCCESS (12/12 steps) on source commit `8e5dcb12806f8772744ebc1691c58f190b8236af`. It covered 23 secondary routes at 390×844 plus Path, Lesson Player, Grammar, Words, Progress and Learning Settings at 768×1024 and 1280×900; axe WCAG 2.2 A/AA and overflow checks passed. Artifact `15992952661`.
- [IN PROGRESS — ANDROID CI] Workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is the current-head Android validation run. The earlier run 47663164954 was cancelled before the APK gate completed.
- [TESTED — BROWSER] Four defects were corrected from route-audit evidence: Role-play nested-card violet contrast (4.29:1 → 4.58:1), shared OptionCard radio checked state, Daily Reminder switch aria-checked and Pack Manager success-label contrast (4.19:1 → 4.80:1). The final route audit and follow-up Grammar selection interaction passed with axe rules unchanged.
- [IN PROGRESS — ANDROID] Await full Android foundation workflow and APK artifact; no device acceptance inferred.
- [DEFERRED — DEVICE] TalkBack, hardware Back, keyboard, tablet/foldable and 200% font-scale acceptance stays in AND-01–AND-23.

## FE-UX-19 interactive radio-state verification — 6 December 2026

- [TESTED — BROWSER] Added to `scripts/test-ui-smoke.mjs` a real Grammar radio interaction: three options initially expose `aria-checked=false`; clicking option two changes state to `false/true/false`, with exactly one checked radio. Workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) completed SUCCESS (12/12 steps) on commit `eaa2927443227e57978df932e56d412cf6d5406b`; artifact 15994166968.
- [IN PROGRESS — ANDROID CI] Current foundation workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) has passed the registered suite, Android/web exports, Prebuild and speech-module autolinking; Gradle debug APK assembly is in progress and artifact upload is pending.

## FE-UX-19 Grammar radio interaction verification — 6 December 2026

- [TESTED — BROWSER] Workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) completed SUCCESS (12/12 steps) on source/test commit `eaa2927443227e57978df932e56d412cf6d5406b`.
- Playwright confirmed the Grammar preview exposes three radios initially unchecked, selecting option two updates the state to `false / true / false`, and exactly one radio is checked. The route scan and wide-screen checks remained green.
- Screenshot artifact `speakbuddy-web-ui-smoke` ID `15994166968`, 2,327,002 bytes, expires 13 December 2026 at 15:04:19 UTC.
- [IN PROGRESS — ANDROID CI] Workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is the current-head Android foundation run. It has passed 68 steps and is preparing the Android SDK/native toolchain; artifact upload is not yet available.


## Phase 2 Debate and Group Discussion frontend prototype — 6 December 2026

- Added Practice entry cards and two protected learner routes for Debate and Group Discussion.
- Both route flows are complete as text-only UI previews: overview, briefing, sequential scripted session turns, pause/resume and sample summary.
- Debate uses one simulated scripted opponent; Group Discussion uses three distinct simulated roles. Each shows one active speaker at a time.
- Typed sample input is held in component state and cleared after submit. No transcript, audio, profile, learning attempt, score, progress or analytics is persisted or uploaded.
- Browser workflow 47668615698 passed the two end-to-end prototype flows with axe WCAG 2.2 A/AA, runtime and overflow checks; artifact 15995532854.
- Android workflow 47668675021 on code/test commit 52a1351d516fd9136776598681da24a7f68c4824 passed TypeScript, ESLint and registered regressions including Phase 2 preview state and route access tests. Android/web bundle exports passed; Gradle packaging/artifact upload are pending.
- This is UI prototype completion only. Phase 2 product/curriculum/legal/safety/assessment approvals, licensed content, model/runtime selection, device speech benchmarks and Android device accessibility acceptance remain open.


## Latest frontend closeout — 6 December 2026

The learner frontend work through FE-UX-20 is verified at automated source/browser/CI scope. Android workflow 47668675021 completed SUCCESS (78 steps) on source/test commit 52a1351d516fd9136776598681da24a7f68c4824 and uploaded speakbuddy-android-debug artifact 15996204278 (59,667,029 bytes; SHA-256 70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd). Browser workflow 47668615698 passed the Debate and Group Discussion UI journeys, route accessibility, runtime and responsive overflow (artifact 15995532854).

Verified UI scope includes the five learner tabs, first-launch/profile/settings, local streak and privacy workflows, responsive vocabulary workspace, appearance choice, route-level browser audits and the text-only Debate/GD prototypes. This does not mean production diagnostic assessment, adaptive curriculum, Core-3000 vocabulary, listening audio, VAD/STT/LLM/TTS, scored pronunciation or production Phase 2 AI is complete.

Physical Android acceptance remains deferred under AND-01–AND-23. The next source-side work must not invent a new learning feature: backlog items requiring product, curriculum, licensing, age/privacy, model/runtime or assessment approval remain gated. See ROADMAP_BACKLOG.md and PHASE_2_DECISION_REGISTER.md.

## Full responsive learner route verification — 6 December 2026

- FE-UX-21 / BL-52 extends rendered accessibility/responsive acceptance from selected wide routes to all 25 learner routes.
- Browser workflow 47673221408 completed SUCCESS (12/12 steps) on commit bd2dfd4386aa246606cd4dfca7bac2013edd9284.
- Verified 100 route/viewport combinations: every route at 360×800, 390×844, 768×1024 and 1280×900, with axe WCAG 2.2 A/AA, runtime-error and horizontal document/body overflow checks.
- Screenshot artifact speakbuddy-web-ui-smoke ID 15997474099, 2,756,600 bytes, SHA-256 6c523028329f6d022de0e8303c08cafc0cbea2c6da2c8618a9facd0e89ea4b86.
- The separate Android workflow 47673221449 passed all registered tests/exports but its first APK attempt encountered Maven Central HTTP 429 while resolving Gson 2.9.1 for the existing Foojay Gradle plugin. Attempt 2 was started; this is external dependency rate limiting, not an application compile/test failure.
- Browser checks do not replace physical Android TalkBack, 200% font-scale, split-screen/foldable, keyboard or lifecycle acceptance.

## Latest frontend QA closeout — 6 December 2026

- FE-UX-21 / BL-52 is TESTED at browser scope. Workflow [47673221408](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221408) passed all 25 registered learner routes at 360×800, 390×844, 768×1024 and 1280×900: 100 route/viewport combinations.
- Each route/viewport received axe WCAG 2.2 A/AA, browser runtime-error and horizontal document/body overflow checks. No axe rules were weakened; the run completed 12/12 workflow steps. Screenshot artifact 15997474099.
- Debate and Group Discussion are included as complete text-only UI prototypes (overview, briefing, scripted turns, pause/resume, illustrative summary). They are not live AI, speech, transcript, scoring or progress features.
- The current branch tip is `bd2dfd4386aa246606cd4dfca7bac2013edd9284`. This route-matrix update changed only `scripts/test-ui-smoke.mjs`; application source remains the app/test commit `52a1351d516fd9136776598681da24a7f68c4824`.
- The latest completed Android debug APK is artifact `15996204278` from workflow [47668675021](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021), 59,667,029 bytes, archive SHA-256 `70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd`. It contains the current application source.
- Android workflow [47673221449](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221449) is rebuilding the test-only branch tip. Attempt 1 failed during external Maven Central Gson resolution with HTTP 429; attempt 2 passed steps 1–72 and was still at Gradle APK assembly at the last check. No artifact from attempt 2 is recorded yet.
- Physical Android acceptance AND-01–AND-23 remains DEFERRED. APK packaging and browser viewport testing do not establish TalkBack, 200% font scaling, Android keyboard/Back behavior, SQLite process restart, notification delivery, privacy network inspection, foldable behavior or microphone performance.
- No further learner-facing feature is pulled into scope without its required curriculum, content/licensing, policy, assessment or model/runtime approvals. Use `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md` for the next executable acceptance step.

## Backend phase kickoff — 6 December 2026

- Backend work now proceeds as device-local application/data engineering, not as a new remote learner API. The approved MVP remains SQLite-first and on-device; remote delivery is limited to static manifest/packs.
- BE-01 has been pushed in commit `736a029c06fdc7d48fef2ec19dabded96b1202da`: schema version is explicit, invalid/newer database versions are rejected safely, and migration tests cover schema v0–v5 upgrades, preserved rows, constraints, idempotence, rollback and forward-schema rejection.
- Android workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) is currently validating the change. Do not mark BE-01 TESTED until the migration test and complete workflow pass.
- The next workstreams and their gates are recorded in `Docs/BACKEND_IMPLEMENTATION_PLAN.md`. Content schema/corpus, assessment rubric, production model artifacts, licenses and device performance remain approval/evidence dependencies.


## Backend BE-01 verification closeout — 6 December 2026

- **Status: TESTED at source/automated-CI scope.**
- Commit: `736a029c06fdc7d48fef2ec19dabded96b1202da` — explicit SQLite schema version 5 and safe rejection of invalid/newer schema versions.
- Android workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) completed successfully. All 74 steps passed, including the in-memory migration suite, TypeScript, ESLint, registered regression tests, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.
- Migration coverage includes fresh install, upgrade from schema v0–v5, row preservation, schema/index/foreign-key and singleton constraints, idempotent rerun, transactional rollback and rejection of a newer schema.
- **Not implied:** physical Android migration, process-restart persistence, TalkBack or device acceptance. These remain separate device gates under the Android runbook and Task 02 of `Docs/tasks/50-task-backend-completion-tracker.md`.
- Canonical 6-page/50-task progress: **1/50 complete**. Next source-side task: Task 03, local repository/data-contract audit. Task 02 remains deferred pending device access.


## Backend Task 03 — local repository/data-contract audit — 6 December 2026

- **Status: TESTED as a source audit/documentation deliverable.** Audit report: `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md`.
- Inspected six local SQLite repositories: learner profile, lesson attempts, streak ledger, local reminders, appearance settings and local learner-data deletion. Also reviewed database initialization, persisted-row validators, shared application errors, application orchestration and the registered repository regression scripts.
- Existing workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) passed the related local reminder, streak, export/deletion, profile transaction/edit/validation, lesson-attempt repository, migration and appearance tests, plus TypeScript and ESLint.
- Recorded six findings: R-01 profile write validation asymmetry; R-02 generic errors from appearance persistence; R-03 unbounded lesson/streak history reads; R-04 permissive streak claim timestamp parsing; R-05 notification cancellation/database deletion reconciliation; R-06 database-handle cleanup on initialization failure.
- Important governance qualification: `Docs/API_AND_DATA_CONTRACTS.md` and `Docs/ENGINEERING_MODULES.md` are explicitly PROPOSED. The audit evaluates current implementation against documented local-first constraints and records that formal approval is still outstanding; it does not call proposed contracts approved.
- Task 03 completion means the inventory and audit are delivered. R-01/R-02 are assigned to Task 04, R-05 to Task 05, R-06 to Task 06, and R-03/R-04 to Task 07. They are not represented as fixed.
- Canonical tracker progress: **2/50 (4%)**; Page 1 **2/8**. Task 02 remains deferred for physical Android acceptance. Next executable task: Task 04.


## Backend Task 04 — safe local profile/appearance validation — verification checkpoint, 6 December 2026

- Source commit: `99fca3b521a8620b8d2f9da194d63ab2370c71ff`.
- Implemented a strict runtime guard for exact-shape partial onboarding drafts and complete drafts; all supplied enum, minute, text-length and nested language values are allowlisted. `saveOnboardingDraft`, `completeOnboarding` and `updateLearnerPreferences` validate before opening SQLite.
- Persisted learner profile language values now require a known native-language code/label pair, or a non-empty custom `other` language. Valid legacy English labels for supported languages remain accepted.
- Appearance preference writes now return `VALIDATION_FAILED` for invalid input. Malformed or extended persisted projections return `DATABASE_CORRUPT` with settings-safe context. Corrupt values are not overwritten.
- Latest Android workflow [47686545781](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47686545781): TypeScript, ESLint, all registered regression suites through appearance persistence/corruption, Android and web exports, Expo Prebuild, and native speech-module autolinking have passed. **Gradle debug APK assembly remains in progress; do not mark Task 04 TESTED until the workflow's final conclusion and artifact step are confirmed.**
- Tracker remains **2/50**; Task 04 is IN PROGRESS. Task 02 remains DEFERRED for physical Android SQLite restart acceptance.


### Task 04 verification refresh — 7 December 2026

Workflow 47686545781 passed targeted tests and platform exports but remained stuck at Gradle APK assembly without artifact upload. CI command now includes `--console=plain --stacktrace` (commit `ce5d776214003fb80865bd8c36403a67bd046a01`); replacement workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) is running. Task 04 remains IN PROGRESS and is not included in the 2/50 counter until the replacement workflow and APK artifact are confirmed.


## Backend Task 04 — completed — 7 December 2026

- Source commit: `99fca3b521a8620b8d2f9da194d63ab2370c71ff`.
- Introduced one exact-shape runtime validator for partial and complete onboarding drafts. Partial fields may remain null, while every supplied enum, minute value, text length and nested language selection is validated.
- All learner-profile repository write paths validate before opening SQLite: `saveOnboardingDraft`, `completeOnboarding` and `updateLearnerPreferences`.
- Persisted learner language pairs now enforce supported code/label combinations, valid legacy English labels, or a non-empty custom `other` language.
- Appearance invalid inputs use typed `VALIDATION_FAILED`; malformed persisted appearance projections use `DATABASE_CORRUPT`. Corrupt rows are surfaced without repair or overwrite.
- Focused acceptance workflow [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842) completed SUCCESS. Passed: Expo Doctor, TypeScript, ESLint, onboarding, profile transaction/editing/UI, persisted-profile validation, SQLite migrations, appearance persistence/corruption and local learner data export/deletion regressions.
- The separate broad Android workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) remains stuck at Gradle APK assembly; Task 04 is verified at its defined data-boundary scope and no APK artifact is claimed.
- Six-page tracker: **3/50**, Page 1 **3/8**. Next task: **Task 05 — transaction atomicity and rollback, including R-05 notification/database reconciliation**.


## Backend Task 05 — transaction rollback and reminder reconciliation — TESTED, 7 December 2026

- `src/application/localReminders.ts`: when notification cancellation succeeds but saving the disabled local settings fails, the service checks whether the prior OS schedule still exists. If missing, it recreates the schedule and persists the replacement ID before rethrowing the original failure. If restoration/persistence also fails, it throws a typed `DATABASE_WRITE_FAILED` recovery error and cancels any unpersisted replacement schedule where possible.
- `src/application/localLearnerData.ts`: captures the prior local reminder state before destructive deletion. If reminder shutdown or the SQLite learner-data deletion fails while the reminder was previously enabled, it re-enables/reconciles the reminder before rethrowing the original error. If restoration is denied/fails, it surfaces a typed recovery failure instead of claiming cross-system atomicity.
- Added failure-path coverage for reminder cancellation/save failure, recovery success/failure, and restoring an enabled reminder after failed learner-data deletion.
- Added a real in-memory SQLite rollback test for the six-table learner-data delete and a real SQLite rest-day claim failure-after-insert rollback test.
- Existing onboarding completion, profile preference-edit, lesson-attempt event/snapshot and streak recovery suites were included in the focused regression run.
- Focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698) completed SUCCESS: **22/22 job steps**, including Expo Doctor, TypeScript, ESLint, and all nine registered learner-data/transaction regression suites.
- Finding R-05 is resolved. Tracker: **4/50**, Page 1 **4/8**. Next: Task 06 — SQLite initialization concurrency and close/reopen lifecycle.


## Backend Task 06 — database initialization and handle lifecycle — TESTED, 7 December 2026

- `src/data/database.ts` now centralizes initialization inside one `try/catch` that closes every acquired handle if PRAGMA setup, version inspection or any migration fails.
- Cleanup preserves the original initialization error even when `closeAsync()` also fails.
- Cached promise rejection clears only the promise that actually failed, preventing a stale initializer from clearing a newer retry. Concurrent callers share one initialization promise and the same handle.
- Added `closeDatabase()` and `closeIsolatedDatabaseForTesting()`; each closes only its own cached database and clears the cache after successful close. New opens arriving during close wait for the close and then initialize a new handle.
- Added `scripts/test-database-lifecycle.mjs` and `npm run test:database-lifecycle`. Failure injection covers concurrent callers, PRAGMA/version/migration failures, close failure preserving original error, retry after initialization failure, explicit close/reopen, opens during an active close, isolated QA DB separation and dev-only validation.
- Focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500) completed SUCCESS: **23/23 steps**, including Expo Doctor, TypeScript, ESLint, migration and lifecycle tests, and all local-data regression suites.
- Audit finding R-06 is resolved. Tracker: **5/50 (10%)**, Page 1 **5/8**. Next: Task 07 — application/domain/data boundaries and storage error mapping.


## Backend Task 07 — application/domain/data boundaries and storage errors — TESTED, 7 December 2026

- R-03 — bounded history and complete export: lessonAttemptRepository now limits resumable array reads to 100 and materialized all-history reads to 5,000; reads exceeding those caps throw typed DATABASE_READ_FAILED instead of silently truncating. iterateAllAttempts() streams all rows using Expo SQLite getEachAsync() async cursor. The local data export consumes that iterator, incrementally builds JSON in a single bounded buffer capped at 2,000,000 characters and throws a typed size/read error without returning partial JSON. Streak history queries use explicit limits of 20,000 activity rows and 5,200 rest days, with typed overflow errors. The progress UI explains the non-retryable history-limit condition without offering a misleading Retry action. The privacy settings UI maps the typed export-size error to safe user-facing text.
- R-04 — strict rest-day timestamp validation: src/domain/streaks.ts now exports isValidIsoTimestamp(), requiring an explicit timezone and checking actual calendar dates, leap years, hour/minute/second ranges and timezone bounds (maximum ±14:00). Both rest-day claim input and persisted claimed_at values use this contract. Invalid caller input is typed VALIDATION_FAILED; invalid persisted data is reported as DATABASE_CORRUPT.
- Application/domain/data boundary: profile presentation mapping was moved from src/data/profilePresentation.ts to src/application/profilePresentation.ts; the learner-profile application facade now imports the application mapper. A recursive domain-source test guards against React/Expo, application and data dependencies. Existing presentation screens remain barred from direct data repository imports. Typed error normalization and retry-policy tests remain in the focused suite.
- Added tests for strict/invalid timestamps, real persisted rest-day corruption, oversized streak/attempt history, direct cursor streaming, no-partial export on cursor failure, 2M-character export budget and safe UI error copy.
- Focused workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) completed SUCCESS: 26/26 steps, including Expo Doctor, TypeScript, ESLint, all local profile/migration/transaction/reminder/streak/lesson-history tests, application/presentation/domain boundaries, profile mapper and async-resource error policy.
- Audit findings R-03 and R-04 are resolved. Tracker: 6/50 (12%), Page 1 6/8. Next: Task 08 — publish the current SQLite schema/data dictionary and migration policy.


## Backend Task 08 — SQLite schema/data dictionary and migration policy — TESTED, 7 December 2026

- Added `Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md` as an implementation-derived reference for the current schema version 5. It documents all seven tables, each DDL column definition, both named indexes, primary/foreign/unique/check constraints, owner repositories, and current create/read/update/export/delete lifecycle.
- Recorded cross-table and application behaviour: singleton local learner/reminder/appearance rows; event-to-attempt cascade; qualifying lesson activity/streak/rest-day ownership; reminder scheduler compensation (not cross-system atomicity); learner-data deletion transaction order; appearance preference intentionally excluded/preserved; export data allowlist and complete-or-error size handling.
- Documented WAL and foreign-key pragmas, v1–v5 additive migration sequence, per-version transaction and user_version write, invalid/future schema rejection, in-memory upgrade/preservation/rollback tests, and database initialization cleanup/retry behaviour.
- The document explicitly distinguishes observed implementation facts from unresolved retention, encryption, backup, future multi-account, cloud-sync and policy decisions. It does not represent proposed API/data documents as approved.
- Added `scripts/test-schema-data-dictionary.mjs` and `npm run test:schema-data-dictionary`. The parity test extracts current DDL from source and verifies table/column definitions, named indexes, migration versions/transaction wrappers and documented ownership/lifecycle/policy boundaries.
- Focused workflow [47691539897](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47691539897) completed SUCCESS: **27/27 steps**, including Expo Doctor, TypeScript, ESLint, schema/data dictionary parity, SQLite migration/lifecycle and complete local-data regressions.
- Tracker: **7/50 (14%)**, Page 1 **7/8**. Next: Task 09 — reconcile content requirements across curriculum, learning-system and content-library specifications.


## Backend Task 09 — content requirements reconciliation — IN PROGRESS, 7 December 2026

- Drafted `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` (SB-TRACE-001 v0.1). It records source authority/status for the parent product pack, Learning System, curriculum, diagnostic, content library, AI and personalization specifications, plus the Phase 2 decision register.
- The matrix contains 29 requirement rows across parent product, curriculum, learning model, diagnostic, content metadata/governance, AI and personalization. Each row maps its source section, affected records/capabilities, current implementation/test evidence, gap/conflict and approval status.
- Reconciliation distinguishes parent-pack draft requirements, conceptual learning-system baseline, proposed companion schemas and OPEN scoring/legal/runtime decisions. It does not canonize the proposed content schema or approve a CEFR allocation/rubric/model/license.
- Existing code evidence is structural validators/preflight only. Demo curriculum/plan, sample vocabulary, diagnostic deferral and scripted conversation prototypes are explicitly distinguished from production content, placement or AI.
- Added `scripts/test-content-requirements-reconciliation.mjs`, npm command and CI step. The focused workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) is pending final verification after corrections to the Markdown table parser. Do not count Task09 yet.
- Current tracker remains **7/50 (14%)**, Page 1 **7/8**. Task10 canonical content schema approval remains BLOCKED until product-owner and curriculum/editorial review.


## Backend Task 09 — content requirements reconciliation — TESTED, 7 December 2026

- `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` (SB-TRACE-001 v0.1) records eight source-authority entries and 29 requirement rows spanning the parent product pack, curriculum, Learning System, diagnostic, content library, AI, personalization and Phase 2.
- The matrix reconciles 10 conflicts and maps each requirement to affected record/capability areas, current implementation/validator/test evidence, gaps and approval status. It distinguishes parent draft, conceptual baseline, proposal, open decision, structural validator, demo and not-connected production runtime.
- The automated test `scripts/test-content-requirements-reconciliation.mjs` checks all source/evidence files, unique IDs and requirement families, authority labels, implementation/production distinctions and the Task10 approval gate.
- Focused workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) completed SUCCESS: **28/28 steps**. Broader Android foundation workflow [47692959375](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959375) completed SUCCESS: **78/78 steps**, including Gradle debug APK assembly and upload. Artifact `speakbuddy-android-debug` was produced; this does not replace physical-device acceptance (Tasks 02/43/44/48 remain separate gates).
- Task09 is TESTED. Tracker: **8/50 (16%)**; Page 1 **7/8**, Page 2 **1/8**.

## Backend Task 10 — canonical content schema and editorial lifecycle — BLOCKED, 7 December 2026

- Prepared `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` (SB-DEC-CONTENT-001 v0.1) with 10 proposed decisions, current source conflicts, recommended MVP schema boundaries, out-of-scope policies and reviewer sign-off record.
- Awaiting explicit product-owner and curriculum/editorial approval or revisions for canonical JSON interchange, curriculum hierarchy, MVP entity scope, stable IDs/revisions, CEFR/competency metadata, editorial states, provenance/rights, assessment metadata boundaries, localization/accepted variants and pack compatibility.
- No schema is being implemented or described as canonical before this sign-off. Content-specific legal/licensing clearance remains a separate mandatory release gate.

## Backend Task 46 — domain, repository, migration and application integration regression acceptance — TESTED, 7 December 2026

- Added `scripts/test-backend-regression.mjs` and `npm run test:backend-regression`. The runner executes 38 deterministic local regression suites in separate Node child processes, checks for duplicate/missing registrations, continues after a suite failure to report the complete result, and exits non-zero if any suite fails.
- Coverage is grouped across domain contracts, structural content validators, repositories/persistence, SQLite migrations/lifecycle and application integration. The matrix includes duplicate-event idempotency, event identity conflicts, rollback after injected failures, reminder compensation, streak/data deletion transactions, migration idempotence and rollback, strict persisted-row validation, bounded history/export, safe application errors and route/application boundary contracts.
- Added `.github/workflows/backend-regression-acceptance.yml` to run locked dependency installation, Expo Doctor, TypeScript, ESLint and the 38-suite regression matrix on Node 22.13.0.
- Workflow [47760988014](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47760988014) completed SUCCESS; all eight workflow steps passed, including the consolidated runner. This establishes CI regression evidence only, not physical-device acceptance.
- Structural content validator tests do not approve the canonical content schema, curriculum, production corpus, licensing or AI artifacts. Task 10 remains BLOCKED.
- Tracker advanced from **8/50 (16%) to 9/50 (18%)**. Page 6 advanced from **0/8 to 1/8**; other page counts are unchanged.
- Next independent task for audit: **Task 42 — integrate already implemented production local services into learner routes through typed application use cases, without direct SQL/native access**. Preserve demo/unavailable labels for content and runtime capabilities that remain approval-gated.

## Backend Task 42 — learner-route application-service integration and native boundary enforcement — TESTED, 7 December 2026

- Audited learner-facing Expo Router screens and confirmed persisted profile, onboarding, reminders, learner data export/deletion, streaks and pack availability use application-layer facades. Preview-only learning, lesson, vocabulary and practice routes remain backed by explicitly identified sample services. Developer QA routes are isolated and development-only.
- Removed direct `expo-notifications` use from `app/_layout.tsx`. The new `src/application/localNotificationNavigation.ts` owns allowlisted Learn navigation, cold-start response handling, duplicate delivery suppression and listener cleanup; the Expo Notifications adapter remains in `src/data/localNotificationScheduler.ts`.
- Removed direct `Linking.openSettings()` from `app/reminders.tsx`; `openLocalReminderSettings()` now provides a typed application use case and an explicit unsupported-platform result.
- Added a recursive route-boundary regression test, notification navigation lifecycle tests, and supported/unsupported reminder-settings tests. The consolidated backend runner now executes 40 suites.
- Backend workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) completed SUCCESS with Expo Doctor, TypeScript, ESLint and **40/40 suites passed**. The dedicated local-data workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) also completed SUCCESS.
- Audit: `Docs/LEARNER_ROUTE_APPLICATION_AUDIT.md`. This establishes source/CI acceptance; it does not close physical Android acceptance or convert sample content and speech previews into production capabilities.
- Tracker advanced from **9/50 (18%) to 10/50 (20%)**. Page 5 advanced from **0/8 to 1/8**; other page totals remain unchanged.
- Next gate: **Task 10 — explicit product-owner and curriculum/editorial approval of canonical content schema/editorial lifecycle**. Do not implement the canonical contract until this approval is recorded.


## Backend Task 25 — approved lesson progress summary — TESTED, 7 December 2026

- Added `src/application/progressSummary.ts` as a read-only application service over the complete local lesson-attempt iterator. It uses the existing `approved:<version>` lesson marker and existing required-activity completion rule; preview, demo, draft and unknown versions are excluded.
- Added a versioned progress summary for approved attempt lifecycle counts, required activity instances assigned/completed/pending, completion rate and latest approved attempt event time. No derived learner rows are persisted; SQLite remains the source of truth.
- Connected the Progress screen to the application service with loading/error/empty/measured states. Sample activity history remains explicitly separate. Competency status stays NOT MEASURED; no skill score, CEFR level, mastery or recommendation is inferred.
- Added `scripts/test-verified-progress-summary.mjs`, the `test:verified-progress-summary` package command and a consolidated backend regression registration. Updated the Progress UI contract and the demo-progress copy test.
- Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) completed SUCCESS: Expo Doctor, TypeScript, ESLint and **41/41 regression suites** passed.
- Android foundation workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract, Android and web JavaScript bundle exports and native project generation. Debug APK assembly was still in progress at the time of this status update; no APK upload is claimed.
- Task 25 is TESTED at source/CI scope. Physical Android installation, process-restart and accessibility acceptance remain separate.
- Tracker advanced from **10/50 (20%) to 11/50 (22%)**. Page 3 advanced from **0/9 to 1/9**.



---

## Content architecture decision closeout — 7 December 2026

- The product owner directed that the recommended production-grade baseline be applied to all remaining content decisions.
- DEC-01–DEC-10 are recorded in Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2 and Docs/DECISIONS/DECISION_LOG.md. DEC-02's Activity/Task hierarchy is resolved as ordered Activity instances under Lesson, with reusable task definitions referenced by activities.
- ADR-008–ADR-014 document UUIDv7 identity and immutable record revisions; Council of Europe CEFR descriptors, separate competencies and acyclic prerequisites; auditable editorial release gates; W3C PROV-style provenance and rights; assessment metadata boundaries; BCP 47 localization; and SemVer/JSON Schema/signed-manifest compatibility.
- **Task 10 remains BLOCKED** pending curriculum/English editorial sign-off. Hindi language review, assessment calibration, per-asset legal/licensing and engineering/security manifest review remain separate gates.
- No canonical content-schema implementation, production import/publish/pack-delivery code, assessment scoring, placement or speech AI was introduced. Overall backend tracker remains **11/50 (22%)**.

## Task 25 Android artifact verification correction — 7 December 2026

- The contemporaneous Task 25 note above reported Android APK assembly as still running. The workflow later completed successfully.
- Android workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) completed SUCCESS across all 74 steps, including Gradle APK assembly and artifact upload.
- Artifact speakbuddy-android-debug: ID 16036327732, 59,667,017 bytes, SHA-256 fb995e441f8eb8cfdc5db5f3f2653858260557a7ea080adfb05b82ce63e2b1f7.
- Backend regression workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) completed SUCCESS with Expo Doctor, TypeScript, ESLint and 41/41 regression suites.
- This closes the CI packaging evidence gap only; physical Android device acceptance remains separate.


---

## Task 10 — curriculum/editorial review preparation — 7 December 2026

- Prepared Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md (SB-REV-CURRICULUM-001 v0.1) from the current repository source set.
- The packet requests eight explicit reviewer outcomes (R1–R8) covering hierarchy and Activity/Task semantics, CEFR descriptor selection, the seven SpeakBuddy competencies, prerequisites, MVP entity scope, editorial lifecycle, target-learner suitability and exclusions.
- It records the current source conflict: Curriculum and Content Library diagrams place Module before Unit, while Learning System places Unit before optional Module. Product-owner direction selects Unit before optional Module; editorial confirmation remains required.
- It keeps the proposed 3,000-word allocation, lesson counts, assessment rubrics and score thresholds unapproved.
- Packet status: IMPLEMENTED — NOT VERIFIED. It is ready for external review; no reviewer response or sign-off has been received.
- Task 10 remains BLOCKED pending curriculum/English editorial sign-off. Hindi-language, assessment-calibration, per-asset legal/licensing and engineering/security gates remain separate.
- Backend progress remains 11/50 (22%). No implementation task was counted complete.


---

## BL-15 — Android pack-transfer execution policy — 7 December 2026

- Reviewed current Android official guidance for WorkManager, long-running workers and User-Initiated Data Transfer (UIDT) jobs.
- Created ADR-015 and Docs/tasks/bl-15-pack-transfer-execution-policy.md.
- Accepted design direction: API 34+ long user-initiated pack downloads prefer UIDT; WorkManager handles short/interruptible work and the below-API-34 compatibility path. Large downloads are explicitly user-started, sequential, unmetered/Wi-Fi by default, with a one-transfer metered override.
- Defined durable pause/resume/cancel semantics, bounded retry, local transfer metadata, app-private partial files, process-death reconciliation and integrity-before-install requirements.
- BL-15 status: IMPLEMENTED — NOT VERIFIED at the policy/documentation level. No native scheduler, downloader, server worker or cloud service was added.
- Native implementation and device verification remain gated by real pack artifacts/rights (BL-12/13), the resumable HTTPS downloader (BL-14) and the finalized manifest/pack contract.
- The 50-task backend tracker remains 11/50 (22%). BL-15 is a separate roadmap decision and does not change that counter.


## Frontend-first execution order — 7 December 2026

- Product-owner direction: finish the complete original MVP UI/UX and frontend before resuming the remaining backend implementation. The MVP scope is unchanged.
- Created `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md` with FE-UX-23 through FE-UX-32, detailed screen/interaction acceptance, preview-data guardrails and the frontend-to-backend handoff gate.
- Frontend implementation progress is **0/10** at programme start. The existing 25-route/100-viewport browser matrix is retained as baseline evidence, not interpreted as full interaction completion.
- Existing frontend screens that currently use sample data or unavailable states must be completed as full UI journeys. Typed deterministic preview fixtures may be used only where the eventual backend/AI service is absent; mock assessment, speech, progress or AI output must never be represented as real learner evidence.
- No new backend, database, model-runtime, content-pipeline, downloader, native service or remote learner API work is authorized during this frontend programme.
- The canonical backend tracker remains **11/50 (22%)** and is preserved without resetting prior completed tasks. Physical Android acceptance remains a separate gate.


## FE-UX-23 — First-launch and diagnostic frontend journey (7 December 2026)

- Added a development-only diagnostic UI preview route with the five specified task patterns and all major interface states: intro, permission granted/denied, simulated recording, unclear recognition/retry, insufficient evidence and illustrative result.
- Added the development-only preview entry from the existing diagnostic page. The normal learner route continues to state that assessment is not active and still provides the continue-without-assessment action.
- Added `scripts/test-diagnostic-ui-preview.mjs`, `npm run test:diagnostic-ui-preview`, route registration and Android CI execution. The test, Expo configuration, TypeScript and ESLint passed on commit `340f1d5b43363838805f3d56d35bc795dea11fe8` in workflow `47854841639`.
- Browser UI smoke workflow `47854585526` passed. Android Gradle APK assembly remained in progress at this checkpoint.
- No backend, database, microphone, audio, speech, assessment or network capability was implemented. FE-UX-23 remains IN PROGRESS; frontend programme remains 0/10 completed.


## FE-UX-24 — Learn, Path, Plan and weekly review UI (7 December 2026)

- Reworked the Path and Plan screens for accessible four-week selection and interactive preview states.
- Added an evidence-aware Weekly Review route that reads the existing verified progress and streak services; reflection selection is temporary presentation state only.
- Added a weekly check-in entry to the Learn dashboard and a new automated contract test/Android CI step.
- No backend service, adaptive plan engine, schedule persistence or database change was introduced. FE-UX-24 remains IN PROGRESS pending CI verification.
- FE-UX-23 remains source/browser verified with Android packaging pending; the next Android build covers both frontend tasks.


## FE-UX-24 verification hardening


- Follow-up hardening: week selectors are grouped as accessible tablists, reflection choices as a radiogroup, and `/weekly-review` is included in the safe learner return-path allowlist.
- Browser E2E smoke now includes `/weekly-review` in the full learner route matrix and exercises week selection, schedule toggles, missed-session rescheduling and weekly reflection selection.
- Latest Android verification workflow `47857705633` is pending; latest browser smoke workflow `47857698012` is running. FE-UX-24 remains IN PROGRESS until both are checked. The earlier Android run `47856736091` exposed two TypeScript issues; both were corrected in subsequent commits.


## FE-UX-24 — CI failure fixes and latest rerun — 7 December 2026

- Previous Android workflow `47857705633` failed in the older `test:learning-experience-contract` assertions because they expected obsolete Path/Plan copy and implementation expressions. Updated those assertions to the current four-week tabbed Path and Plan UI; no product behavior was weakened.
- Previous browser workflow `47857698012` exposed missing required `aria-checked` on schedule-day checkbox semantics in React Native Web. Replaced those controls with clearly labelled toggle buttons that expose selected/not-selected state and accessible hints; browser E2E assertions now exercise the real toggle and reschedule behavior.
- Latest Android foundation workflow: `47858631787` (run #486, source `3c43d7c74dd3f2bdcd08be5c6709d47ade755681`) — IN PROGRESS at checkpoint.
- Latest browser UI smoke workflow: `47858631719` (run #124, same source) — IN PROGRESS at checkpoint.
- Do not close FE-UX-23 or FE-UX-24 until the latest Android and browser workflows pass. FE-UX-24 remains IN PROGRESS; frontend progress remains 0/10 completed. Backend implementation remains paused at 11/50.


## FE-UX-23 / FE-UX-24 verified closeout — 7 December 2026

- Marked FE-UX-23 and FE-UX-24 complete after the current Android foundation workflow [47863002782](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002782) completed SUCCESS on commit `471fecb8084e9078bb55c1107f2f967070b2a55d`.
- Android CI passed TypeScript, ESLint, all registered frontend regression suites, Android/web exports, native project generation, speech-module autolinking, Gradle debug APK assembly and artifact upload.
- Browser UI smoke/responsive workflow [47863002784](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002784) and backend regression acceptance [47863002987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002987) both completed SUCCESS.
- APK artifact: `speakbuddy-android-debug` (ID `16080743379`); this is a debug build, not a production release or evidence of physical-device acceptance.
- Frontend completion is **2/10**; next active workstream is FE-UX-25. Backend remains **11/50 (22%)**, paused. Physical-device checks remain open.

## FE-UX-25 verification iteration — 7 December 2026

- Current FE-UX-25 implementation includes pause/resume and confirmed exit. It remains **IN PROGRESS**; frontend completion stays **2/10**.
- The browser smoke failure on run [47868206339](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47868206339) was traced to custom accessibility labels that overrode the visible button names. The screenshot showed the controls rendered; the smoke test could not resolve their accessible names. The overrides were removed so accessible names match visible labels.
- The Android debug build on run [47868206382](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47868206382) reached Gradle packaging but Maven Central returned HTTP 429 while resolving `com.google.code.gson:gson:2.9.1`. The Android workflow now retries the Gradle debug build up to three times with increasing waits for transient repository/network failures.
- No lesson-player feature or backend scope was removed. Re-run browser, Android and backend regression gates against the updated branch head before accepting FE-UX-25.
- The previous Android attempt did not upload an APK. The browser attempt uploaded diagnostic screenshots artifact `speakbuddy-web-ui-smoke` (artifact ID `16083165643`).


## FE-UX-25 — dedicated lesson activity interfaces — 7 December 2026

- Source checkpoint: \`f67f7a4ba6ccff7561219544949f26ba2052fbe5\`, branch \`feat/android-frontend-foundation\`.
- Added a dedicated UI component for each of the six lesson activity types; response, hint, example, choice, retry and read-only review states are now rendered by the activity-specific component.
- Preserved the local lesson attempt lifecycle, pause/resume, confirmed exit and local position recovery. Typed sample responses are transient and are not stored as learner evidence.
- The browser E2E script now covers all six activity screens, sentence retry, choice retry, previous-step review and lesson summary.
- Backend regression workflow [47885826616](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826616) completed SUCCESS. Android foundation [47885826349](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826349) and browser UI [47885826307](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826307) were still running.
- FE-UX-25 remains **IN PROGRESS**. Frontend workstreams remain **2/10**. The backend tracker remains **11/50 (22%)** and paused.
- Physical Android validation remains open; CI does not prove TalkBack, font scaling, device restart, keyboard, offline or native audio acceptance.


## FE-UX-25 — browser journey and recovery check — 7 December 2026

- Source checkpoint: \`f279d9c491424fc5d8264936c1d815049f894f39\`.
- Browser workflow [47887106772](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106772) completed SUCCESS. It passed the learner journey, the six-activity lesson preview, retry/review interactions, mid-lesson page reload recovery, responsive checks and WCAG 2.2 AA scans. Screenshot artifact: \`speakbuddy-web-ui-smoke\`, ID \`16088464244\`.
- Backend regression workflow [47887106551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106551) completed SUCCESS (11/11).
- Android workflow [47887106576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106576) passed TypeScript, ESLint, regression suites, Android/web exports, native project generation and local speech-module autolinking. Gradle debug APK assembly was still running at this checkpoint.
- FE-UX-25 remains **IN PROGRESS** until APK assembly is complete and remaining acceptance has been reconciled. Frontend progress is **2/10**; backend progress remains **11/50 (22%)**, paused.

## 8 December 2026 — current frontend implementation checkpoint

- Active branch: `feat/android-frontend-foundation`; source commit: `b659707f9ead46aa89a0731d57ef8a668127f8e9`.
- FE-UX-23 through FE-UX-29 remain complete at the recorded automated frontend CI scope. FE-UX-30 remains IN PROGRESS; FE-UX-31 and FE-UX-32 are the remaining frontend workstreams.
- Pack Manager now exposes a scripted offline/recovery state and an isolated pack-removal confirmation/result preview. The example is explicitly hypothetical; the actual catalogue continues to use the source-backed learner-pack availability repository.
- No downloader, network call, storage query, file write/delete, installer, native scheduler or learner-record mutation was introduced.
- Backend regression [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822) completed SUCCESS on this source commit.
- Browser UI smoke/responsive [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085) completed SUCCESS on this source commit; screenshot artifact `16169909575`.
- Android foundation [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) passed source-level checks, TypeScript, ESLint, configured regression suites, Android/web bundle exports, native project generation and speech-module autolinking. Gradle debug APK assembly was still in progress at this update; no APK is claimed until the run and artifact are verified.
- Physical-device acceptance remains separate and open. Backend implementation remains paused at 11/50 (22%).

## FE-UX-30 verified closeout — 8 December 2026

- FE-UX-30 — Content/model Pack Manager UI is **COMPLETE for the automated frontend CI acceptance scope**.
- Browser UI smoke/responsive [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085) and backend regression [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822) completed SUCCESS on source commit `b659707f9ead46aa89a0731d57ef8a668127f8e9`.
- Android foundation [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) completed SUCCESS; all 79 workflow steps passed. Debug artifact `speakbuddy-android-debug`, ID `16170763511`, 59,667,021 bytes.
- Frontend completion is now **8/10**. FE-UX-31 (Profile, Settings, Privacy and Reminder UX completion) is active. FE-UX-32 is next.
- Backend implementation remains paused at 11/50 (22%). Physical device acceptance is separate.

## FE-UX-31 implementation checkpoint — 8 December 2026

- Source commit: `81127cf9506aa46a861cd730555e6fd68adc47f3`.
- Profile editor radio options now expose checked state explicitly for screen-reader and browser accessibility semantics.
- Accessibility settings now display `Unavailable` when the reduced-motion system preference query fails, instead of remaining on an indefinite checking label.
- Expanded browser checks for Settings home and its categories, profile selection semantics, browser-unavailable reminder controls, read-only system accessibility preferences, storage-to-Pack-Manager navigation and the privacy notice details/return journey.
- Focused profile/settings contracts were extended. No new persistence, remote service or learner-data operation was added.
- Android [48117900502](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900502), browser [48117900532](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900532), backend regression [48117900658](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900658) and local-data boundary [48117900551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900551) were running at this checkpoint.
- FE-UX-31 remains IN PROGRESS; complete the entire interaction and accessibility audit before closing.

## FE-UX-31 E2E correction checkpoint — 8 December 2026

- Current source checkpoint: 09713526cd1b7786720cd3a5c4a8336ac8b9385e.
- The browser learner journey exposed two selector/timing issues in the test harness. The profile editor radio-count assertion now waits for the editor heading. The unsupported reminder assertion now selects the single labelled native switch input, avoiding the duplicate visible wrapper/native-input role pair emitted by React Native Web.
- No app behavior was weakened and no underlying reminder/profile service was changed for these test corrections.
- New Android workflow [48120673000](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673000), browser workflow [48120673293](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673293) and backend regression [48120673127](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673127) are running on this source revision.
- The prior local data boundary acceptance [48117900551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900551) passed on parent source 81127cf; later changes are confined to browser automation.
- FE-UX-31 remains IN PROGRESS.


## FE-UX-31 verified closeout and FE-UX-32 start — 9 December 2026

- Verified feature branch: `feat/android-frontend-foundation`; source commit `8a9576d41feef4961c45e0f7bcad53a1f001af6f`.
- FE-UX-31 (Profile, Settings, Privacy and Reminders) is **COMPLETE for automated CI acceptance**. Frontend progress is **9/10**; FE-UX-32 is now active.
- Android foundation [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296): SUCCESS, 80/80 steps. Debug artifact `speakbuddy-android-debug`, ID `16197848785`, 59,667,011 bytes; SHA-256 `f84e2ebb1f0677e8dea0e8173446db571c650e6882e00246386fecc910a480d5`.
- Browser UI/responsive [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294): SUCCESS, 12/12 steps; screenshot artifact `16197357612`.
- Backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327): SUCCESS, 11/11 steps.
- The browser suite validates the profile save/reload and normal Back flow, Settings/Privacy/Reminder routes, responsive layouts and axe WCAG 2.2 A/AA. TypeScript, ESLint, app regression contracts, Android/web bundles and native generation/autolinking passed.
- FE-UX-32 starts from the current 30-route rendered audit and four viewport sizes. Focus shifts to shared design consistency, keyboard/focus behavior, long-content/text scaling, full state/action acceptance and named visual evidence.
- Physical Android acceptance remains separate: install/cold launch, TalkBack, 200% font scale, native keyboard/Back, notification settings/delivery, SQLite process-death/restart and privacy inspection remain open.
- Backend implementation remains paused at 11/50 (22%).

## FE-UX-32 design consistency and accessibility checkpoint — 9 December 2026

- Latest verified application source: `939526d545bf5e3e9153dd9957fdb231f4b63728` on `feat/android-frontend-foundation`.
- Shared web dialog focus management, visible focus rings, destructive-action text contrast and selected-radio indicator contrast have been implemented with source and browser contract coverage.
- Browser UI/responsive [48228349669](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228349669) passed 12/12 on app-source checkpoint `dfb83b482215f84cf4d5afe7a2b499d23bb406e3`; screenshot artifact `16249430683`.
- Backend regression [48228636013](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228636013) passed 11/11 on `939526d545bf5e3e9153dd9957fdb231f4b63728`.
- Android foundation [48228635979](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228635979) passed 76/76 on the same source and uploaded `speakbuddy-android-debug`, artifact `16249589104` (59,667,030 bytes; SHA-256 `37339787d13e51ad2a97f9807c70a378aa4bd1bad357dcf190ac45175c3e6f86`).
- The later source revision after the browser checkpoint corrected the test matcher for supported RGBA theme values; application behavior was unchanged.
- FE-UX-32 remains IN PROGRESS. Finish the shared-component route-wide audit, named screenshot baseline, acceptance report and backend integration-contract inventory before closing the frontend programme.
- Frontend remains 9/10; backend remains 11/50 (22%), paused. Physical Android device checks are separate from CI and remain open.

## Current frontend closeout — 9 December 2026

- Active branch: `feat/android-frontend-foundation`.
- Verified frontend source: `74501a4ce7981d2ed0981586764b9dd541a2d2db`.
- Frontend completion: **10/10 workstreams complete for automated CI acceptance**.
- Android foundation [48240235577](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235577): SUCCESS, 80/80; debug APK artifact `16254741331`.
- Browser UI/responsive [48240235576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235576): SUCCESS, 12/12; screenshot artifact `16252869979`.
- Backend regression [48240235603](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235603): SUCCESS, 11/11.
- Learn now demonstrates the Language Worlds method through World 01 — Everyday English and the integrated “Meet someone new” mission. This remains a design/content preview; reviewed curriculum and production content are not connected.
- The Android debug APK is a CI artifact, not a signed production release or physical-device acceptance.
- Device-only gates remain open in `ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`.
- Backend implementation remains 11/50 (22%). The next workstream is BE-02, subject to the specialist approvals in `CONTENT_SCHEMA_APPROVAL_BRIEF.md` and `CURRICULUM_EDITORIAL_REVIEW_PACKET.md`.
- See `FRONTEND_ACCEPTANCE_REPORT.md` and `FRONTEND_BACKEND_INTEGRATION_HANDOFF.md`.


## Device-local learner session — 9 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED (final backend and Android CI acceptance pending).

- Added additive SQLite schema v6 table `local_learner_session` for a single device-local active/signed-out marker.
- Existing installations upgrade without being signed out: a missing marker row is interpreted as active.
- The application exposes `isLocalLearnerSessionActive`, `endLocalLearnerSession` and `resumeLocalLearnerSession` through a typed application boundary.
- Completing local onboarding activates the session after the local learner profile has been persisted.
- Welcome checks for a saved profile and offers a same-device resume action. Me exposes a confirmation-gated sign-out action.
- Root route access and the learner tab layout require an active local session for protected routes. Welcome and Privacy remain public.
- Sign-out preserves profile, learner preferences, reminders and lesson history. The session marker is excluded from the learner export and is not removed by learner-data deletion.
- Invalid persisted session values fail closed as typed `DATABASE_CORRUPT`.
- This is not password authentication, a remote identity, encryption or shared-device isolation. Password, OTP, OAuth, account recovery, cloud accounts and multi-user support remain unapproved/out of scope.
- Production content, diagnostic scoring, speech/AI runtime and pack licensing gates are unchanged. Backend programme counter remains 11/50.


## Local learner session automated acceptance checkpoint — 9 December 2026

- Branch: `feat/android-frontend-foundation`; source checkpoint: `c4dbfff00a4783bb7c236fa84687e5bc7b9d1862`.
- Backend regression [48277801131](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801131) completed SUCCESS.
- Android foundation [48277801347](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801347) passed TypeScript, ESLint, route/domain/application regression tests, SQLite migrations, Android and web bundle exports, native project generation and local speech-module autolinking. APK assembly was still running; no APK artifact is claimed here.
- Browser UI/responsive [48277618754](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277618754) completed SUCCESS on app-source checkpoint `2095dd65247fcb458b9d050198277f02da924eb7`; the later `c4dbfff` change was test-only.
- The session lifecycle is therefore accepted at automated regression/source scope. Physical Android process-restart, device sharing, TalkBack and real-device behavior remain separate acceptance gates.
- This feature remains a single-device navigation session, not authentication, account isolation or security against another device user.
- BE-02 remains blocked pending the curriculum/English editorial approval required by the content-schema gate. No production content contract, importer or pack was created by this checkpoint.


## Android foundation CI closeout — 9 December 2026

- Source checkpoint: `c4dbfff00a4783bb7c236fa84687e5bc7b9d1862` on `feat/android-frontend-foundation`.
- Backend regression [48277801131](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801131): SUCCESS.
- Android foundation [48277801347](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801347): SUCCESS. TypeScript, ESLint, all registered regression suites, SQLite migration checks, Android/web bundle exports, native project generation, local speech-module autolinking, Gradle debug APK assembly and upload all completed successfully.
- Android debug APK artifact: `speakbuddy-android-debug`, ID `16271930533`, 59,667,013 bytes; SHA-256 `388c4c4d3ddd960734e115228482931532e9bc1940ec11d461fb11dfe124ca07`; expiry 16 December 2026.
- Browser UI/responsive [48277618754](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277618754): SUCCESS on app-source checkpoint `2095dd65247fcb458b9d050198277f02da924eb7`; subsequent `c4dbfff` source delta was test-only.
- Automated CI is complete for this source checkpoint. Physical Android installation, process restart, TalkBack, font scaling, notification delivery and real-device acceptance remain open.
