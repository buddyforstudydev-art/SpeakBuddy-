# SpeakBuddy — AI Development Handoff

Updated: 2026-12-11 (Android package verified; physical-device acceptance next)
Repository: buddyforstudydev-art/SpeakBuddy-
Active branch: feat/android-frontend-foundation

## CURRENT HANDOFF — 11 December 2026

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Latest app/test source checkpoint:** `f41590802418a0b58022e5dbd5864af104b3faaa`  
**Latest remote documentation/branch commits:** see branch history; this does not change the app/test checkpoint.  
**Current task:** Physical Android and FE-UX-33 cross-tab acceptance (AND-01 onward, AND-24).  
**Backend regression:** 11/50 programme tracker; latest regression suite is green, but this does not advance the backend feature count.

### Latest completed automated acceptance

- Android foundation workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330): **SUCCESS, 82/82 steps** on app/test checkpoint `f41590802418a0b58022e5dbd5864af104b3faaa`.
- Debug APK artifact: [speakbuddy-android-debug — ID 16435259494](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330/artifacts/16435259494), 59,666,348 bytes.
- Archive SHA-256: `fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f`.
- Artifact expiry: 17 December 2026 at 18:08:57 UTC. Download this artifact before expiry for device testing.
- Backend regression [48610073400](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400): **SUCCESS, 47/47 suites, 11/11 workflow steps**.
- Browser UI/responsive workflow [48598499987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48598499987) passed on the earlier UI source baseline. The later changes were TypeScript/test/documentation focused; do not claim a fresh browser run on `f415908`.
- The APK is a CI debug build, not a signed production release. Packaging success is not device acceptance.

### Current frontend checkpoint

- FE-UX-33A–33D complete at source/test scope.
- FE-UX-33E Settings, Reminders, Privacy & Data and Pack Manager route/source contracts passed in Android workflow 48610073330.
- FE-UX-33F.1 TypeScript and regression recovery is complete; Android package built and uploaded.
- FE-UX-33 overall remains IN PROGRESS until physical Android acceptance is recorded. Checklist: `Docs/tasks/FE-UX-33-product-experience-completion.md`.
- Physical device acceptance is tracked in `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`; FE-UX-33 cross-tab subchecks are grouped as AND-24 in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

### Exact next work — manual device acceptance

1. Download artifact 16435259494 from workflow 48610073330 and extract `app-debug.apk`.
2. Connect an Android device with USB debugging enabled and install/update the app using the runbook's Windows PowerShell ADB commands. Application ID: `com.speakbuddy.app`.
3. Record device model, Android/API, RAM tier, commit, theme, font scale and TalkBack state.
4. Execute AND-01 cold install/launch and core route checks first; then continue through theme/keyboard/Back, TalkBack, synthetic SQLite restart/privacy and FE-UX-33 cross-tab AND-24 checks.
5. Use synthetic learner data only. Do not share learner databases, real profile values, speech, transcripts or unredacted logs.
6. Record each check as PASS/FAIL/NOT RUN with device details. Do not mark a physical gate complete based only on CI or browser tests. Fix defects in a focused commit, rerun the relevant automated checks and repeat the affected device case.

### Remaining independent gates

- Android device runtime, installation, process restart, migration recovery, notifications, TalkBack, 200% font scale and Tier L/Tier M speech feasibility remain deferred.
- BL-54 dependency security review remains separate: current install reported 30 advisories (23 moderate, 6 high, 1 critical) for the unchanged lockfile. Re-run audit against the committed lockfile, reconcile advisory IDs and dependency paths/reachability, and test only Expo SDK 54-compatible remediation in an isolated candidate. No `npm audit fix --force`, broad overrides or major SDK upgrades.
- Backend tracker remains 11/50. Canonical content/editorial schema (BE-02) remains BLOCKED pending qualified curriculum/English review. Production content import, diagnostic, adaptive plans, Core-3000, production speech/AI, pack distribution and Phase 2 AI remain gated.
- Preserve Android-first/offline-first SQLite boundaries. Do not add remote learner auth, cloud sync, server AI, audio/transcript upload or real pack installation under this task.

### Documentation and repository state

- Updated for this checkpoint: `Docs/tasks/FE-UX-33-product-experience-completion.md`, `Docs/IMPLEMENTATION_STATUS.md`, `Docs/FRONTEND_COMPLETION_MATRIX.md`, `Docs/CHANGELOG.md`, `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`, `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`, `Docs/DEPENDENCY_SECURITY_AUDIT.md`, `Docs/ROADMAP_BACKLOG.md`, `Docs/README.md` and `Docs/INDEX.md`.
- Active work stays on `feat/android-frontend-foundation`; do not restart setup or switch to `main`.
- This continuation used connected GitHub APIs; no local repository checkout was available. Local uncommitted-file state is unknown.

---

## CURRENT HANDOFF — 10 December 2026

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Latest app/test source checkpoint:** `f41590802418a0b58022e5dbd5864af104b3faaa`  
**Current frontend task:** `FE-UX-33` — cross-tab learner experience and release evidence  
**Checklist:** `Docs/tasks/FE-UX-33-product-experience-completion.md` — 27/34 checklist items checked; 7 open  
**Backend programme:** 11/50 (22%); specialist-gated content/production work remains blocked or deferred as recorded below.

### Repository and continuation state

- Continue on the existing branch `feat/android-frontend-foundation`; do not restart setup or switch to `main`.
- The active frontend checklist `Docs/tasks/FE-UX-33-product-experience-completion.md` supersedes older “next task” notes in historical handoff sections below.
- FE-UX-33A–33D are complete at source/automated-test scope. Physical Android confirmation remains open for the journeys listed in the task checklist.
- FE-UX-33E route review is TESTED at source/CI scope for Settings home and all seven Settings sections, daily reminders, local Privacy & Data, and Pack Manager's filters/search plus visual-only transfer/removal previews. Do not present preview screens as production pack delivery.
- FE-UX-33F source/regression checks are green. The latest Android package workflow is still the final automated gate; check its current result before assuming an APK exists.

### Completed work in this continuation

- Reconstructed branch, stack, task state and prior CI failures from GitHub. The active app architecture remains React Native + Expo SDK 54 + TypeScript + Expo Router + NativeWind + SQLite, Android-first and offline-first.
- Fixed TypeScript TS18046 in `src/application/speechCaptureDiagnostics.ts` by explicitly narrowing the validated wall-duration measurement.
- Fixed TS2322 in `src/application/streaks.ts` by preserving the declared `RestDayClaimResult` return union in the coalesced asynchronous operation.
- Corrected the streak concurrency assertions to verify shared result identity and status, not two distinct objects.
- Replaced timing assumptions in local learner-data delete/snapshot and local-session transaction tests with explicit start signals.
- Corrected the Pack Manager visual-only label contract to match the actual all-caps source text.
- Updated async-resource stale-request assertions to verify the current guarded `setSnapshot` implementation.
- Completed the source review and route verification for all FE-UX-33E surfaces. No production UI behavior or database schema was changed by the regression recovery.

### Verification evidence

- Backend regression workflow [48610073400](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400): **SUCCESS**, 47/47 registered suites, 11/11 workflow steps.
- Android foundation workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330), source/test checkpoint `f41590802418a0b58022e5dbd5864af104b3faaa`: TypeScript and ESLint passed; all registered learner, domain, persistence, Settings, route, accessibility-contract and async-resource regression steps passed; Android and web bundles exported; native project generation and local speech-module autolinking passed. At the time this handoff section was written, Gradle debug APK assembly was still running and artifact upload had not started. Check the workflow link for final status.
- Browser UI/responsive workflow [48598499987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48598499987): passed on earlier UI source checkpoint `d0636fd9ccefaa75bceed8e1e02b3de4a0c28023`. The later changes were type/test-only; nevertheless, do not claim a fresh browser run on `f415908`.
- Isolated AI Runtime Lab workflow [48600947524](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48600947524): passed; it does not verify learner app packaging or production AI.
- Earlier intermediate failed runs are retained as history; use the final successful backend and latest Android workflow above as the current evidence.

### Blockers and deferred work

- Android APK assembly/upload: **IN PROGRESS at handoff authoring time**. If successful, record artifact ID, size and workflow result in the task checklist, implementation status and changelog. If failed, inspect the Gradle job logs before making source changes.
- Physical Android/emulator verification remains open: install/launch, process restart/SQLite persistence, reminder permission/delivery/reboot/Doze/tap routing, navigation, keyboard, TalkBack, 200% font scale, visual contrast and device hardware checks. Follow `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md` and `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Dependency security follow-up BL-54 is separate. Locked-dependency installation reported **30 advisories (23 moderate, 6 high, 1 critical)** while `package.json` and `package-lock.json` remained unchanged. `Docs/DEPENDENCY_SECURITY_AUDIT.md` records the result. Re-run audit and map advisory IDs/dependency paths/reachability; test only SDK 54-compatible fixes in an isolated candidate. No `npm audit fix --force`, major Expo/React Native upgrade, broad overrides or lockfile changes are approved by this task.
- Backend completion remains 11/50. BE-02 canonical schema/editorial approval remains BLOCKED pending qualified curriculum/English review; do not implement the dependent importer/content registry/content packs until that gate is approved.
- Production diagnostic/placement, adaptive plans, Core-3000, STT/VAD/LLM/TTS/pronunciation, cloud account/sync, transcript/audio upload, pack distribution/installation and Phase 2 AI remain gated. Do not introduce remote learner services or real AI inference under this frontend task.

### Exact next actions

1. Check the final status of Android workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330). Confirm Gradle APK assembly and upload; record the artifact metadata if present.
2. Finish FE-UX-33F closeout in the branch checklist, `Docs/IMPLEMENTATION_STATUS.md`, `Docs/FRONTEND_COMPLETION_MATRIX.md` and `Docs/CHANGELOG.md`, accurately separating CI build acceptance from physical-device acceptance.
3. Verify these documentation changes and update this handoff with the final Android workflow/artifact outcome. Report the live branch HEAD from GitHub; the app/test checkpoint remains `f415908`.
4. The next product-side acceptance task after a verified APK is **physical Android device acceptance** using `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`. Do not claim device completion from CI.
5. Handle BL-54 dependency-audit remediation as an independent task and preserve its SDK compatibility and full-CI gates.

### Working-copy visibility

This continuation used the connected GitHub repository and branch APIs. No local repository checkout or local Git working tree was available to inspect, so local uncommitted-file status is **unknown**; do not infer that no local changes exist. The remote branch commits listed in GitHub are the verified source of truth.

---

## CURRENT HANDOFF — 9 December 2026

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Code checkpoint:** `7a0d17d5b1be2a86b727ac2c43d79ed740aafa57`  
**Frontend programme:** 10/10 complete for automated CI acceptance  
**Backend programme:** 11/50 (22%); independent backend engineering is active by explicit product-owner direction

### Current execution decision

The frontend programme has reached 10/10 automated CI acceptance workstreams. The authoritative closeout is `Docs/FRONTEND_ACCEPTANCE_REPORT.md`; its verified app-source checkpoint is `74501a4ce7981d2ed0981586764b9dd541a2d2db`, with Android workflow 48240235577 (80/80), browser workflow 48240235576 (12/12) and backend regression workflow 48240235603 (11/11) successful. Physical-device acceptance is still open and must not be inferred from CI.

The product owner has confirmed that a qualified curriculum/English editorial reviewer is not yet available and has directed development to continue on independent backend engineering without production content approval. This supersedes historical frontend-first instructions below that say backend implementation is paused. It does **not** waive product, curriculum, language, assessment, legal/licensing, security or device gates.

### Current backend state

- The 50-task backend tracker remains **11/50 (22%)**. An independent Runtime Lab hardening increment does not alter this count.
- Task 10 — canonical content schema/editorial lifecycle approval — remains **BLOCKED** pending qualified curriculum/English editorial sign-off (review packet R1–R8). Do not implement a canonical production content schema, importer, publisher or content curriculum against that gate.
- Task 02 — Android SQLite persistence/process-restart acceptance — remains **DEFERRED** for emulator/physical-device evidence.
- Production assessment, placement, adaptive plans, Core-3000 corpus, speech models, tutor LLM, TTS, pronunciation scoring, pack release and production content import remain gated by their documented dependencies and rights approvals.
- Device-local session resume/sign-out is implemented independently of remote authentication. The profile and learner records stay on the device; signing out does not delete or encrypt them. No password, email/OTP, OAuth, cloud identity or shared-device isolation is implemented.
- Preserve the local-first boundary: SQLite remains the learner-data source of truth; no learner REST/GraphQL API, cloud learner DB, remote auth/sync, server-side AI, audio upload or transcript storage is introduced.

### Active independent increment — AI Runtime Lab URL hardening

Commit `01e222c93c5d826347c70385c748a25fc15a2e63` (`fix(runtime-lab): reject credential-bearing manifest URLs`) updates the isolated `tools/ai-runtime-lab`:

- Artifact-download and licence-reference URLs using HTTPS are rejected when they include embedded username/password credentials.
- The shared readiness gate therefore rejects the manifest before the UI exposes an install action.
- Signed HTTPS query parameters remain supported.
- Regression coverage checks both validator rejection and install-readiness blocking.
- The lab remains isolated from production learner data and production inference. No model artifact, source origin, licence or redistribution approval is introduced.

**Verification:** AI Runtime Lab workflow [48254945034](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48254945034) is validating code checkpoint `01e222c93c5d826347c70385c748a25fc15a2e63`. At this handoff update, Node tests, TypeScript, Expo Doctor, Android SDK setup, native-module autolinking and Expo Prebuild have passed; Gradle debug APK assembly is in progress. Keep the increment **IMPLEMENTED — NOT VERIFIED** until the workflow completes successfully. Even a successful APK build does not close device-only downloader, hashing, restart, memory, thermal or performance acceptance.

### Active independent increment — device-local learner session

Commit: `7a0d17d5b1be2a86b727ac2c43d79ed740aafa57`

- SQLite schema v6 adds `local_learner_session`, an app-local active/signed-out marker. Missing rows default to active to preserve existing installations.
- Application use cases expose session-state read, end and resume. Resume requires an existing local learner profile; malformed session rows fail closed as typed `DATABASE_CORRUPT`.
- Onboarding activates the session after its profile write. Welcome offers same-device resume for an existing profile. Me offers a confirmation-gated sign-out.
- Root and tab navigation guards redirect signed-out profiles to Welcome. Welcome and Privacy remain public.
- Sign-out preserves profile, preferences, reminders and lesson history. The marker is intentionally excluded from learner export and preserved by learner-data deletion.
- This is local navigation state, not remote identity/authentication, password protection, encryption or shared-device isolation. The current product specs still do not authorize a remote login/signup provider.

**Verification on this code checkpoint:**
- Backend regression [48258220126](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48258220126): **SUCCESS** — TypeScript, ESLint and the complete backend regression matrix passed, including the new session tests.
- Android foundation [48258220008](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48258220008): **IN PROGRESS** at the handoff update; native project generation, APK assembly and artifact upload are not yet confirmed.
- Local data boundary [48257857431](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48257857431): **SUCCESS, 28/28 steps** on the immediately preceding session implementation checkpoint; it included schema v6 migrations, lifecycle, schema dictionary, profile/onboarding and learner export/deletion checks.

Do not mark BL-53 TESTED until the Android foundation workflow completes successfully. Physical-device shared-device behavior, storage clearing, process restart, TalkBack and font-scale checks remain separate. This increment does not change the 50-task backend counter (11/50).

### Next actions

1. Confirm the complete result of AI Runtime Lab workflow 48254945034; update the implementation status with the exact run evidence.
2. Continue only with self-contained Runtime Lab/backend hardening that does not require approved curriculum, assessment policy, distributable model artifacts or production learner integration.
3. Inspect source, dependency gates and tests before each change. Preserve the closed manifest/rights gates and keep the lab isolated.
4. Keep the 50-task backend counter and all physical-device/legal/editorial gates unchanged unless their explicit acceptance evidence is obtained.

---

## HISTORICAL HANDOFF — 8 December 2026 (superseded by the 9 December checkpoint below)

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Latest source commit:** `09713526cd1b7786720cd3a5c4a8336ac8b9385e`  
**Frontend programme:** 8/10 workstreams verified complete; FE-UX-31 is IN PROGRESS  
**Backend programme:** 11/50 (22%), paused by the approved frontend-first sequence

### Verified repository state

- Android-first application: Expo SDK 54, React Native 0.81.5, TypeScript, Expo Router, NativeWind and local SQLite.
- FE-UX-23 through FE-UX-30 are complete at the recorded automated frontend CI acceptance scope.
- FE-UX-30 Pack Manager passed browser, backend regression and Android foundation workflows. Android workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) completed SUCCESS, all 79 steps passed, and debug APK artifact `speakbuddy-android-debug` (ID `16170763511`, 59,667,021 bytes) was uploaded. Artifact expiry: 15 December 2026 13:21:57 UTC.
- FE-UX-31 is the active Profile, Settings, Privacy and Reminder UX workstream.
- Current FE-UX-31 source checkpoint adds explicit checked-state semantics to profile-editor radio choices, corrects the reduced-motion unavailable fallback, and expands browser coverage for Settings, reminders, privacy-notice navigation and profile-choice accessibility.
- No backend work or new learner-data persistence was started. Existing profile transaction, appearance preference, local reminder, export and delete services remain in place.
- Physical Android acceptance remains separate: TalkBack, 200% font scale, notifications, keyboard/Back, offline/lifecycle and actual device behavior are not proven by browser or APK CI.
- The local developer working tree was not available to inspect; preserve local/uncommitted changes when syncing.

### Current verification for FE-UX-31 source checkpoint

- Source commit: `09713526cd1b7786720cd3a5c4a8336ac8b9385e`.
- Android foundation: [48120673000](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673000) — running on this source checkpoint.
- Browser UI smoke/responsive: [48120673293](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673293) — running on this source checkpoint.
- Backend regression: [48120673127](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673127) — running on this source checkpoint.
- Local data boundary: [48117900551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900551) — SUCCESS on parent source 81127cf; subsequent changes are confined to browser automation.
- The previous browser failures on 81127cf and b3aa2e were test-harness issues: the profile-editor test needed to wait for the editor heading before counting radios, and RN Web renders both a switch wrapper and labelled native input. The current test waits for the route and inspects the labelled input's disabled state. Verify this retry before treating the browser UI journey as passing.
- Do not close FE-UX-31 from these code changes alone. Inspect results and continue the full Profile/Settings/Privacy/Reminder interaction audit.

### Exact next action

1. Verify Android, browser and backend workflows for `09713526cd1b7786720cd3a5c4a8336ac8b9385e`; fix any failing source or browser checks.
2. Complete FE-UX-31 interaction coverage for profile save/discard, all Settings categories, reminder availability/permission/error states, privacy-notice navigation, local export/delete confirmations and accessibility.
3. Keep native-only export/share and deletion controls correctly gated from the browser.
4. Close FE-UX-31 only after required focused tests, responsive/axe browser journey, typecheck, lint, local-data boundary, regression and Android APK gates pass on one source revision.
5. Then begin FE-UX-32 — frontend-wide design consistency and release acceptance.

## Read first
1. `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md` — authoritative 10-workstream frontend sequence and current FE-UX-30/31/32 states.
2. `Docs/tasks/feat-android-frontend-foundation.md` — branch-specific checklist and current implementation/verification checkpoint.
3. `Docs/IMPLEMENTATION_STATUS.md` — overall implementation status and verified evidence.
4. `Docs/FRONTEND_COMPLETION_MATRIX.md` — route-by-route distinction between UI, demo fixtures, production dependencies and device gates.
5. `Docs/ROADMAP_BACKLOG.md` — future work, dependencies and deferred decisions.
6. `Docs/Product & Engineering Documentation Pack.md` and the relevant feature/architecture/UI specifications.
7. `Docs/tasks/50-task-backend-completion-tracker.md` — paused backend tracker only; do not resume backend work during the approved frontend-first sequence.

## Approved decisions
- Android-first React Native + Expo development build + TypeScript, using Expo Router.
- Five bottom tabs: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first tokens and Ivory light palette.
- Local-first product; SQLite is the local source of truth.
- No mandatory remote account, cloud sync, cloud inference or speech/audio upload in MVP.
- Hindi is the first reviewed MVP help language; other stored language preferences do not imply translated-content availability.
- Admin web console, iOS parity and Phase 2/3 experiences are outside the current MVP implementation.
- The native microphone work is a development-only feasibility spike; it does not enable the learner diagnostic or AI Talk.

## Current code baseline
The active source is an Android-first Expo SDK 54 / React Native 0.81.5 application using TypeScript, Expo Router, NativeWind and local SQLite. The app has five learner tabs: Learn, Practice, Words, Progress and Me. SQLite remains the local source of truth.

The full frontend sequence is tracked in `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md`: FE-UX-23 through FE-UX-29 are complete at their recorded automated CI scope; FE-UX-30 (Pack Manager UI) is in progress pending its final Android debug APK gate; FE-UX-31 and FE-UX-32 remain next. The original detailed baseline notes below this handoff are historical and must not override the current task tracker above.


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

## Native project generation (CNG)
The project uses Expo Continuous Native Generation. Generated `android/` and `ios/` directories are ignored by Git; app configuration and local native modules are the source of truth. CI runs Expo Doctor, generates Android through Prebuild, checks that SpeakBuddyAudio is autolinked, and then assembles the APK.

The previous native Android project was generated scaffolding only; its launcher resources and manifests are recreated from app.json and plugins. The local Kotlin module remains tracked in `modules/speakbuddy-audio`. Running `npx expo run:android` locally generates the native Android project when it is absent. Do not commit generated `android/` or `ios/` directories.

CI run 46293732360 failed before TypeScript because the old generated `android/` directory was tracked alongside Prebuild configuration. It was removed from Git and added to .gitignore; follow-up run 46294080050 was queued at last check.

## Android speech input feasibility spike
The local native module lives in modules/speakbuddy-audio and is Android-only. The development route /dev/speech-capture-check is linked from Me → Developer Tools.

It requests Android RECORD_AUDIO permission only after the developer taps Start. Native AudioRecord requests 16 kHz mono 16-bit PCM and reads 480-sample / 30 ms frames for a maximum of five seconds. It returns only summary metadata (sample count, complete frames, trailing samples, duration, RMS/peak and stop reason); no audio file is created and raw PCM is not returned to JavaScript.

Capture stops on duration limit, explicit stop, screen unmount, app backgrounding or native module destruction. Android 11/API 30+ uses AudioRecord's privacy-sensitive capture option. The module is a capture proof only: no VAD, STT, LLM, TTS or learner-facing placement exists.

**Rebuild the native app after pulling** because the local Kotlin module and microphone permission require a new development binary:
```powershell
git switch feat/android-frontend-foundation
git pull --ff-only origin feat/android-frontend-foundation
npx expo run:android
```

Then open **Me → Open speech input feasibility**. Tap the five-second test and grant the permission prompt. Test at least one Tier L and one Tier M physical Android device. Deny permission in another run and background the app during capture in a separate run. Record device model, Android version, RAM tier and metadata, not spoken content.

The requested 16 kHz rate is not guaranteed on every Android device. A successful Gradle build is not evidence that the physical device supports it. Do not silently substitute another rate and call it 16 kHz.

## Model candidates — not yet integrated
The parent-pack baseline remains quantized Whisper Base through whisper.cpp (Whisper Small for Tier H), Silero VAD, and the existing tutor/TTS choices. Official whisper.cpp Android JNI samples exist. sherpa-onnx has Android/Kotlin offline ASR/VAD/TTS examples and may be benchmarked as a comparator, but streaming Zipformer is Phase 2 in the parent pack. Do not replace the baseline without a documented product/architecture decision and model evaluation.

## SQLite web bundling fix
The command npx expo start --web --clear previously failed because Metro did not recognize the WASM asset imported by expo-sqlite/web/worker.ts.

metro.config.js now:
- Adds .wasm to config.resolver.assetExts.
- Preserves NativeWind's Metro configuration.
- Wraps existing Metro development middleware and sets Cross-Origin-Embedder-Policy: credentialless plus Cross-Origin-Opener-Policy: same-origin, required by the SQLite web worker for SharedArrayBuffer.

The workflow runs npx expo export --platform web --output-dir dist/web. Web export passed in CI run 46295805278. A separate browser runtime error showed the developer capture screen was resolving the native audio module entry on web; commit ace895622b13c07346ab3d8c4450ca32b7de9695 changes the import to an explicit platform-resolvable module entry, allowing Metro to select index.web.ts. Local browser verification after pulling remains outstanding. Production hosting must set the same COEP/COOP headers; Metro development headers do not configure production hosting.

For local Windows web preview:
1. Stop Metro with Ctrl+C.
2. git fetch origin
3. git switch feat/android-frontend-foundation
4. git pull --ff-only origin feat/android-frontend-foundation
5. npx expo start --web --clear

This is a developer web preview only. The product remains Android-first; web release parity is not implied.

## Diagnostic boundary — do not fake completion
The normal diagnostic screen still does not request microphone access, record audio, score the learner or assign a CEFR level. It presents the planned task structure and lets the learner continue to Learn while recording that the diagnostic was deferred.

The parent specification proposes five tasks: personal response (20s), read aloud (25s), listening response (30s), description (45s), and follow-up (40s), with remaining time for instructions and transitions. These are proposed timings, not validated performance data.

## CI evidence and current verification
- CI run 46268257730 passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- CI run 46269270153 passed npm ci, Expo Doctor, TypeScript, ESLint and Android bundle export.
- CI run 46269526434 passed onboarding regression tests and standard checks.
- CI run 46269818251 successfully assembled and uploaded native debug APK artifact speakbuddy-android-debug.
- CI run 46277274650 passed Android and web bundle export steps, including SQLite WASM resolution, but was later cancelled during Android Gradle APK assembly; no artifact was uploaded.
- Onboarding and route-guard suites were executed together in an isolated Node harness using the committed source/test contents: 9/9 passed. This is not a substitute for full repository CI.
- The native speech module, development capture screen and Android Autolinking CI gate have been added. CI run 46295805278 passed the full workflow, including web export, Prebuild, native autolinking, Gradle APK assembly and artifact upload. The web native-module resolution fix is commit ace895622b13c07346ab3d8c4450ca32b7de9695. Physical-device capture results remain pending.

## Known limitations
- The isolated native SQLite persistence and process-restart checks remain unverified on Android.
- The PCM capture proof has not yet been built and run on a physical Android device; 16 kHz may not be supported on every device.
- No offline speech-recognition runtime, tutor model, TTS, model pack manager, diagnostic scoring, plan generator or lesson workflow is implemented.
- npm ci reported 17 audit findings (12 moderate, 5 high); inspect dependency paths before changing pinned Expo/React Native versions or applying automatic fixes.
- SQLCipher and encryption-at-rest are not enabled or claimed.
- No remote account, cloud sync, server AI or learner-data API is part of this implementation.

## Next tasks
1. CI run 46295805278 is verified successful: Expo Doctor, TypeScript, lint, regression suites, Android/web exports, Prebuild, speech-module autolinking, Gradle APK assembly and artifact upload all passed.
2. User/device gate: install the new development build and run PCM capture on at least one Tier L and one Tier M physical Android device; also test permission denial and app-background stop. Record only device metadata and numeric diagnostics, never spoken content.
3. Complete native SQLite QA, force-stop/relaunch persistence, emulator/device foundation checks, TalkBack and large-font validation.
4. Only after capture passes the device gate, integrate a small offline STT adapter using the parent-pack quantized Whisper baseline; measure WER, target-word recall, confidence precision and latency before any learner scoring.
5. Implement diagnostic execution only after local audio/STT adapters and evidence/confidence contracts are proven. Never infer CEFR from self-reported comfort or low-confidence transcripts.
6. Keep all changes on feat/android-frontend-foundation; no merge or deployment has been authorized.


## Isolated AI Runtime Lab — separate engineering tool

The standalone Expo app is nested at `tools/ai-runtime-lab/`. It is isolated from the root SpeakBuddy app: separate package manifest, Expo configuration, routes and native module namespace. Do not import it into production learner flows or move its dependencies into the root package without an explicit architecture decision.

### Current implementation

- Android-only `speakbuddy-device-info` Expo module reads manufacturer/brand/model, Android release/API, logical CPU core count, supported ABIs, total/available RAM, Android low-RAM flag, app memory class and data-partition total/free storage.
- The module requests no permissions, does not open the microphone and performs no network or file reads.
- The dashboard displays a hardware snapshot and a provisional RAM-based tier recommendation.
- The model catalogue records the selected Silero VAD, Whisper/whisper.cpp, Qwen3/optional Gemma and Kokoro/Piper decisions. Each is clearly marked not integrated.
- Node tests cover RAM-tier boundaries and byte formatting.

### Tier classification caveat

Tier L is mapped to up to 4 GiB, Tier H to 8 GiB or more, and 5–below-8 GiB is labelled Tier M candidate. The middle band is a tooling heuristic around the specification's “around 6 GB” description, not a final device support rule. Values in the 4–5 GiB gap remain unclassified.

### Run the lab

From the repository root:

```powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo run:android
```

The local native module requires a new Android development build. Expo Go is not supported for this tool. The app has not yet been installed or run on the user's Android device; device diagnostics, native autolinking and runtime output still need local validation.

### Next lab increments

1. Install and validate the diagnostics module on a physical Android device; compare reported values with Android Settings/ADB.
2. Add a model-pack manifest and integrity-checked local asset registry before implementing model downloads.
3. Integrate Silero VAD with a real Android inference runtime and labeled test clips; do not mark it available until native inference and measurements pass.
4. Add Whisper runtime after confirming native build, ABI, storage and memory constraints.
5. Add Qwen3 tutor and Kokoro/Piper TTS only after separate runtime and device benchmarks.

No AI inference, model download, benchmark, accuracy or privacy claim is complete solely because this app builds.


## Runtime Lab — model-pack manifest and integrity increment (30 Nov 2026)

The isolated AI Runtime Lab at tools/ai-runtime-lab now includes a versioned model-pack manifest and a pure local asset-integrity registry core, on feat/android-frontend-foundation.

Added:
- Versioned schema v1 catalogue for Silero VAD, Whisper Base/Small, Qwen3-0.6B/1.7B, optional Gemma 3n E2B, Kokoro-82M and Piper English-voice fallback.
- Manifest validation for stable unique IDs, categories, model roles, target device tiers, explicit undecided artifact fields, complete download metadata and HTTPS-only sources.
- A local registry record starts as downloaded-unverified. It becomes verified only when measured SHA-256 and byte size match the pinned expectations. Mismatches become failed.
- A loadability predicate denies all records except verified local assets whose expected and measured digests/sizes still match.
- Model catalogue screen now renders from the manifest.
- New pure Node tests for manifest and registry rules.
- Design and boundary details: tools/ai-runtime-lab/docs/MODEL_PACK_AND_ASSET_INTEGRITY.md.

Important limitations:
- Exact model versions, filenames, byte sizes, checksums and download URLs remain unset. No download should be enabled until an exact distributable artifact is selected and reviewed.
- The core registry compares measurements supplied by a caller. It does not yet read local files or calculate SHA-256 itself.
- Registry state is not persisted to SQLite.
- No downloads, model loading, VAD/STT/LLM/TTS inference, or performance measurements are implemented by this increment.
- Artifact/voice-level license review remains open.
- New tests, typecheck, Expo Doctor, Prebuild, Gradle build and device validation have not yet been run for this increment.

The lab test script now uses Node's test discovery so both the existing device-tier suite and the new suites are included.

Next engineering sequence:
1. Run npm install, npm test and npm run typecheck inside tools/ai-runtime-lab.
2. Fix any source-level or Expo compatibility errors from those checks.
3. Add durable registry persistence and an Android native file adapter that computes SHA-256 over the actual installed file.
4. Pin exact model artifact metadata and verify licenses before implementing resumable download and atomic installation.
5. Integrate VAD only after the verified local-file path and selected Android runtime are ready.

The user's Android Studio / Android SDK setup and physical-device execution are intentionally deferred until the user says the environment is ready. Continue source development without representing the new features as device-tested.


## Runtime Lab — Android app-private SHA-256 adapter (30 Nov 2026)

The model-pack asset-integrity increment now also includes native Android file measurement under tools/ai-runtime-lab/modules/speakbuddy-asset-integrity.

Source implementation:
- New Android-only Expo module SpeakBuddyAssetIntegrity.
- Asynchronous SHA-256 calculation over the actual app-private file bytes in 64 KiB chunks.
- Accepts only file:// URIs whose canonical path is a child of the app's files, cache or no-backup directory.
- Rejects content://, network URLs, external paths, missing/empty/unreadable files and files that change while being measured.
- Returns only the SHA-256 digest and byte count.
- A native synthetic self-test writes a known 48-byte fixture under filesDir, runs the same measurement path, compares fixed expected digest/size values and removes the temporary file in a finally block.
- The Model decisions UI links to the self-test route.
- The TypeScript verification bridge applies the measurement to the in-memory asset registry.

No Android permissions or network access were added. The local registry is still not persisted. No model download or inference is implemented.

Validation remains pending: run npm install, npm test, npm run typecheck, Expo Doctor, Prebuild, verify both modules are autolinked, assemble the debug APK, then run the self-test on Android. Do not mark native hashing as verified until the on-device self-test passes.

The user's Android Studio / SDK setup remains deferred by request. Continue source-side development without asking the user to install Android Studio or run the app until they say the setup is ready.


## Runtime Lab — persistent SQLite model asset registry (30 Nov 2026)

The lab now has a persistent registry implementation under tools/ai-runtime-lab/src/asset-registry-database.ts.

Implemented in source:
- Expo SDK 54-compatible expo-sqlite dependency (~16.0.10).
- Separate local database speakbuddy-runtime-lab.db.
- Schema version tracked with PRAGMA user_version; migration creates the model_asset_installs table and state/update indexes.
- WAL mode and exclusive transactions for writes and state transitions.
- Composite primary key on pack ID + exact model version.
- Registry stores expected artifact metadata, local file URI, measured hash/size, state, failure reason and timestamps.
- Explicit install state machine with tests for accepted/rejected transitions.
- createInstallRecord reads the checked-in manifest and refuses installation while the selected model artifact metadata is incomplete.
- transitionInstallRecord cannot transition into verified.
- verifyInstallRecord calls the native Android file-measurement module itself, compares the measured SHA-256 and size with the pinned values, and only then commits verified.
- getVerifiedInstallForLoad re-hashes the file before returning it to a future loader; missing or altered files are demoted to failed.
- deleteInstallRecord refuses to remove the database row unless it has entered removing state.
- Added the asset-registry screen, linked from the model catalogue.
- src/local-asset-integrity.ts now delegates to the persistent registry API.

Important boundaries:
- No model artifact is currently pinned; all model manifest artifact versions, filenames, sizes, hashes and URLs remain null. No install record can yet be created and downloads remain disabled.
- File download, resumable transfer, atomic installation/deletion and inference are not implemented.
- The registry is source-only and has not been run against Android SQLite. Persistence after force-stop/relaunch is unverified.
- Node tests, typecheck, Expo Doctor, Prebuild, Gradle and device tests have not yet been run for these new changes.
- Use `npm test`, `npm run typecheck` and the Android run procedure after the user completes the Android SDK/Studio setup. Do not mark the new modules as verified before the Android checks pass.

User instruction: keep source development moving now. Defer Android Studio setup, Android builds and device execution until the user explicitly says the environment is ready.


## Runtime Lab — guarded model readiness, install and removal flow (30 Nov 2026)

The isolated lab under tools/ai-runtime-lab now includes the source implementation for a guarded model-pack installer and local removal flow.

Added:
- Pure readiness module src/model-pack-readiness.mjs shared by the model catalogue UI and the database installer gate.
- The readiness check requires complete version, safe filename, byte size, SHA-256, HTTPS URL and explicit artifact/voice redistribution approval.
- Current model catalogue entries all remain blocked because exact distributable artifacts are not pinned and licence review remains pending.
- installModelPack downloads only when the shared readiness gate passes.
- The one-shot installer downloads to a same-directory part file under app-private document storage, checks the exact byte size, renames to the final filename, moves the SQLite record to downloaded-unverified, then calls verifyInstallRecord.
- Only the Android native file-measurement module can provide the measured SHA-256 used by the database to commit verified.
- Failed installations clean up partial/final non-verified files and retain a failure record. Duplicate in-process installs for a pack share one active promise. Interrupted states use the failed → planned retry transition.
- removeInstalledModelPack uses the removing state, deletes the final/partial files from the dedicated model directory, then removes the SQLite row. Cleanup failure leaves a failed registry record.
- The Model decisions screen displays the specific blockers and only displays Install locally when the readiness gate passes.
- The local asset registry screen exposes removal actions.
- Tests were added for current blocked catalogues, unknown pack IDs, complete metadata plus approved redistribution, invalid manifest data and readiness failure.

Boundaries:
- No current model pack can install. The source installer is not evidence that any model has been downloaded.
- This is a one-shot downloader. Resumable transfer, byte-range resume, background transfer, pause/resume and progress reporting are not implemented.
- Same-directory rename semantics, partial cleanup, SQLite behavior and native hashing have not been executed on Android. Do not call the installer atomic or crash-safe until tested.
- No VAD, STT, tutor LLM or TTS inference is implemented by this increment.
- No local dependency install, node test, typecheck, Expo Doctor, Prebuild, Gradle build or on-device test has been run for these changes in this session.

Relevant files:
- tools/ai-runtime-lab/src/model-pack-readiness.mjs
- tools/ai-runtime-lab/src/model-pack-installer.ts
- tools/ai-runtime-lab/src/asset-registry-database.ts
- tools/ai-runtime-lab/app/models.tsx
- tools/ai-runtime-lab/app/asset-registry.tsx
- tools/ai-runtime-lab/docs/MODEL_PACK_AND_ASSET_INTEGRITY.md

Next sequence:
1. Run npm install, npm test, npm run typecheck and npx expo doctor inside tools/ai-runtime-lab.
2. Fix any source/type errors before adding more capabilities.
3. Once Android SDK/JDK setup is complete, run Prebuild, confirm both local Expo modules are autolinked, assemble the APK and execute the native file integrity self-test.
4. Verify registry schema initialization, install-state recovery, failed-download cleanup, local-file tamper rejection, removal and force-stop/relaunch persistence.
5. Pin exact model file/voice artifacts and obtain licence/redistribution approval before attempting any actual model downloads.
6. Integrate VAD first only after verified file installation is validated.

User instruction remains: keep source-side development moving now. Defer Android Studio setup, Android builds and physical-device execution until the user explicitly says the environment is ready.


## Runtime Lab — Expo private-storage alignment and installer guard (30 Nov 2026)

A source review against Expo SDK 54's file-system implementation showed that the document directory is provided by Expo's persistentFilesDirectory abstraction. The native integrity module has been aligned to allow canonical child paths under Expo persistentFilesDirectory and cacheDirectory, while retaining Android filesDir and noBackupFilesDir as app-private roots. The native synthetic self-test now writes under persistentFilesDirectory, the same root used by the model installer.

Additional installer safeguards:
- Model install and removal explicitly require the Android native integrity module.
- Existing registry entries must match the currently pinned model version, filename, final URI, expected byte size and expected SHA-256 before reuse. Manifest changes therefore require explicit removal/reinstall rather than reusing stale registry metadata.
- Removal refuses to race with an active same-pack install.
- The installer uses a same-directory temporary file and rename promotion; do not claim atomic/crash-safe semantics until the Android behavior is actually tested.

No dependency install, Node tests, TypeScript check, Expo Doctor, Prebuild, Gradle build or Android device validation has been run for these changes in this session.


## Runtime Lab — pre-download storage and explicit CI autolinking check (30 Nov 2026)

Final source-side safeguards:
- installModelPack now checks Expo's available internal storage against the exact pinned artifact byte size before beginning a download.
- Same-pack removal refuses to run while an install promise is active, preventing a download/removal race.
- The model installer explicitly requires Android native integrity support for install and removal.
- Before reusing an existing registry record, the installer checks its file URI, filename, expected byte size and expected SHA-256 against the current manifest. A manifest artifact change requires removing the old record rather than silently reusing it.
- The Android hash module now validates canonical paths under Expo's persistentFilesDirectory and cacheDirectory plus Android filesDir/noBackupFilesDir. The synthetic self-test writes inside persistentFilesDirectory.
- CI now runs `expo-modules-autolinking resolve --platform android --json` from the nested Runtime Lab root and asserts that both speakbuddy-device-info and speakbuddy-asset-integrity are discovered before Expo Prebuild and Gradle assembly.
- README and handoff commands use `npx expo-doctor` to match the dedicated CI workflow.

Verification is still pending. No local dependency installation, node tests, TypeScript check, Expo Doctor, autolinking execution, Prebuild, Gradle build or Android device validation has been performed for this increment. Keep the installer marked source-implemented but unverified. Current model manifest entries remain non-installable until artifact files/metadata and redistribution approvals are explicitly completed.


## Runtime Lab — resumable Android model downloader (30 Nov 2026)

The isolated Runtime Lab now includes a third local Expo native module under tools/ai-runtime-lab/modules/speakbuddy-model-downloader.

Source implementation:
- Android-only Expo module SpeakBuddyModelDownloader.
- Native downloader uses HTTPS-only URLs and manually follows a bounded redirect chain, rejecting any redirect to non-HTTPS or URLs containing embedded credentials.
- Partial model bytes are kept in a pack-specific app-private .part file under Expo persistent files storage.
- Retries send HTTP Range: bytes=<saved-offset>-.
- HTTP 206 is accepted only when Content-Range begins at the exact saved offset and declares the manifest's expected total size.
- When the server ignores Range and returns HTTP 200, the partial file is truncated and the transfer restarts from byte zero.
- HTTP 416 can reset and retry once from zero.
- Streaming uses bounded 64 KiB buffers, progress events and periodic file sync.
- Incomplete transfers retain the partial file for retry; oversized or invalid data is rejected.
- If a partial file already has the exact expected size, the native downloader avoids a second network request; the installer still performs the local SHA-256 verification step before marking the record verified.
- UI displays progress percentage, transferred MiB and the resume offset.
- The installer now preserves bounded incomplete partial files, calculates the free-space requirement using remaining bytes and uses the new native downloader instead of File.downloadFileAsync.
- CI autolinking checks now require all three local modules: device info, asset integrity and model downloader.
- Runtime Lab app configuration explicitly declares INTERNET as its only Android permission.

Important boundaries:
- This is resumable foreground download, not Android background work. No WorkManager scheduling, pause/cancel controls or progress persistence is implemented.
- Range behavior, CDN redirects, HTTP 416 recovery, process-kill resume and native progress events remain unverified until tests run on Android against an actual model host.
- No model pack can currently download because the checked-in manifest intentionally lacks exact distributable model metadata and redistribution approval.
- No VAD/STT/LLM/TTS model inference is implemented.

CI discovery:
- The first Android Runtime Lab workflow failed at npm install because npm selected react-dom@19.3.1, incompatible with React 19.1.0 required by this SDK 54 app.
- react-dom is now pinned to 19.1.0 and react-native-web to ~0.21.0, matching the SDK 54 bundled module versions.
- Latest validation run was started for the pinning commit; inspect that run before treating the dependency issue as resolved.

Do not claim the new module passes TypeScript, autolinking, Gradle or device validation until the current Actions run and Android checks pass.


---

# Frontend continuation handoff — 4 December 2026

**Repository:** buddyforstudydev-art/SpeakBuddy-  
**Active branch:** feat/android-frontend-foundation  
**Source baseline:** a1be2bacbe7d16e8e29fc60449da12dad8224fdc (check the branch HEAD before making changes; a documentation-only synchronization commit may follow this source commit).  
**Default branch:** main — do not merge or deploy without approval.

## Current development priority

The product owner has explicitly directed that the entire Android-first learner UI/UX and frontend be completed. Continue the existing Expo SDK 54 / React Native / TypeScript app. Do not restart setup or framework selection.

## Implemented frontend slice

- Shared components: SectionHeader, OptionCard, ProgressBar and StatePanel.
- PrimaryButton supports primary, secondary, danger and ghost variants, loading and accessibility states.
- AppText caps system font scaling at 200%.
- Screen handles safe-area spacing, keyboard-aware scrolling and configurable content layout.
- Five tab navigation remains Learn, Practice, Words, Progress and Me.
- Today dashboard reads the saved daily-minute preference from the local learner profile.
- Path and Plan preview show a fixed, deterministic four-week outline with a rationale per lesson.
- First sample lesson has six text-only activity previews: Repeat, Read Aloud, Sentence Completion, Quick-fire Q&A, Listen-and-pick and Guided Dialogue.
- Sample lesson responses are temporary and are not saved or scored.
- The actual diagnostic still defers; it does not produce a CEFR level.

Source files:
- src/components/SectionHeader.tsx
- src/components/OptionCard.tsx
- src/components/ProgressBar.tsx
- src/components/StatePanel.tsx
- src/components/PrimaryButton.tsx
- src/components/AppText.tsx
- src/components/Screen.tsx
- src/data/demoLearningRepository.ts
- app/(tabs)/learn.tsx
- app/path.tsx
- app/plan.tsx
- app/lesson/[lessonId].tsx
- app/lesson/player/[lessonId].tsx
- app/lesson/summary/[lessonId].tsx

Tests:
- scripts/test-demo-learning.mjs
- npm run test:demo-learning
- Android foundation CI includes this suite.

## Verification state

GitHub Actions run 47305020597:
- Expo Doctor, TypeScript, ESLint, onboarding tests, route-guard tests and demo-learning tests passed.
- Android and web JavaScript bundle exports passed.
- Android Prebuild and SpeakBuddyAudio autolinking passed.
- At the time of this handoff update, Gradle APK assembly was still in progress. Verify final Actions status before claiming it passed.
- No emulator/physical-device/TalkBack/200% font scaling check was performed in this session.

## Active branch checklist

Read `Docs/tasks/feat-android-frontend-foundation.md`.

- FE-01 shared UI/navigation foundation: IMPLEMENTED — NOT VERIFIED (automated checks passed; native and accessibility device gates remain open).
- FE-02 Today, Path and Plan preview: IMPLEMENTED — NOT VERIFIED.
- FE-03 Lesson detail/player/six activity previews/summary: IMPLEMENTED — NOT VERIFIED.
- FE-04 Practice hub, Free Talk and Role-play: IN PROGRESS.
- FE-05 Vocabulary and review: NOT STARTED.
- FE-06 Progress and skill detail: NOT STARTED.
- FE-07 Profile and settings: NOT STARTED.
- FE-08 Pack manager UI: NOT STARTED.
- FE-09 Onboarding/diagnostic UX finalization: NOT STARTED.
- FE-10 Accessibility and offline/error/permission/recovery coverage: NOT STARTED.
- FE-11 full frontend regression and Android release readiness: NOT STARTED.

## Next exact task — FE-04 Practice

Build Free Talk and Role-play entry flows and a shared text-only scripted session preview. Use deterministic content in a separate demo repository. Every fixed reply must be labelled as scripted preview, not AI output. Typed learner text must remain temporary, must not be uploaded or stored, and must not be used for a score. No microphone or speech runtime should be invoked.

Acceptance and test details are in the branch checklist.

## Next work after FE-04

1. FE-05 vocabulary list, word detail and truthful no-due-review state; demo catalogue only until reviewed content exists.
2. FE-06 progress overview and skill detail; show insufficient evidence instead of fabricated metrics.
3. FE-07 profile populated from local SQLite and truthful read-only Settings pages. Do not add inert toggles.
4. FE-08 pack manager view must reflect actual artifact/licensing gates; no fake download controls.
5. FE-09 diagnostic and placement screens remain neutral until evidence-based assessment pipeline is validated.
6. FE-10 accessibility, TalkBack, large text, offline, error and permission states.
7. FE-11 complete root CI and device gates.

## Persistent architecture guardrails

- SQLite remains the local learner source of truth.
- No mandatory remote auth, cloud AI, cloud sync, backend, speech upload or learner transcript upload.
- Runtime Lab remains separate from the production learner app.
- Do not claim any VAD, STT, LLM, TTS, assessment, pronunciation score or model pack is working unless its implementation and measured acceptance gates pass.
- Android Studio/device validation remains deferred by the prior product-owner instruction until explicitly made available.
- Do not merge into main, deploy or delete branches without approval.


---

# Frontend continuation handoff — 4 December 2026

**Repository:** buddyforstudydev-art/SpeakBuddy-  
**Active branch:** feat/android-frontend-foundation  
**Latest source baseline:** 4c5cae3200f892a66130151f8d3526684ae1b1f1  
**Default branch:** main — do not merge or deploy without approval.

## Current product-owner direction

Complete the Android-first UI/UX and frontend on the existing Expo SDK 54 / React Native / TypeScript application. Preserve existing progress and architecture. No setup restart.

## Implemented frontend surfaces

- Five learner tabs remain Learn, Practice, Words, Progress and Me.
- Shared UI system includes SectionHeader, OptionCard, ProgressBar, StatePanel, ProfileValueRow, accessible button variants and scalable AppText.
- Today reads the locally saved daily-practice goal.
- Path and Plan display a deterministic four-week sample outline.
- Lesson detail/player/summary demonstrate all six activity types using text-only sample interactions.
- Practice exposes separate Free Talk and Role-play flows with authored scripts.
- Words includes a searchable sample catalogue, word detail and truthful review-unavailable state.
- Progress/skill detail show NOT YET MEASURED until valid evidence exists.
- Me/Profile read the persisted five onboarding answers and diagnostic deferral from local SQLite.
- Settings groups Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage and About.
- Pack Manager distinguishes bundled demo content, production lessons not integrated, and speech-model packs blocked pending artifact/licence gates.
- Onboarding retains the approved five answers and SQLite schema; load retry, save state, error announcement, radio-group semantics and accessible progress were improved.
- Shared accessibility defaults expose heading semantics, accessible loading/error announcements and radio-group controls.

## Verification

Latest root Android foundation run: 47310123476.

Recorded test groups include Expo Doctor, TypeScript, ESLint, onboarding, route guards, demo learning, demo practice, demo vocabulary, demo progress, profile presentation, pack availability and accessibility contract. Android/web JS exports, Prebuild and SpeakBuddyAudio autolinking are included. Check the workflow URL for final Gradle/APK result:
https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47310123476

No physical Android, TalkBack or 200% font-scale validation has been performed in this session. Do not claim device release readiness.

## Active branch checklist

Read `Docs/tasks/feat-android-frontend-foundation.md`.

FE01–FE10 frontend implementation slices are in source and have automated regression coverage where applicable. Keep them marked IMPLEMENTED — NOT VERIFIED until full acceptance including native/device gates is complete.

## Next exact task — FE11 frontend integration, visual QA and release-readiness audit

1. Reconcile route registry and confirm every button/navigation path reaches an implemented route or a truthful unavailable state.
2. Run final root CI for the exact latest commit; correct any TypeScript/lint/test/build regression.
3. Audit visual consistency across every screen for spacing, typography, dark/light theme, safe areas, keyboard overlap, large text and touch target.
4. Inspect offline, empty, error, permission-denied, unavailable and low-storage states. Do not add fake controls.
5. Audit heading order, accessible labels, selected/disabled states, announcements and focus behaviour.
6. Update the implementation status, changelog, README, relevant UX flow documentation and this handoff.
7. Leave physical Android, TalkBack, 200% font, PCM capture, SQLite restart, and offline/device lifecycle gates open until actually run.

## Production feature dependencies still open

- Diagnostic assessment and conservative CEFR placement require local audio/STT, evidence and confidence contracts.
- Production four-week plan requires approved curriculum, diagnostic evidence and adaptation rules.
- Six lesson patterns require actual authored content, scoring contracts and durable attempt/checkpoint storage.
- Vocabulary Core-3000 catalogue and spaced-review algorithm require finalized source content and approved scheduling semantics.
- AI Talk requires on-device VAD/STT/LLM/TTS and real device benchmarks; scripts are UI previews only.
- Pronunciation feedback requires reliable word timestamps/confidence and an evaluation set.
- Learner Pack Manager requires a production content manifest/registry and licensed, integrity-pinned artifacts.
- No remote accounts, cloud sync, cloud AI, audio upload or backend should be added without product approval.

Runtime Lab remains a separate developer application. Do not import its database or installer into learner flows before a separate architecture decision.


---

# FE-11 continuation update — 4 December 2026

**Active branch:** feat/android-frontend-foundation  
**Latest committed source at this update:** 090016f4e0acfb46235fec66dc4961243545e465  
**Latest validation:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47312984933

## FE-11 work completed in source

- Enumerated route tree across Welcome, Privacy, onboarding, diagnostic, five learner tabs, learning path/plan/lesson, Free Talk/Role-play, vocabulary, progress, profile, Settings, Pack Manager and developer QA routes.
- Added a route-registry test that validates route-file existence, explicit root-stack registration and the five accessible tab registrations.
- Tab guard now displays a retryable state on local profile read errors instead of redirecting to Welcome.
- Diagnostic deferral now communicates saving state, prevents duplicate submits and provides a retryable error.
- Light theme text palette adjusted to improve contrast; goldSurface is separate from gold text/icon accent.
- Added contrast calculation utility and tests for semantic text colours and primary button labels in light and dark themes, including base, raised and blended glass surfaces.
- Root index loading and error recovery use shared accessible state panels.
- Empty native-language search shows guidance and keeps the Other language path available.
- Today path action and lesson/path back labels now match their navigation destinations.

## Latest CI evidence

Run 47314329748 passed TypeScript, ESLint, onboarding, navigation guards, demo learning/practice/vocabulary/progress, profile presentation, pack availability, accessibility contracts, route registry, theme contrast and Android/web JavaScript exports. Android SDK installation, Expo Prebuild and SpeakBuddyAudio autolinking passed. Gradle APK assembly was still running at the time of this handoff update. Do not claim APK assembly passed until the workflow concludes successfully.

## Next exact tasks

1. Verify final workflow result including Gradle APK assembly and artifact upload.
2. Complete the last documentation sync after the exact-head CI result.
3. Perform visual QA and device-accessibility tests only when an Android device/emulator is available.
4. Keep unverified/device gates open; do not merge or deploy.


---

# FE-11 tab-loading accessibility update — 4 December 2026

**Active branch:** feat/android-frontend-foundation  
**Latest source commit:** 9391d74ef18876db0e5f8e5862c486fc3e397209  
**Current validation:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47316409959

## Source change

- The learner-tab access guard now uses the shared StatePanel loading presentation instead of a standalone ActivityIndicator.
- StatePanel exposes the existing polite live-region and busy semantics while the local learner profile is checked.
- The route-registry regression suite asserts the loading panel and retryable error panel remain present.

## Validation state

The current run is in progress. Dependency installation and Expo configuration checks passed; TypeScript was running at the last check. The previous run 47314329748 was cancelled during Gradle APK assembly after this source correction triggered a replacement run. Do not claim APK assembly or artifact upload until run 47316409959 completes successfully.

Physical Android visual QA, TalkBack, 200% font scale, SQLite process restart, offline/low-storage lifecycle and Tier L/Tier M microphone checks remain open. Android Studio/device execution remains deferred until the product owner says the environment is ready.

## Next exact tasks

1. Verify TypeScript, lint, all root regression suites, Android/web bundle exports, Prebuild, native autolinking, Gradle APK assembly and artifact upload in run 47316409959.
2. Update the testing record and changelog with only the final workflow outcome.
3. Continue source review without adding simulated production learning, speech or model-pack behaviour.
4. Keep manual device gates open; do not merge or deploy.


---

# FE-11 navigation destination audit update — 4 December 2026

**Active branch:** feat/android-frontend-foundation  
**Latest source commit:** ce3f27d548f406ef3e502e6078b835ca2dfa9ae2  
**Current validation:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47323845810

## Source/test changes

- Added a repository-wide static scan of literal navigation targets used by `router.push`, `router.replace`, `router.navigate`, `Redirect` and `Link`.
- The scan resolves targets against the actual Expo Router screen files, normalizes route groups/query strings and accepts concrete values for dynamic route segments.
- The tab-local-profile loading state remains standardized through the shared accessible StatePanel.

## Current CI state

The current workflow passed TypeScript, ESLint, onboarding/navigation/domain regression suites, profile/pack/accessibility tests, route registry, contrast, Android/web exports, Expo Prebuild and native audio-module autolinking. Gradle APK assembly was still in progress at this handoff update; artifact upload remains pending. Confirm the workflow before describing a new APK as available.

Physical-device validation remains deferred until the product owner says Android device/Studio execution is ready. Do not merge, deploy or modify main.

## Next exact tasks

1. Confirm Gradle APK assembly and artifact upload in run 47323845810.
2. Record the exact successful artifact metadata or any build failure.
3. Continue source-only visual/accessibility review; preserve production feature boundaries.
4. Keep TalkBack, large text, SQLite restart, offline/low-storage and Tier L/Tier M device gates open until executed.


---

# Frontend coverage and integration continuation — 4 December 2026

**Active branch:** feat/android-frontend-foundation  
**Source commit under validation:** 66000a622f98b05ff8e6b8bdbbbd4c9b9d7dfc16  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47328382388

## Added UI/UX pathways and quality contracts

- Practice hub: Free Talk, Role-play, Grammar in Use, Listening and Pronunciation.
- Grammar: three deterministic authored sample questions, immediate explanation, no persistence or learner score.
- Listening: reviewed offline audio is absent, so the route shows requirements and no false play action.
- Pronunciation: word-level STT runtime/confidence is absent, so the route shows readiness and no false microphone/result action.
- Vocabulary review: five-word reveal/next/finish sample flow, no Core-3000 mastery or spaced schedule.
- Demo learning/progress/vocabulary repositories return defensive copies.
- Shared Screen respects top and bottom safe-area insets and keyboard adjustment.
- Added a layout/interaction contract test for insets, keyboard, font scaling, accessible roles and touch targets.

## Current verification state

Run 47328382388 passed TypeScript, ESLint, all regression suites including new grammar/vocabulary/layout tests, route registry, contrast, Android/web JS exports, Android SDK setup, Expo Prebuild and SpeakBuddyAudio autolinking. Gradle APK assembly is still running; artifact upload remains pending. Confirm the linked run before claiming a new APK artifact exists.

## Next integration sequence

Read `Docs/FRONTEND_COMPLETION_MATRIX.md` before the next source changes. The MVP architecture is local-first and has no conventional remote learner REST backend. Continue with typed local application/domain repositories and use cases, static content manifest/pack integration and approved on-device runtime adapters. Do not introduce remote auth, cloud sync, audio upload, cloud inference or admin CMS without an approved architecture change.

Physical Android install, TalkBack, 200% font scale, SQLite process restart, offline/low-storage, privacy network inspection and Tier L/Tier M audio gates remain unverified.


---

# Application boundary and async state continuation — 4 December 2026

**Source commit:** ca46cde6df9f319d0259754d609afa3a1c1b0475  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47333659567

- Application facades now cover profile/onboarding, learning, practice, vocabulary, progress and pack availability.
- Learner UI routes depend on `src/application/**`; direct `@/data/` imports are blocked by a static CI test. Only developer QA routes under `app/dev/**` are exempt.
- Added typed Result and application error/recovery metadata contracts with regression tests.
- Added `useAsyncResource` for safe async read loading, error and retry states. Root startup, Today, Me and Profile use it.
- Latest workflow passed typecheck, lint, all domain/UI/architecture regression suites, Android/web JS exports, Prebuild and speech-module autolinking. APK assembly is still running; do not claim artifact availability yet.
- Next: extend the shared async-state pattern to Learning settings, then continue local content/lesson-attempt and evidence-backed progress use cases. Preserve the local-first architecture and keep backend-dependent states honest.


---

# Frontend design-system continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Source commit:** `362485ef7370810925d8c0d8e77fd8cd22b885c0`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47338051070

## FE-UX-01 source work

- Centralized AppText font weights through `src/design-system/tokens.ts`; current typography sizes/line heights are preserved.
- Added theme-aware `GlassCard` variants: `default`, `soft`, `raised`; unchanged call sites retain the default appearance.
- Added `PrimaryButton` sizes: `large`, `medium`, `compact`; the existing 52dp medium size remains default and all variants stay at or above 48dp.
- Added `scripts/test-design-system-contract.mjs`, npm script and Android foundation workflow step.

## Verification

Workflow 47338051070 was queued when this handoff was written. TypeScript, ESLint, tests, Android/web exports, Prebuild, autolinking, APK assembly and artifact upload are not reported as passing until the workflow completes. Physical Android visual QA, TalkBack and large-font validation remain open.

## Next exact task

1. Check workflow 47338051070 and record its exact conclusion and failed step, if any.
2. Fix only issues introduced by FE-UX-01, retaining source/test/documentation synchronization.
3. After automated checks are green, continue FE-UX-02: navigation shell and shared screen-layout refinement, using the branch checklist and FE-UX design plan.


---

# Frontend design-quality continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Latest source commit:** `58e32c68140c0fc21b727ead19dec2af1265218a`  
**CI workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47338440760

## FE-UX-01 — shared design system

- Centralized AppText font weights in the existing token module; existing font sizes and line heights remain unchanged.
- GlassCard now has default, soft and raised semantic theme surfaces; default call sites preserve the prior surface.
- PrimaryButton now supports large, medium and compact sizes; medium 52dp remains the default and all sizes are at least 48dp.
- Added design-system contract tests and wired them into Android foundation CI.
- The initial CI run exposed a brittle static test that expected `minHeight: 52` to be hard-coded inside PrimaryButton. The layout contract was corrected to verify token-driven sizing; the latest run passes that suite.

## Verification state

- Run 47338440760 passed Expo Doctor, TypeScript, ESLint, all regression suites (including layout and design-system contracts), Android/web exports, Android SDK/toolchain setup, Prebuild and SpeakBuddyAudio autolinking.
- Gradle debug APK assembly and artifact upload were still in progress at the time of this handoff update. Check the run before claiming the APK artifact exists.
- FE-UX-01 remains IMPLEMENTED — NOT VERIFIED overall because Android light/dark visual QA, TalkBack, 200% font scale, focus and safe-area checks remain blocked by the existing device-test deferral.

## Current task — FE-UX-02 Navigation shell and shared screen-layout refinement

The five tab-root headers were audited. Next implement a reusable theme-aware ScreenHeader (eyebrow, title, optional description and trailing accessory), migrate Learn/Practice/Words/Progress/Me, and refine tab selection/spacing without changing tab order, labels, route destinations, first-launch guards or safe-area/keyboard behaviour.

Before implementation, the FE-UX-02 checklist and acceptance criteria are recorded in `Docs/tasks/feat-android-frontend-foundation.md`. Keep UI components presentation-only and preserve existing application facades and deterministic preview semantics.

## Next exact step

Implement `src/components/ScreenHeader.tsx`, migrate the five tab roots, add header/navigation contract tests, then run TypeScript, ESLint, all root regression suites, route/contrast checks and Android/web exports. Keep physical-device visual/accessibility checks open until actually performed.


---

# FE-UX-02 implementation continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Source commit:** `b714320dc6adf41315b6aa24779d31fd148876a1`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47339640464

## Source work recorded

- Added `src/components/ScreenHeader.tsx` with optional eyebrow, required heading title, optional supporting description and optional trailing accessory. Heading semantics flow through AppText.
- Migrated the five tab roots: Learn, Practice, Words, Progress and Me. Existing copy, content and actions are retained; Learn's daily goal remains in the trailing slot.
- Refined tab bar height/spacing and selected icon treatment without changing tab names/order/labels, keyboard-hide behaviour, safe-area handling or first-launch guards.
- Extended `scripts/test-layout-contract.mjs` to check header composition, five-root adoption and tab-shell invariants.

## Current verification

CI run 47339640464 is validating the commit. At handoff time dependency installation and Expo configuration passed, TypeScript passed and ESLint was running. Do not claim the remaining regression suites, Android/web exports, Prebuild, autolinking or APK assembly passed until the run completes. Manual dark/light visual review, TalkBack, 200% font scale, focus and Android touch-target acceptance remain blocked pending device availability.

## Next exact steps

1. Confirm workflow 47339640464 and record its final status and any failed step.
2. Fix only FE-UX-02 regressions revealed by that run.
3. After source-level checks pass, close FE-UX-02 as IMPLEMENTED — NOT VERIFIED if physical-device review is still unavailable.
4. Continue FE-UX-03: redesign Today, Path and Lesson screen compositions using the approved design system and existing deterministic local previews. Do not fabricate learner progress or production curriculum.


---

# FE-UX-03 learning-experience continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Current code commit:** `b714320dc6adf41315b6aa24779d31fd148876a1`  
**Latest CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47339640464

## FE-UX-02 status

- Shared ScreenHeader is implemented and used by all five tab roots. Tab-shell spacing and selected icon treatment are refined without changing route order, labels or destinations.
- TypeScript, ESLint, all regression suites (including layout/header/navigation contract), route registry, theme contrast, Android/web exports, Prebuild and native speech autolinking passed in CI run 47339640464.
- Gradle APK assembly/artifact upload remain the final automated native-build gate. Physical Android visual/TalkBack/large-font QA remains blocked until the device environment is available.

## Current task — FE-UX-03 Today, Path, Plan and Lesson experience

The next approved visual slice covers Today, learning Path, Plan overview, Lesson detail, Lesson Player and Lesson Summary. Current source uses `@/application/learningPreview` for fixed demonstration content and the local saved daily-practice preference. Do not expand this into a production learning engine.

Required guardrails:
- Never show fabricated weekly minutes, streaks, due reviews, lesson completion or skill scores.
- Path/Plan remain fixed previews, not generated personalized plans.
- Lesson detail/player/summary keep the six activity types, but Repeat and Read Aloud remain text-only and there is no microphone, audio playback or speech inference.
- Typed answers remain temporary, not uploaded or saved; summaries report only the sample activities explored.
- Preserve route IDs, existing application facades, SQLite data contracts and five-tab navigation.

The ordered FE-UX-03 task checklist and acceptance criteria are recorded in `Docs/tasks/feat-android-frontend-foundation.md`.

## Next exact implementation step

Redesign the Today dashboard composition first around one sample next action, the saved daily-goal preference, a Path preview and quick-practice shortcuts. Then implement the four-week Path and fixed Plan presentation, followed by Lesson detail/player/summary. Add focused regression contracts before running the full Android foundation CI.


---

# FE-UX-03 learning-experience redesign — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Current source commit:** `7ced1acb140a9491d20405280cbebad7043774f0`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47341654669

## FE-UX-03 source work

- Today: sample next-step card, saved daily-goal preference, fixed Path entry and quick-practice shortcuts; removed the previous 0% sample-path progress bar.
- Path: week groupings, connected sequence nodes, rationale and explicit preview-available/content-not-in-preview states from the existing data.
- Plan: fixed four-week outline and readable weekly summaries; no generated personalization or adaptive plan.
- Lesson detail: authored objective, skill focus, sample duration, six activity patterns and preview boundaries.
- Lesson Player: focused activity prompt/response surface with step context and clear continuation; Repeat/Read Aloud remain text-only and text answers stay temporary.
- Lesson Summary: lists the sample activities explored and states that no learner result was saved or scored.

## Verification

Run 47341654669 passed Expo configuration, TypeScript, ESLint, the new learner-experience UI contract, all existing root regression suites (onboarding, navigation, demo learning/practice/grammar/vocabulary/progress, profile, pack availability, accessibility, layout, application boundaries, typed results, route registry, theme contrast and design-system contracts), plus Android/web JavaScript exports.

Android SDK platform/toolchain installation was still running at handoff time. Do not claim Prebuild, autolinking or APK assembly/artifact upload passed until the workflow concludes. Physical Android dark/light visual QA, TalkBack, 200% font scale, keyboard/focus, safe-area and touch-target checks remain blocked pending device availability.

## Next exact task

1. Confirm the final conclusion of run 47341654669 and record native build/artifact results.
2. Keep FE-UX-03 marked IMPLEMENTED — NOT VERIFIED until device visual/accessibility acceptance is actually performed.
3. Continue FE-UX-04: Practice, conversation-preview polish and Buddy identity. Preserve scripted conversation labels; do not add an actual microphone/LLM/STT/TTS path or unapproved Buddy artwork/assets.


---

# FE-UX-04 Practice and Buddy identity continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Current branch HEAD at planning:** `50b2476510859dadb4e8cc96a1a936604b13d7cd`  
**Open native workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47341654669

## FE-UX-03 result at source/test level

- Today, Path, Plan, Lesson detail, Lesson Player and Summary visual refinements are implemented in source commit `7ced1acb140a9491d20405280cbebad7043774f0`.
- TypeScript, ESLint, the new learner-experience contract, all root regression/route/accessibility/layout/contrast/design-system tests, and Android/web JS exports passed in workflow 47341654669.
- The workflow passed Expo Prebuild and SpeakBuddyAudio autolinking; Gradle debug APK assembly remains the active step and artifact upload is pending. Confirm the final run before claiming APK success.
- Physical Android dark/light visual review, TalkBack, 200% font scale, safe-area, keyboard/focus and touch-target checks remain deferred until the product owner makes an Android test environment available.

## Current task — FE-UX-04

The next visual task covers Practice hub, Free Talk, Role-play, shared Session and Summary routes. These already use deterministic sample scenarios through `@/application/practicePreview` and have regression coverage.

Design/engineering boundaries:
- Free Talk and Role-play remain distinct learning modes and retain their current scenario IDs and authored content.
- The shared Session UI may be visually improved but must keep Buddy prompts and sample replies fixed/scripted; typed learner text is temporary and must never trigger a generated response.
- Do not display fake live listening/thinking/speaking statuses or activate a mic/audio affordance.
- Listening/Pronunciation stay unavailable until reviewed offline content and validated runtime adapters exist.
- Buddy asset direction is not yet approved. Use existing icons/tokens for a restrained companion mark; do not create or add new character artwork/pose assets without explicit approval.
- No microphone, recording, playback, STT, TTS, LLM or network integration.

The ordered checklist and acceptance criteria are recorded under FE-UX-04 in `Docs/tasks/feat-android-frontend-foundation.md`.

## Next exact source step

Refine the Practice hub's visual hierarchy and availability messaging first. Then migrate Free Talk and Role-play to the shared ScreenHeader, improve their scenario/goal presentation, and redesign the existing scripted Session and Summary. Add route/demo/script/temporary-state regression contracts, then run the full Android foundation CI. Do not start implementation until the in-flight APK workflow is confirmed to avoid cancelling it.


---

# FE-UX-04 implementation continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**UI source commit:** `47bd97d7ff2d422405701475ec1a20c9771913b9`  
**Test commit:** `8ef8a4ae1da8657bb10d4517ae8dc5a94d75354c`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47343119321

## FE-UX-04 source changes

- Practice hub hierarchy separates Speaking from language-skill practice. The five existing destinations remain unchanged; concise availability/privacy language replaces the large global warning panel.
- Free Talk and Role-play use shared ScreenHeader and differentiated purpose copy.
- Role-play scenarios expose setting, learner objective, scenario number, text-preview label and the existing stable scenario link.
- Session uses separate authored Buddy prompt, temporary learner response and fixed example dialogue surfaces. The sample Buddy line is explicitly scripted and does not react to typed input.
- Summary describes only the example preview, with no session result/score claim.
- Buddy is represented by existing chat iconography and theme tokens only; no character image or asset has been approved or added.
- Added `test:practice-experience-contract` to package scripts and Android foundation CI. It checks navigation, stable scenario IDs, fixed/scripted content, temporary response and absence of microphone/audio/network calls.

## Verification status

CI workflow 47343119321 is validating the current source and contract-test commits. Treat the status as pending until the run completes. Manual dark/light Android visual QA, TalkBack, large-font, keyboard/focus, safe-area and physical touch-target review remain blocked until the Android test environment is available.

## Next exact step

1. Confirm the final result of workflow 47343119321 and fix only concrete failures introduced by FE-UX-04.
2. After automated tests/bundles/native gates pass, keep FE-UX-04 marked IMPLEMENTED — NOT VERIFIED until device visual/accessibility acceptance is performed.
3. Continue FE-UX-05: Vocabulary, Progress, Profile and Settings visual refinement with evidence-backed progress and explicit local privacy boundaries.


---

# FE-UX-04 verification and FE-UX-05 continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Current docs HEAD:** `62e5dfdcb3b7bbe71ee1c027016ced2857bed0e7`  
**Latest CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47343516014

## FE-UX-04 current state

- UI source commit: `47bd97d7ff2d422405701475ec1a20c9771913b9`.
- Contract-test commit: `62e5dfdcb3b7bbe71ee1c027016ced2857bed0e7`.
- The earlier run 47343119321 failed only because two new tests required different literal copy than the implemented screens. Assertions were aligned with the actual visible strings; no app behaviour was changed for that test failure.
- Run 47343516014 passed TypeScript, ESLint, the corrected practice-experience contract, all root regression suites, Android/web JS exports, Expo Prebuild and SpeakBuddyAudio autolinking. Gradle debug APK assembly is the active final step; artifact upload is pending.
- Manual Android dark/light visual QA, TalkBack, large fonts, focus, keyboard, safe-area and touch-target checks remain blocked pending device availability.

## Current task — FE-UX-05 Vocabulary, Progress, Profile and Settings

Audit completed. Target screens:
- Words list, word detail and sample review.
- Progress overview and skill detail.
- Me summary and read-only Profile.
- Settings home and Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage, About & Licenses sections.

Non-negotiable data boundaries:
- Vocabulary is the eight-word sample bank, not the Core-3000 catalogue. Do not show coverage/mastery/due dates.
- Sample review is temporary; it does not persist outcomes or schedule the next review.
- Progress is evidence-first. Keep “not yet measured” rather than using zero/percent/CEFR placeholders.
- Profile is the real device-local onboarding profile and is read-only; do not invent edit actions.
- Settings reads actual Android system text scale/reduced motion and presents unsupported features as information, not fake switches.
- No database mutation, new settings control, reminders, streak repair, export/delete, analytics, network calls or new dependencies.

The full FE-UX-05 checklist and acceptance criteria are now in `Docs/tasks/feat-android-frontend-foundation.md`.

## Next exact step

First confirm the final conclusion/artifact state of run 47343516014. Then implement the FE-UX-05 visual slices and new contract tests in the same frontend branch. Do not mark device visual/accessibility gates complete without actually reviewing on an Android emulator/device.


---

# FE-UX-05 implementation and combined verification handoff — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Latest code head:** `999ce5a3085cf6abfcc63e4a1957d6ffead07640`  
**Combined CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357

## FE-UX-05 source work

- Words list, word detail and sample review have been visually refined. Search, clear-search, sample status, word meaning/example/hint and one-word-at-a-time reveal remain local.
- Progress overview and skill detail retain source-backed skill descriptions and “NOT YET MEASURED”. No invented scores, percentages, CEFR estimates, streaks or charts were introduced.
- Me/Profile remain backed by the device-local onboarding profile and read-only. They use shared headers and compact local-storage messaging.
- Settings home and six section routes use shared headers/compact surfaces. Android text scale and reduced-motion are still read from platform APIs; unavailable features remain informational.
- Added `test:learner-evidence-settings-contract` and CI step for sample vocabulary, no-master/no-due review, evidence-first progress, read-only local profile and informational Settings boundaries.

## Combined verification state

Run 47345313357 passed Expo config, TypeScript, ESLint, all FE-UX-01 through FE-UX-05 UI contract tests and existing regressions, route/accessibility/layout, application-boundary, typed result, theme contrast, design-system tests, Android/web JS exports, Android SDK/native toolchain, Expo Prebuild and SpeakBuddyAudio autolinking.

Gradle debug APK assembly is still in progress. Do not claim artifact upload or successful APK assembly until GitHub confirms the final job and artifact. Physical Android light/dark visual QA, TalkBack, 200% font scale, keyboard/focus, safe-area and touch-target checks remain unperformed and must stay open.

## Remaining work

1. Confirm the final conclusion and artifact list for run 47345313357.
2. Perform manual Android device/emulator visual and accessibility review when the test environment is available; do not infer it from CI.
3. Keep current UX guardrails: no fake vocabulary mastery/review dates, no fabricated progress metrics, no profile edit controls, no fake Settings switches, and no microphone/AI/network functionality.
4. Continue any further visual issues discovered by the device review as a new ordered branch task with acceptance criteria and focused tests.


---

# FE-11 Android release-readiness continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Latest code commit:** `999ce5a3085cf6abfcc63e4a1957d6ffead07640`  
**Latest documentation commit before this runbook update:** `d3c333a137352c6e5032ea7a61b02e19022d991d`  
**Combined CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357

FE-UX-01 through FE-UX-05 are source-implemented and their automated contracts pass. The combined CI passed TypeScript, ESLint, all root regression suites, route/accessibility/layout/contrast, Android/web JavaScript exports, Expo Prebuild and SpeakBuddyAudio autolinking. At the latest verified check, Gradle debug APK assembly was still active and the artifact list was empty. Do not claim APK success without the completed workflow and downloadable `speakbuddy-android-debug` artifact.

## Next exact task

1. Confirm workflow 47345313357 completes successfully and that the debug APK artifact is present.
2. Follow `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md` for install, cold launch, all-route smoke checks, light/dark theme, 200% font scale, keyboard/safe-area, TalkBack, reduced motion, synthetic SQLite process restart and privacy checks.
3. Record device model, Android version, RAM tier, tested commit, pass/fail and redacted issue evidence. Do not use real learner speech or personal information.
4. Keep Tier L/Tier M native capture feasibility separate from normal learner functionality and do not claim VAD/STT/LLM/TTS or scoring readiness.
5. Update FE-11 only with observed test evidence. Manual device and accessibility gates cannot be closed from GitHub CI alone.

No merge to `main`, production deployment, audio upload, cloud account or new runtime integration is authorized by this handoff.

---

# Current continuation — source work and deferred device queue — 4 December 2026

Active branch: feat/android-frontend-foundation
Latest code commit before the FE-12 documentation update: f8826255bccf757720beace8f3469b9a4e9d0e9c
Successful Android foundation CI: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357

## Verified native packaging

Workflow 47345313357 completed successfully. Source checks, regression suites, TypeScript, lint, Android/web JS exports, Expo Prebuild, native audio-module autolinking, Gradle debug APK assembly and artifact upload passed. Artifact speakbuddy-android-debug: 58,903,665 bytes. This does not establish physical-device behavior.

## Work separation

All Android Studio, SDK/emulator, TalkBack, physical-device, SQLite restart, capture-format, Runtime Lab native integrity/downloader and network-inspection tasks are listed in Docs/ANDROID_STUDIO_DEFERRED_WORK.md. Use Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md when executing them. Do not make device QA the active source-development task.

## FE-12 — vocabulary review scheduling core

Added src/domain/vocabularyReviewScheduler.ts. It is a pure TypeScript transition engine that requires a caller-supplied, versioned policy. No production interval constants are embedded. It validates timezone-qualified timestamps, calculates UTC due dates, preserves state for not-assessable outcomes and prevents one review from assigning retained or needs_relearning. Tests are wired into the Android foundation workflow.

The engine is not connected to the current sample vocabulary review UI, SQLite, due queues or progress. Exact interval policy, aggregation, event schema, persistence and retention remain open in the source specifications.

## Next exact steps

1. Verify the latest workflow for FE-12; fix concrete TypeScript, lint or test failures.
2. Keep the engine policy-injected and disconnected from the demo review UI until policy and storage contracts are approved.
3. Continue source-side domain foundations only where the source specification contains a sufficiently defined rule.
4. Keep open schema, mastery thresholds, CEFR, recommendation weights, retention and deletion decisions explicit rather than inventing values.
5. Leave device-only work in Docs/ANDROID_STUDIO_DEFERRED_WORK.md until Android Studio or test hardware is available.

No merge to main, production deployment, audio upload, cloud account or model inference is authorized by this continuation.

---

# New-chat handoff — content validation continuation — 4 December 2026

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Current branch head:** `67fc44093369814bfedadd152a0598aec3174d95`  
**Latest workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47393256932

## Verified current state

- The branch is ahead of the previously documented `999ce5a...` / FE-UX-05 snapshot. Do not reset to that baseline.
- FE-UX-01 through FE-UX-05 are implemented and their automated source contracts passed in the earlier combined run `47345313357`; physical Android appearance/accessibility still remains deferred.
- FE-12 added a pure, policy-injected vocabulary review scheduler. Its focused test passed in the current workflow. Keep it disconnected from sample review UI, SQLite and production queues until interval/event/persistence/retention policy is approved.
- CONTENT-01 adds validation-only domain infrastructure: vocabulary, grammar, lesson, exercise, phrase, speaking-task, assessment, conversation-scenario and dialogue validators; source rights; content-pack manifest; preflight; and an end-to-end content-pack validation orchestrator.
- The latest head commit fixes Set iteration/type inference and measured asset-ID extraction in `src/domain/speakBuddyContentPackValidator.ts`.
- Workflow `47393256932` has passed Expo Doctor, TypeScript, ESLint, configured root regression and content suites, Android/web JS exports, Android SDK/toolchain setup, Prebuild and SpeakBuddyAudio autolinking. At the latest check Gradle APK assembly was still active; no final conclusion or artifact was available.

## Current task

`CONTENT-01 — Typed educational-content validation and pack preflight` is source-implemented and automated-test validated, but is not fully verified until the active CI workflow completes. Read `Docs/tasks/feat-android-frontend-foundation.md` at its CONTENT-01 section first.

## Next exact steps

1. Confirm the final state and artifact list for workflow `47393256932`.
2. If Gradle and upload succeed, update CONTENT-01 status and handoff with the verified artifact details. If they fail, inspect the failing job/step and make a narrow fix on this branch.
3. Review CONTENT-01 validator edge cases against `Docs/Educational_Content_Library_Specification (1).md`. This specification is still Version 0.1 Proposed for review and approval; retain [PROPOSED]/[OPEN] boundaries.
4. Do not introduce pack publication/download/installation, production content or new runtime integration without approved specifications and explicit implementation scope.
5. Keep Android Studio/emulator/physical-device work in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`; it must not block source-side development.

## Known documentation synchronization gaps

- `Docs/README.md` and `Docs/CHANGELOG.md` did not exist on this branch at the audit point. Create them and index the current source/spec/task documents.
- `Docs/IMPLEMENTATION_STATUS.md` and this handoff previously reflected older FE-UX/FE-12 snapshots; append the new CONTENT-01 state and keep CI packaging status distinct.
- The branch task checklist was 827 lines and ended at FE-12; CONTENT-01 must be recorded as a separate workstream.

## Boundaries

No main merge, deployment, branch deletion, cloud backend, remote account, audio upload, production AI inference or learner diagnostic is authorized by this handoff.


---

# FE-15 progress projection continuation — 4 December 2026

**Active branch:** `feat/android-frontend-foundation`  
**Latest source commit:** `81333aa000027ccc6d94f230787b8372777931f6`  
**Latest branch commit at CI registration:** `07d5bcb2c157fb6546c373ed134c90b60a3a0684`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47396233850

## New source work

- Added `src/application/progressProjection.ts`, a read-only application-level composition of the existing lesson activity completion, evidence-quality and competency-evidence domain modules.
- Added `scripts/test-progress-projection.mjs` and registered it as `test:progress-projection` in the root package and Android foundation CI.
- The projection accepts existing attempt snapshots/assignment records, candidate evidence, a caller-injected versioned quality policy and an explicit timezone-qualified observation time.
- It deliberately keeps activity completion separate from competency evidence, and returns explicit empty/no-evidence states. No learner score, CEFR, mastery, recommendation, database mutation or UI route is created.

## Current verification

Run `47396233850` is the first non-cancelled workflow for the final progress-projection CI registration commit. At handoff update, it was still in runner setup. Do not mark FE-15 tested until TypeScript, lint, focused tests, the root regression set and the expected build steps are confirmed.

Earlier fast-run attempts 47396195690, 47396203605 and 47396227800 were cancelled by workflow concurrency when subsequent commits arrived; they are not test failures and must not be counted as passing.

## Next exact steps

1. Inspect and complete workflow `47396233850`; diagnose any failing step narrowly.
2. Mark FE-15 automated tests separately from source implementation and APK packaging.
3. Do not connect the projection to SQLite or learner progress screens yet: the full learning-event/attempt/assignment schema and evidence presentation policy remain proposed/open.
4. Continue only source-defined, testable work; keep Android Studio and physical-device checks in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


---

# FE-15 verification checkpoint — 4 December 2026

**Source/test revision:** `0c160f1ed373c5f333d762d4cde6c94bde6615f4`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47396706196

- FE-15 source and regression test are implemented.
- [TESTED] Expo Doctor, TypeScript, ESLint, the new progress-projection suite, all configured root/domain/UI/content regression suites, Android/web JavaScript exports, Expo Prebuild and SpeakBuddyAudio autolinking passed.
- [IN PROGRESS] Gradle debug APK assembly remains active; no final conclusion or artifact upload is available yet.
- Keep FE-15 disconnected from SQLite and learner UI until the logical event/attempt/assignment schema and evidence presentation policy are approved.
- Next exact step: confirm the final workflow conclusion and APK artifact, then continue the next unblocked source-side task.


## Continuation checkpoint — FE-16

- Active branch: `feat/android-frontend-foundation`.
- FE-16 hardens `src/domain/applicationError.ts` with `isApplicationError(value)`, strict top-level/context allowlists and runtime validation in `createApplicationError`.
- Regression coverage added in `scripts/test-application-result.mjs`; the existing Android foundation workflow already invokes `npm run test:application-result`.
- Source commit: `989abdae23084e83a7e4854ef80515f8779dfb10`; test commit: `c3a60c3c11e0e5cb0d52fec564e614b8e0d72cc9`.
- FE-16 remains IMPLEMENTED — NOT VERIFIED until the newly triggered workflow completes.
- Do not add retry loops, exponential backoff, telemetry, correlation-ID generation, or recovery screens based on the proposed error-handling document alone.
- Continue to keep Android Studio/device-only acceptance in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


### FE-16 CI correction

- Initial CI run `47398214209` failed at TypeScript because the optional feature union included `undefined` at the allowlist check.
- Corrected by narrowing to `NonNullable<ApplicationErrorContext['feature']>` in commit `cc777c23bfb96a1393aaf7d2caea38c5fa01c257`.
- Corrected workflow `47398390133` is running. Do not mark FE-16 tested until the full run concludes successfully.


## Latest verified continuation checkpoint — 5 December 2026

- Active branch: `feat/android-frontend-foundation`.
- FE-15 progress projection and FE-16 application error envelope validation are TESTED at source/CI level.
- Successful workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47398390133.
- Workflow passed Expo Doctor, TypeScript, ESLint, all configured regression suites, Android/web exports, Expo Prebuild, SpeakBuddyAudio autolinking, Gradle debug APK assembly and artifact upload.
- Artifact: `speakbuddy-android-debug`, 58,903,664 bytes; digest `sha256:69336052495eec991b2294e561b0f6e13f978156299e728c01257d714df89b5e`.
- FE-16 adds `isApplicationError(value)`, strict top-level/context allowlists and runtime validation in `createApplicationError`.
- Do not claim Android install/device QA, TalkBack, native capture, migration recovery or real speech inference verified. Those remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Persistence integration remains gated on approval of the logical lesson attempt/event/assignment schema. Content publishing/install remains gated on approved curriculum, rights and pack release governance.


## FE-17 current checkpoint — 5 December 2026

- `completeOnboarding` now opens one database connection and wraps the profile upsert plus completion-marker update in one SQLite transaction.
- The shared upsert helper is used by both standalone draft save and onboarding completion; the former remains one SQL statement.
- New suite: `scripts/test-learner-profile-transaction.mjs`; registered as `test:learner-profile-transaction` and included in Android foundation CI.
- Tests cover commit, simulated second-write failure with rollback, single connection, invalid draft before DB access and preserving completion state when a later draft is saved.
- Latest CI run: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47481951136 (queued at checkpoint).
- FE-17 remains IMPLEMENTED — NOT VERIFIED until workflow completion. Fake database transaction tests do not replace native SQLite/device tests.


### FE-17 CI correction — 5 December 2026

- Initial run `47481951136` passed TypeScript, ESLint, onboarding and navigation tests but failed the new transaction suite because the test harness counted connections on the wrong injected function.
- Corrected the test injection in commit `5e12149c2c945e939549f1fd7e59f4c23c01bee0` and expanded the fake database to model SQL upsert conflict semantics for completed profiles.
- Corrected run `47482054920` is in progress. Do not mark FE-17 tested until it completes.


## Latest verified checkpoint — 5 December 2026

- Active branch: feat/android-frontend-foundation.
- FE-17 atomic onboarding completion: TESTED at source/CI level.
- Successful workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47482054920.
- Head commit tested: 5e12149c2c945e939549f1fd7e59f4c23c01bee0.
- Pipeline passed TypeScript, ESLint, onboarding transaction tests, all configured regression suites, Android/web exports, Expo Prebuild, SpeakBuddyAudio autolinking, Gradle debug APK assembly and artifact upload.
- Artifact: speakbuddy-android-debug, 58,903,659 bytes; digest sha256:94e50cc1f8deb01478db62d37cd35fd728e5eb9ee71e54db8392c3f9d6aabf5f; expires 12 December 2026.
- FE-18 is the single active frontend task: lesson player interaction state machine and UX completion for six sample activity types. Scope and acceptance criteria are in the branch task checklist.
- Keep sample responses in-memory only. Do not add microphone/audio, AI, scoring, progress persistence or attempt schema.
- Continue Android Studio/device-only checks separately in Docs/ANDROID_STUDIO_DEFERRED_WORK.md.


### FE-18 implementation checkpoint — 5 December 2026

- FE-17 completed and verified in workflow 47482054920.
- FE-18 source implementation is in place: src/application/lessonPreviewSession.ts, app/lesson/player/[lessonId].tsx and scripts/test-lesson-preview-session.mjs.
- The six sample activity types now have explicit submit/retry/advance rules. Text-only preview responses remain in-memory; no audio, AI, assessment or learner progress is added.
- CI run 47488336865 is the active verification run. Keep FE-18 IMPLEMENTED — NOT VERIFIED until it succeeds.


## Current development checkpoint — 5 December 2026

- Active branch remains `feat/android-frontend-foundation`; do not merge to main or deploy without explicit approval.
- FE-18 lesson-player preview interaction state machine is TESTED at source/automated-CI level. Workflow `47488696511` passed all configured checks and uploaded `speakbuddy-android-debug` (58,903,658 bytes; SHA-256 `1ed2b99e983c3a2244c66107f66c3477c31e03c7c9641c8c9b455145fb1f1980`; expires 12 December 2026).
- FE-18 does not implement real speech, AI tutor responses, persistent attempts, assessment, scoring or learner progress.
- Device-only gates remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`: install/cold launch, route/back behavior, keyboard, TalkBack, 200% font scale, visual checks, SQLite restart and Tier L/Tier M capture/privacy checks.
- Next product work may proceed to Phase 2 AI Debate and simulated AI Group Discussion only as a separately scoped feature set. The source feature specification's flows and evaluation criteria are proposals requiring review; preserve `[PROPOSED]`/`[OPEN]` labels and do not silently approve scoring, CEFR thresholds, age policy or content policy.
- Use recommended planning defaults unless the product owner changes them: deliver both modes; GD uses three AI participants plus learner; voice-first with text fallback; detailed feedback after each session; start from a reviewed offline topic library. These are planning defaults, not approval of unresolved curriculum, assessment or policy details.
- Keep Phase 3 real-person rooms out of scope. Keep all Phase 2 work on this branch, offline/on-device, and free of cloud inference or audio uploads unless the product owner explicitly approves an architecture change.

## Current engineering slice — FE-19

- SQLite schema version 2 adds local lesson-attempt snapshot and event tables.
- `src/data/lessonAttemptRepository.ts` is the durable persistence boundary for the existing pure `lessonAttemptLifecycle` domain model.
- Event and snapshot writes are transactional; exact duplicate events are idempotent; persisted definition/event fields are allowlisted to exclude transcripts, audio URIs, raw answers and scores.
- Regression suite: `npm run test:lesson-attempt-repository`, registered in `.github/workflows/android-foundation.yml`.
- Workflow 47491353860 is validating the branch. Do not report FE-19 as tested until it completes successfully.
- The learner lesson-player UI is not yet wired to the repository. Android migration, process-restart and interruption checks remain device-only deferred work.

## Active continuation — FE-19 lesson preview persistence integration (5 December 2026)

- Current branch: `feat/android-frontend-foundation`; do not merge to `main` or deploy without explicit approval.
- Added SQLite schema v2, `src/data/lessonAttemptRepository.ts`, `src/application/lessonAttempt.ts`, and player integration in `app/lesson/player/[lessonId].tsx`.
- The six-activity sample preview now opens/resumes a local attempt and persists activity/attempt lifecycle state. Sample text and selected choices remain in component memory only.
- Repository and application integration tests are registered as `test:lesson-attempt-repository` and `test:lesson-attempt-application`; the learner-experience contract test now asserts the persistence boundary.
- Workflow `47492289247` failed TypeScript because the UI spread a discriminated union from `createLessonPreviewSession`. The code was corrected by narrowing the active session in `createActiveLessonSession`; initial correction commit `6038fc95a0d0011dc203e387fd268cad6bbf0721`; subsequent recovery handling, stale-content guards, activity-sequence validation, process-stop recovery tests and UI contract assertions are included through source commit `213b0932a97d145476dad6a7d03a3a8d4644e729`.
- Workflow `47492289247` failed TypeScript before the union-narrowing correction. Workflow `47492932859` exposed a missing SQLite-provider mock in the repository harness; workflow `47493066081` then exposed two simulated event timestamps that were not chronological. Both test issues were corrected, with the timestamp fix in commit `46763684add9722befe95d85965dbcd75973aa9d`. Fresh full workflow `47493170277` is validating the current source; do not mark FE-19/FE-20 TESTED until it passes.
- Next: verify the current branch's full Android foundation workflow; fix any test/lint/build failures; then implement a learner-facing resumable lesson entry point and safe abandoned-attempt handling. Keep physical SQLite migration, force-stop/relaunch and interruption checks in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Product boundary: preview completion is not learning evidence, a score, mastery or CEFR placement. No raw answer/transcript/audio is persisted.

## FE-20 continuation — resumable lesson dashboard entry (5 December 2026)

- Added `getResumableLessonPreview` in `src/application/lessonAttempt.ts`; it returns only the most recent supported sample lesson's safe labels and counts.
- `app/(tabs)/learn.tsx` now displays a Continue sample lesson card when an unfinished preview exists, and routes to the player which restores the saved position.
- Added application regression coverage and learner-experience contract assertions. Workflow 47492932859 failed in the repository test harness because the new default SQLite provider import was not mocked. The harness was corrected in commit `72de5d60e24dd4c55705cd8964384de14294b5d1`; a fresh CI run is pending.
- Do not mark tested until workflow 47493170277 validates the corrected test harness and the latest source. Android SQLite force-stop/relaunch and migration validation remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

## FE-21 continuation — explicit sample-attempt abandonment (5 December 2026)

- Added `abandonLessonPreviewAttempt` to `src/application/lessonAttempt.ts`. It only accepts active/interrupted `preview-v1` attempts and records the existing `attempt_abandoned` lifecycle event.
- The lesson player now presents a confirmation dialog and **End this attempt** action. Cancel preserves the current session; confirm ends the attempt and returns to lesson detail.
- Abandoned attempts are terminal and excluded from the resumable query. Reopening the lesson creates a new attempt ID; attempt history is retained.
- Added application tests for active/interrupted abandonment, repeat-abandon rejection, completed-attempt protection and fresh attempt creation, plus a UI contract assertion.
- Workflow `47493791899` completed successfully for FE-19/FE-21 source at commit `104f9e6441f9edefd3f5bcc5dd192dc6efc9549b`: TypeScript, ESLint, configured regression suites, Android/web exports, Expo Prebuild, speech-module autolinking, Gradle debug APK assembly and artifact upload all passed. The follow-up FE-21 UI assertion and FE-22 history changes are included in the current source commit and require a fresh workflow.
- Next: obtain a workflow `47493791899` for the current branch head, fix any failures, then continue learner progress read-model integration. Keep SQLite force-stop/relaunch and migration checks deferred under `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

## FE-22 continuation — local sample activity history (5 December 2026)

- Repository: `buddyforstudydev-art/SpeakBuddy-`; active branch: `feat/android-frontend-foundation`.
- Added `listRecentLessonAttempts(limit)` to SQLite. It returns a bounded recent window across active, interrupted, completed and abandoned statuses; `listResumableLessonAttempts` remains unchanged.
- Added `getLessonPreviewHistory(limit)` to the application layer. It filters to `preview-v1` and known current lesson definitions, exposing only lesson/activity labels, status, preview-completion counts and last-event time.
- Progress now presents loading/error/empty/history states. Skill evidence remains NOT YET MEASURED; sample activity completion does not count as assessed English evidence.
- New coverage: repository all-status ordering and limit, application completed/abandoned projection and stale-definition guard, Progress UI contract and FE-21 explicit end-attempt assertion.
- Status: IMPLEMENTED — NOT VERIFIED. Workflow 47497933446 is active: TypeScript, ESLint, all focused history tests, configured regression suites, Android/web exports, Prebuild and native autolinking passed; Android debug APK assembly and artifact upload remain pending. Android SQLite force-stop/relaunch, TalkBack and large-font checks remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

## FE-22 verification update — 5 December 2026

- Workflow `47497933446` completed successfully for source commit `5c79f22be75641ef3829e57b828499c7531180ab`, including TypeScript, ESLint, all configured regression suites, Android/web exports, Expo Prebuild, native speech autolinking, Gradle APK assembly and artifact upload.
- APK artifact: `speakbuddy-android-debug`, ID `15923658999`, 58,903,660 bytes, archive SHA-256 `07eb59eeac557c8467e74347f7b6053c6c758b79b78475abda4d0a0f8f3829a1`, expires 12 December 2026.
- FE-19/20/21/22 are verified at source/automated-CI level. Physical SQLite process-restart, Android accessibility and speech-capture checks remain deferred.
- Documentation-only status updates follow on the same branch. Continue development only on `feat/android-frontend-foundation`; do not merge or deploy without explicit approval.

## FE-23 continuation — refresh Progress history on tab re-entry (5 December 2026)

- The Progress screen now calls the existing async-resource retry after regaining navigation focus, except on initial focus when the first mount read is already running.
- Uses `useFocusEffect` and a one-time ref guard; no polling, notifications, telemetry or network calls.
- Added the focus-refresh UI contract to `scripts/test-learning-experience-contract.mjs`.
- Status: IMPLEMENTED — NOT VERIFIED; await Android foundation workflow.


## FE-23 verification closeout and FE-24 continuation — 5 December 2026

- Active branch: `feat/android-frontend-foundation`.
- Verified head: `9e71b87397ca143f3046c8cf54ad5ff404e15f03` (`feat(progress): refresh local history on tab focus`).
- Latest workflow `47501072448` completed SUCCESS. All 58 steps passed: dependency install, Expo checks, TypeScript, ESLint, all configured regression tests including Progress focus-refresh contract, Android/web exports, Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.
- Artifact: `speakbuddy-android-debug`, ID `15925176412`, 58,903,670 bytes; SHA-256 `d7bd6a72a3f3df92742439e3cc8c47b6bb80fe09d234878c4db2f6e9fd315`; expires 12 December 2026.
- FE-23 / BL-36 status: TESTED at source/automated-CI level. Android SQLite process-restart remains deferred under AND-06/AND-07.
- Next exact task: FE-24 — strict runtime validation for persisted lesson-attempt snapshots and corruption-safe repository reads. Inspect `src/domain/lessonAttemptLifecycle.ts`, `src/data/lessonAttemptRepository.ts`, `scripts/test-lesson-attempt-repository.mjs` and `Docs/ERROR_HANDLING_AND_RECOVERY.md` first. Keep schema v2, event semantics and preview-only boundaries unchanged.
- Do not begin Phase 2 Debate/Group Discussion implementation before BL-31/P2-01 approvals. Do not merge, deploy or delete branches.


## FE-24 implementation checkpoint — 5 December 2026

- Active branch: feat/android-frontend-foundation.
- Latest source implementation commit: d26ce80de6321c4c77e766cf8f62b2bcbdb3ab9e (fix(storage): validate persisted lesson attempt snapshots).
- FE-23 remains the last fully verified task at source commit 9e71b87397ca143f3046c8cf54ad5ff404e15f03, workflow 47501072448 SUCCESS.
- FE-24 adds src/domain/lessonAttemptSnapshotValidator.ts, integrates validation into all lesson-attempt repository reads and maps invalid stored state to safe DATABASE_CORRUPT application errors.
- The validator enforces exact snapshot fields and replays lifecycle receipt fingerprints through the established reducer. Schema-v2 and the preview-only learning boundary remain unchanged.
- Expanded scripts/test-lesson-attempt-repository.mjs. Repository tests, TypeScript, ESLint, all configured regression suites, Android export and web export passed in workflow 47522196911. Expo Prebuild and SpeakBuddyAudio autolinking passed. Gradle APK assembly is still running; no APK artifact is available until that step and upload finish.
- FE-24 remains IMPLEMENTED — NOT VERIFIED until workflow 47522196911 completes successfully.
- Next: inspect terminal workflow result. Correct any genuine test/build issue. After full workflow success, update the task, implementation status, changelog, backlog, frontend matrix and this handoff with exact artifact evidence. Physical Android SQLite restart/TalkBack/font-scale/PCM device tests remain deferred.
- Do not merge, deploy, delete branches or begin Phase 2 Debate/Group Discussion before BL-31/P2-01 approval.



## Next queued task after FE-24 — FE-25 (5 December 2026)

- FE-24 source commit: d26ce80de6321c4c77e766cf8f62b2bcbdb3ab9e.
- FE-24 workflow 47522196911 has passed 56 steps, including TypeScript, ESLint, all configured regression tests, Android/web exports, Expo Prebuild and native speech-module autolinking. Last observed status: Gradle debug APK assembly in progress; no artifact uploaded and no failure reported.
- Do not push source changes while this same-branch workflow remains active because the workflow concurrency group cancels the previous run on a new source push.
- Once the run is terminal, finish FE-24 verification/documentation first.
- Next planned task: FE-25 — safe async-resource errors and corruption-aware Progress recovery. The current `useAsyncResource` discards rejection details, so Progress cannot distinguish terminal `DATABASE_CORRUPT` from retryable read errors and always displays Retry. FE-25 will preserve only validated safe ApplicationError envelopes, remove Retry for terminal corruption, retain retry for unknown/transient errors, and add focused contracts. Branch checklist contains the ordered plan and acceptance criteria.
- No raw exceptions, SQL/JSON contents or learner response data may enter UI state. Do not add automatic database repair, reset, export or cloud recovery.


## FE-24 verified; FE-25 implementation checkpoint — 5 December 2026

- Active branch: `feat/android-frontend-foundation`.
- FE-24 source commit: `d26ce80de6321c4c77e766cf8f62b2bcbdb3ab9e`; workflow `47522196911` completed SUCCESS, including all configured tests and Android debug APK assembly/upload.
- FE-24 artifact: `speakbuddy-android-debug`, ID `15934491435`, 58,903,660 bytes; SHA-256 `67d8fa9c9ba66f7dc3929fe6279807f90a617670b51c6ad2b51dfe8374d60313`; expires 12 December 2026.
- FE-24 is TESTED at source/automated-CI level. Android SQLite corruption, force-stop/restart and accessibility remain deferred; see `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- FE-25 source commit: `9468895baefedfd56e48ff67af6bf776549f070c` (`fix(progress): handle terminal history corruption safely`).
- FE-25 adds a plain-object/runtime-guarded error normalizer that copies and freezes only safe ApplicationError fields; raw Error objects and arbitrary values are not stored. The async-resource state preserves the optional safe envelope.
- Progress has no Retry affordance for `DATABASE_CORRUPT` or other typed non-retryable errors. Unknown failures and explicitly retryable errors retain Retry. The corruption message says the stored record has not been changed/reset and that skill areas remain available.
- Focused suite `test:async-resource-recovery` is registered in package scripts and Android foundation CI.
- [IN PROGRESS] Workflow `47524747556` is the FE-25 verification run. Keep FE-25 IMPLEMENTED — NOT VERIFIED until the full workflow and APK artifact upload succeed.
- Next action: inspect all FE-25 CI steps; correct any actual issue before moving on. Do not begin a new source task before FE-25 is closed.
- Do not merge, deploy, delete branches or start Phase 2 Debate/Group Discussion before BL-31/P2-01 approval. Keep native/device work separately tracked.


- The initial FE-25 CI attempt 47524498183 failed in the focused test because the validator/test harness used strict cross-realm object prototype identity; no typecheck or lint failure was reported. The safe normalizer now accepts cross-realm plain records while rejecting Error/class instances, and the assertion normalizes nested test objects across VM realms. Corrected workflow 47524747556 is the active verification run.


## FE-25 verified closeout — 5 December 2026

- Active branch: `feat/android-frontend-foundation`.
- Corrected source commit: `286e889666473629862808b9c65a497b2bb50c25`.
- Workflow `47524747556` completed SUCCESS: TypeScript, ESLint, all configured regressions including async-resource recovery, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload passed.
- Artifact `speakbuddy-android-debug`, ID `15935213691`, 58,903,664 bytes; SHA-256 `aaa0c7439d461b1dcc5c63ffafd33fe46ce074d9583f0ec689b76aefb7de9ea2`; expires 12 December 2026.
- FE-25 is TESTED at source/automated-CI level. Device acceptance remains deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Initial test failure was cross-realm prototype identity; the normalizer and assertion were corrected, and the complete corrected workflow passed.
- Next: bounded source-side gap audit against the authoritative product pack. Do not start unapproved AI/runtime/content or Phase 2 Debate/GD work. Keep Android Studio work in the deferred log. Do not merge, deploy or delete branches without approval.


## Next source task — FE-26 (5 December 2026)

- FE-25 is TESTED at source/automated-CI level: workflow `47524747556` SUCCESS; APK artifact `15935213691` uploaded.
- Next task is FE-26: strict runtime validation of persisted learner-profile rows in the existing SQLite schema before application/UI use.
- Checklist and acceptance criteria are recorded at the end of `Docs/tasks/feat-android-frontend-foundation.md`; backlog item BL-39 is NOT STARTED.
- Scope excludes schema migration, database reset/repair, cloud sync, export/deletion, AI/runtime integrations and Phase 2 Debate/GD.
- Keep Android Studio/device acceptance in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`. Do not merge, deploy or delete branches without approval.


## FE-26 verified closeout and next frontend task — 5 December 2026

- Active branch: `feat/android-frontend-foundation`.
- FE-26 source commit: `1fb3d563c7c1d2442135839f36d1776b8c180d5e`.
- Workflow `47527286422` completed SUCCESS: focused profile validation and transaction tests, TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload passed.
- APK artifact: `speakbuddy-android-debug`, ID `15935564896`, 58,903,661 bytes; SHA-256 `e218487c50a8be7e041c318ff1f864756cb9f497232b6e45f19992a1fa4883d5`; expires 12 December 2026.
- FE-26 / BL-39 is TESTED at source/automated-CI level. Physical SQLite corruption/restart and Android accessibility acceptance remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Next task: FE-UX-06 — refine the remaining learner-facing Practice skill screens (Grammar, Listening and Pronunciation) and Pack Manager. This is frontend work, not backend work. Preserve preview/readiness boundaries and do not add unsupported controls.
- Continue only on this branch. Do not merge, deploy, delete branches or implement unapproved Phase 2 Debate/GD, cloud accounts, cloud AI or backend services.


## Current frontend continuation — 5 December 2026

- Active branch remains `feat/android-frontend-foundation`.
- FE-UX-06 is TESTED at source/automated-CI level. Workflow `47528920172` SUCCESS; APK artifact `15937061430`, SHA-256 `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`.
- FE-UX-07 is IMPLEMENTED — NOT VERIFIED: Welcome, current-build privacy notice, exactly five onboarding questions, saved draft/resume and diagnostic deferral. Focused test and all non-APK CI gates passed in attempt `47540374098`; Gradle APK assembly did not finish before the combined continuation.
- FE-UX-08 is IMPLEMENTED — NOT VERIFIED: Android hardware Back from the five tab roots and active lesson-player pause/exit choices. Pure decision helper and focused test suite are registered in CI.
- A combined Android foundation CI run must pass through APK artifact upload before FE-UX-07/08 are closed. Do not treat an Android/web bundle export as a completed native build.
- Continue learner-facing frontend work. Keep Android Studio/device acceptance in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`. No backend/cloud/auth/AI speech integration, no Phase 2 Debate/GD before approval, no merge/deploy/delete/branch switch without approval.


## Current frontend continuation — 5 December 2026 (route-access hardening)

- Active branch: `feat/android-frontend-foundation`.
- FE-UX-06 is TESTED: workflow `47528920172` SUCCESS; Android APK artifact `15937061430`, 58,903,664 bytes, SHA-256 `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`.
- FE-UX-07 and FE-UX-08 are IMPLEMENTED — NOT VERIFIED. Their focused tests, TypeScript, ESLint, existing regressions, Android/web exports, Prebuild and native autolinking passed in workflow `47541722337`; Gradle APK assembly and upload remained outstanding.
- FE-UX-09 is IMPLEMENTED — NOT VERIFIED: root-level local-profile guard, diagnostic gate, safe return-path allowlist and deep-link continuation through the first-launch flow. `test:learner-route-access` is registered in CI.
- The replacement combined workflow must pass all checks and APK upload before FE-UX-07/08/09 are marked TESTED.
- Continue with frontend workflows. Android physical Back, deep-link launch, TalkBack, large-font, restart and keyboard testing remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`. No backend/cloud/auth/production AI speech work; no Phase 2 Debate/GD before approval; no merge/deploy/delete/branch switch without approval.


## Latest verified continuation — 5 December 2026

- Active branch: `feat/android-frontend-foundation`; current head verified: `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`.
- FE-UX-07, FE-UX-08 and FE-UX-09 are **TESTED** at source/automated-CI level. Full workflow `47543376464` completed SUCCESS, including TypeScript, ESLint, configured regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.
- Artifact `speakbuddy-android-debug`, ID `15943411074`, 58,903,660 bytes; archive SHA-256 `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`; expires 12 December 2026 at 16:53:51 UTC.
- FE-UX-07 preserves the five-question local onboarding contract and diagnostic deferral; FE-UX-08 adds tested Android Back and lesson pause/exit policy; FE-UX-09 protects learner routes using local profile state and resumes only allowlisted same-app destinations.
- Device checks are still [DEFERRED]: first-launch and deep-link cold starts, physical Back/Alert behaviour, TalkBack, 200% font scale, keyboard/safe-area, SQLite restart and visual review. Use `Docs/ANDROID_STUDIO_DEFERRED_WORK.md` and `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`.
- Continue only on this branch. Do not merge, deploy, delete or switch branches without approval. Do not add backend, cloud auth/sync, cloud AI, audio upload or unapproved speech inference. Phase 2 Debate/GD implementation remains gated by BL-31/P2-01 approval.


## Active source task — FE-UX-10 local daily practice reminder (5 December 2026)

- Active branch: `feat/android-frontend-foundation`.
- Implementation commit `4bb3dd943fac7ba1cb53b73a5a240c447ed684dc`; TypeScript correction commit `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`.
- Route `/reminders` is protected and linked from Settings → Learning. It uses Expo SDK 54 `expo-notifications ~0.32.17`, SQLite schema v3, default-off daily reminder, 7:00 PM default, 15-minute adjustments, permission-on-enable, Android channel setup and tap-to-Learn.
- Focused local reminder tests and TypeScript passed in workflow `47547477986`; complete regressions/native packaging/APK artifact remain pending.
- Streak calculation/repair remains NOT STARTED (BL-23). No remote push, backend, cloud sync, account or speech upload is allowed.
- Device permission, delivery, time accuracy, reboot/Doze, process restart, cancellation, tap routing and accessibility checks are deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


---

# Authoritative session state — 6 December 2026

This section supersedes older historical continuation notes above where they conflict. Earlier entries are retained as change history and must not be interpreted as the current queue.

## Repository and Git state

- Repository: `buddyforstudydev-art/SpeakBuddy-`.
- Active development branch: `feat/android-frontend-foundation`.
- Last inspected development head before this documentation closeout: `6147949e17451ab45dbfd5d57a7a510f40f93957` (documentation tracking reminder source work and device acceptance).
- Latest source implementation commit: `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6` (reminder TypeScript/result/settings guards).
- Default branch `main` remains at `bd1a0b4128a0f42385513e1df8966b046b432f80`; no merge, deployment or branch deletion was performed.
- Documentation-only closeout commits on the active branch: task checklist `731a352356a182011c97b8687ab770861f78f5bc`; backlog `109070e50e36f37319e37ce58e03124afa7f7324`; changelog `b7b5522ce1f233ee1c44ffa2e9c7ebeadf854209`; implementation status `87cfbd0a1cd96457c34d398c61fe88b72784afbc`; frontend matrix `d4af1f0ff2066184340254659cbf6cbcf12d7d1c`; Android deferred work `e9ff7c8018c6253157a6f77303190d8fc45c0eb6`; device runbook `ade4b27fe8b5254e7f64ed1e57fb7fe61f4e79ce`. Check live branch head before further writes.

## Current verified feature and CI

- FE-UX-10 — opt-in local daily practice reminder — is TESTED at source and automated-CI level.
- Implementation source commit: `4bb3dd943fac7ba1cb53b73a5a240c447ed684dc`; TypeScript correction source commit: `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`.
- Workflow [47547477986](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47547477986) completed SUCCESS on `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`. All 65 numbered steps passed: Expo config, TypeScript, ESLint, local reminder regressions, every configured root regression/contract suite, Android/web exports, Expo Prebuild, native speech module autolinking, Gradle debug APK build and artifact upload.
- Artifact: `speakbuddy-android-debug`, ID `15945285473`, 59,667,020 bytes; archive SHA-256 `5154aea226523b703c6225ca68ad458a210fcb04e510eb780a3a028a2402c708`; expiry 12 December 2026, 17:43:13 UTC.
- Do not repeat FE-UX-10 implementation or leave it in IMPLEMENTED — NOT VERIFIED. Device behavior remains separate from CI.

## Current work tracking

- Active branch checklist: `Docs/tasks/feat-android-frontend-foundation.md`.
- Overall status: `Docs/IMPLEMENTATION_STATUS.md`.
- Future backlog: `Docs/ROADMAP_BACKLOG.md`.
- Change history: `Docs/CHANGELOG.md`.
- Frontend matrix: `Docs/FRONTEND_COMPLETION_MATRIX.md`.
- Android device gates: `Docs/ANDROID_STUDIO_DEFERRED_WORK.md` and `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`.
- BL-44 / FE-UX-10 is TESTED at source/automated-CI level. BL-23 / FE-UX-11 streak and recovery, BL-24 / FE-UX-12 local export/deletion and BL-25 / FE-UX-13 responsive layout are now implemented in source; their latest verification state is in the current continuation section below.
- The branch checklist contains older append-only history with stale earlier “Active task” headings. Its final FE-UX-10 section and this handoff are the latest authoritative feature state.
- The repository does not identify a subsequent source task after FE-UX-10. Do not select or silently promote a backlog item without product-owner direction.

## Exact next action

Documentation closeout is complete. Before starting another feature, ask the product owner which remaining Android-first frontend workflow to prioritize next. Continue only on `feat/android-frontend-foundation` and create/update a branch checklist with scope, ordered subtasks, acceptance criteria and tests before implementation.

## Device acceptance still deferred

- AND-01–AND-17: physical install/cold launch, routes, visuals, themes, 200% font scale, TalkBack, keyboard/safe areas, Back/deep links, local SQLite restart/corruption, lifecycle, microphone feasibility and privacy inspection.
- AND-18a–AND-18g: notification permission-on-enable, actual delivery/local-time correctness, denial/settings recovery, time replacement/cancellation, restart/reboot/Doze, notification taps across app lifecycle states, and TalkBack/large-font validation.
- Use the latest reminder artifact `15945285473` when testing FE-UX-10; earlier artifacts are for their corresponding earlier source commits only.
- Never mark device gates TESTED without recorded device/API and observed evidence.

## Product and architecture boundaries

- Keep Android-first React Native + Expo SDK 54 + TypeScript + Expo Router.
- SQLite remains the local source of truth; no mandatory account, backend, cloud sync, cloud AI, audio upload or remote push.
- Sample lesson, practice, vocabulary, progress and reminders must not fabricate assessed progress or streaks.
- Native AudioRecord is a development-only capture feasibility spike, not production STT, AI Talk, pronunciation scoring or diagnostic placement.
- Phase 2 Debate/Group Discussion stays gated by BL-31/P2-01 approvals. Model artifact, licensing and diagnostic evidence decisions remain open/blocked as documented.
- Do not merge into `main`, deploy, delete branches or switch branches without approval.


---

# Authoritative continuation update — 6 December 2026

This section supersedes the earlier note to ask the product owner to select the next task. The user delegated product/engineering decisions and asked to continue frontend development autonomously.

## Latest source and task state

- Repository: `buddyforstudydev-art/SpeakBuddy-`.
- Active branch: `feat/android-frontend-foundation`; keep `main` unchanged. Do not merge, deploy, switch or delete branches without explicit approval.
- FE-UX-10 / BL-44 local reminder remains TESTED at CI level on workflow 47547477986; physical Android acceptance AND-18a–AND-18g remains deferred.
- FE-UX-11 / BL-23 is now the active source task. ADR-003 defines qualifying practice, local-timezone handling and a free non-chained weekly recovery. SQLite v4, application/domain service, lesson-attempt transaction integration, Progress card and automated regression tests are in source.
- Latest source checkpoint at this update: `bde70590e9b6803fce5ed16ff83deff242300706`; later corrections are present on the branch.
- Workflow `47622517669` is the CI run for the streak implementation checkpoint. Inspect its final conclusion and any later run before marking FE-UX-11 TESTED or recording an APK artifact. Earlier workflow attempts failed at TypeScript/lint; do not cite them as successful verification.
- Sample lessons remain `preview-v1`; they do not create practice-day events. The streak UI must show no earned practice until approved lesson releases emit qualifying completion events.
- Vocabulary and speaking event sources do not yet count toward streaks; only approved lesson activity is wired.
- AND-19a–AND-19f cover Android date/time-zone, DST, SQLite migration/restart, recovery behavior and accessibility checks.

## Approved implementation boundaries

- One practice date requires at least one completed required activity in an approved versioned lesson.
- Device IANA timezone and local date are captured at event completion; historical dates are not rebased.
- One free, learner-initiated recovery is available per ISO week for yesterday only; yesterday must be preceded by an actual practice day. A rest day is not an activity, cannot itself anchor another recovery and does not alter skill evidence.
- Recovery stays separate from practice activity. No purchase, ads, remote push, server, telemetry or cloud service is involved.
- P-04 scheduled training/rest preferences and P-13 export/deletion remain open; do not silently treat them as implemented.

## Next engineering sequence

1. Verify the latest FE-UX-11 CI run and fix every type, lint, regression, export or APK failure until a complete successful run exists.
2. Close out ADR-003, parent progress specification §17, BL-23, FE-UX-11 checklist, implementation status, completion matrix, changelog and device acceptance list with exact evidence.
3. Continue the remaining MVP frontend backlog only where product rules, content rights, privacy and device/runtime constraints are sufficiently defined. Keep diagnostic placement, real speech/AI, Core-3000 vocabulary, adaptive planning, pack installation and data export/deletion gated; do not replace missing engines with fake functionality.

---

# Authoritative continuation update — 6 December 2026

The user delegated engineering/product decisions and asked to continue the Android-first frontend autonomously. Continue on `feat/android-frontend-foundation`; do not merge, deploy, delete or switch branches without explicit approval.

## Current implementation checkpoint

- Source branch head: `7908cd71677efc01f4bb7dbb4d9b0921b8b56070`.
- FE-UX-11: local practice streak and weekly recovery, ADR-003, SQLite v4 and Progress card. Only accepted required-activity completions in approved versioned lessons count; `preview-v1` and reminders are excluded. Weekly recovery is free, learner-initiated, one per ISO week, only yesterday after real practice and cannot chain.
- FE-UX-12: privacy controls, allowlisted versioned JSON export and local data deletion. Export previews categories/counts then opens native Android Share; no network upload. Delete confirmation cancels the reminder first and clears six learner-owned SQLite tables in one transaction.
- FE-UX-13: responsive tab shell uses bottom navigation below 768dp and a left material rail at/above 768dp; shared screens are bounded to 960dp with 20/32dp gutters; orientation is default to permit landscape and foldable postures.
- Source commits: FE-UX-11/12 base source `c66ccbce9ed05a36d91398b162fba4977cdddf75`; responsive follow-up `7908cd71677efc01f4bb7dbb4d9b0921b8b56070`.
- Workflow `47624158725` is the current combined verification run for this source head. Inspect its final conclusion and failure logs before marking any new task TESTED or recording an artifact.
- FE-UX-10 remains previously TESTED at CI level in workflow `47547477986`, artifact `15945285473`; physical notification acceptance AND-18a–AND-18g remains deferred.
- No physical Android device tests are claimed for FE-UX-11/12/13. AND-19, AND-20 and AND-21 remain deferred.
- Current demo/sample learning flows are not production AI or assessed curriculum. Do not award progress from `preview-v1`; do not imply production speech recognition, tutor inference, pronunciation scoring or diagnostic placement.

## Accepted product decisions

- ADR-003: approved lesson activity and weekly recovery.
- ADR-004: local export allowlist and transactional learner deletion.
- P-04 is only partially decided: weekly recovery v1 exists; configurable active-day and recurring rest-day schedules remain open.
- P-11 is decided for v1; P-13 is decided for the existing local data inventory.
- Vocabulary and speaking do not yet feed practice streaks.
- Pack deletion is separate and is not included in the current delete control.

## Next engineering sequence

1. Verify workflow `47624158725` from the current branch head. Fix type, lint, test, Android/web export or APK issues. Record exact full run and artifact only when successful.
2. Update task checklist, BL-23/24/25, completion matrix, implementation status, changelog, README, security/privacy and handoff with final evidence.
3. Complete responsive tablet/foldable master-detail behavior and add AND-20/21 hardware acceptance. Do not claim hinge-aware or two-pane UI from the current rail-only change.
4. Continue the defined frontend flows while protecting boundaries: no fake model/curriculum/diagnostic content; real AI/STT/TTS/VAD and licensed curriculum remain gated by model/content selection, privacy/legal approval and device evaluation.
5. Keep `main` unchanged until explicit merge approval.

---

# Authoritative continuation update — FE-UX-14 (6 December 2026)

The user asked to continue frontend development and delegated product/engineering choices. The active branch remains `feat/android-frontend-foundation`; do not merge or deploy without approval.

- FE-UX-14 implements editable learner profile preferences at `/profile/edit`, accessible from Profile and Settings → Learning.
- The editor covers saved goal/optional detail, deadline, daily minutes, native language and self-reported speaking comfort.
- The repository validates allowed values and updates the existing learner row atomically. Onboarding completion/timestamp, diagnostic status and creation timestamp remain unchanged.
- Cancel/back discards unsaved local form state; after save, the route returns to the origin.
- ADR-005 defines that save does not rerun diagnostic, infer CEFR or rebuild the current four-week sample plan. Future plan regeneration requires an explicit operation in a separately approved planner.
- New automated suites: `test:profile-editing`, `test:profile-editing-ui`.
- Android workflow `47625577881` checks the preceding source state without FE-UX-14 and is superseded by the FE-UX-14 combined commit. Inspect the newest workflow attached to the resulting branch head for full verification and artifact evidence. Browser smoke workflow `47625577849` passed on source `30b42712d7656c8b3d1df26eae0288963ece71d8`.
- Physical Android acceptance for the editor is tracked under AND-22a–AND-22f. No device verification is claimed.
- FE-UX-11/12/13 automated acceptance remains pending until the full current source branch completes a successful Android workflow.


---

# Authoritative continuation update — FE-UX-15 (6 December 2026)

- Source branch: feat/android-frontend-foundation; do not merge/deploy without approval.
- FE-UX-14: local preference editor includes root stack and route allowlist registration; UI copy assertion is aligned with the visible wording.
- FE-UX-15: Words uses a master/detail list at 1024dp and wider and the existing route-based detail screen below 1024dp; it remains sample content.
- New helper: shouldUseWordsMasterDetail(width) in src/design-system/responsiveLayout.ts; test:responsive-layout covers boundary and screen wiring.
- Physical tablet/foldable and accessibility testing remains deferred under AND-21d/AND-21e.
- Android run 47626640655 validated the previous branch checkpoint through native Prebuild and speech autolink; Gradle APK assembly was active, so no artifact was uploaded/confirmed.
- Browser UI smoke succeeded in 47626484027 for the prior profile-edit route checkpoint. The current combined run must verify FE-UX-15 and the latest code.



---

# Continuation update — browser E2E profile flow (6 December 2026)

- Active branch remains `feat/android-frontend-foundation`; no merge/deploy authorized.
- Playwright smoke expanded beyond Welcome/Privacy to a full local profile journey: onboarding, diagnostic deferral, profile read, edit all five preferences, save, verify display and diagnostic status, then cancel a second edit and verify the unsaved goal did not persist.
- Browser viewports: 390×844 and 1280×900; horizontal overflow and JS page errors are checked; editor/profile screenshots are artifacts.
- New script blob is ready at `scripts/test-ui-smoke.mjs` and should be committed with the documentation updates. The next browser workflow is the evidence source. Do not mark BL-26 TESTED until it succeeds; no pixel-diff baseline exists.
- Android workflow `47627855173` is on the prior source checkpoint and was last observed with 68 checks passed, Gradle APK assembly running and artifact upload pending. New commits will run the latest combined workflow.


---

# Browser SQLite verification boundary — 6 December 2026

- Playwright browser smoke is limited to DB-independent Welcome/Privacy interactions, accessible controls and responsive overflow/screenshots.
- An attempted full onboarding/profile journey navigated to the app root storage-error screen because the current Expo web SQLite runtime could not open learner data. This does not establish failure on native Android, where the source of truth is Expo SQLite on the device.
- Profile editor data correctness remains covered by `test:profile-editing`; route/UI by `test:profile-editing-ui` and learner route registry tests. Persisted Android profile save/cancel, keyboard, restart and TalkBack remain AND-22.
- Do not reinstate a web profile persistence E2E unless the web SQLite runtime is explicitly implemented and verified.


---

# Authoritative continuation update — combined frontend CI closeout (6 December 2026)

- Current source branch head: `6ef917367e80e6e62f4523f945af4458fa145bf1` on `feat/android-frontend-foundation`.
- Android workflow [47629933249](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933249) completed SUCCESS. Expo Doctor/configuration, TypeScript, ESLint, all registered regression suites (including FE-UX-11–15), Android/web exports, Prebuild, local speech native-module autolinking, Gradle APK assembly and artifact upload all passed.
- Android debug APK artifact: `speakbuddy-android-debug`, ID `15979602894`, 59,667,029 bytes, expires 13 December 2026 09:10:39 UTC.
- Browser workflow [47629933155](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933155) completed SUCCESS. DB-independent Welcome/Privacy journeys, accessible control checks, horizontal overflow/runtime checks at 360/390/768/1280px and screenshot upload passed. Artifact `speakbuddy-web-ui-smoke`, ID `15979287647`, 441,017 bytes, expires 13 December 2026 08:51:44 UTC.
- BL-23–BL-26 and BL-45 are TESTED at automated CI scope; FE-UX-11–FE-UX-15 passed their registered test suites. AND-19–AND-22 remain DEFERRED for physical Android/emulator/TalkBack acceptance.
- Current browser smoke deliberately excludes persisted web SQLite onboarding/profile E2E because the web SQLite runtime cannot open the learner DB. Profile data logic remains covered by Android-targeted repository/application regression tests.
- Pixel-diff baselines are not implemented. No claim of production STT/TTS/VAD/LLM, approved content, diagnostic/CEFR assessment, production adaptive planner, Phase 2 Debate/Group Discussion or iOS parity.
- Continue on `feat/android-frontend-foundation`. Do not merge to `main`, deploy, or change branches without explicit user approval.

---

# Automated accessibility audit — 6 December 2026

- Current branch remains feat/android-frontend-foundation; continue from the latest branch head.
- Browser smoke now runs axe-core scans for WCAG 2.0 A/AA, WCAG 2.1 A/AA and WCAG 2.2 AA on Welcome and expanded Privacy states at the recorded phone/tablet/desktop viewports.
- The scan found and drove a real light-theme contrast correction: gold text and tertiary icon/text colour on the nested Privacy card. The theme regression now explicitly covers those two colours on the observed #DFDCD8 composite.
- Browser workflow [47635194308](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47635194308) passed; screenshot artifact 15980893471.
- Android workflow 47635204338 passed TypeScript, ESLint, configured regressions and the design-token contrast test; Gradle APK assembly was still in progress at the last check.
- Do not describe axe coverage as complete app-wide coverage. Only Welcome and Privacy states are scanned. Native TalkBack, 200% font scale, focus order, keyboard behavior and physical Android acceptance remain separate gates.
- Local development dependency note: expo-notifications@~0.32.17 is already declared in both package.json and package-lock.json. If Expo reports that its config plugin cannot be resolved, restore the checkout's dependencies with npm ci; do not remove the plugin from app.json.

## Continuation update — shared accessibility contracts

- Current source work adds FE-UX-16: source-level accessibility contracts for AppText heading/scaling, PrimaryButton role/name/state and 48dp targets, OptionCard radio semantics, ProgressBar values, StatePanel live/busy announcements, Screen keyboard-aware scrolling and explicit labels on all five tabs.
- Playwright now scans expanded Welcome content at 360/768/1280px as well as expanded Privacy at 390/1280px. Browser workflow 47637106329 passed.
- Android workflow 47637173411 passed the shared accessibility contract step (step 53). The native APK build gate is still running; verify its final result before marking FE-UX-16/BL-47 TESTED.
- Accessibility coverage is still bounded: Welcome and Privacy browser states plus shared component source contracts. Do not claim app-wide WCAG conformance. Android TalkBack, focus, 200% text scale, keyboard and physical-device checks remain open.
- Continue on feat/android-frontend-foundation only; do not merge, deploy or switch branches.

---

# Authoritative continuation update — NativeWind, SQLite and first-launch E2E (6 December 2026)

- Continue on `feat/android-frontend-foundation`; no merge, deploy or branch switch is authorized.
- NativeWind's web color-scheme error is fixed by class-based dark mode in `tailwind.config.js`. `test:nativewind-theme-config` is registered in Android foundation CI.
- SQLite v3 reminder schema syntax is fixed. `test:database-migrations` executes the current table/index DDL against Node SQLite and validates the expected schema; the focused CI step passed.
- Root navigation previously unmounted the Expo Router Stack while learner access was loading. The root now keeps the Stack mounted behind an opaque blocking overlay, avoiding route reset to Welcome during Privacy → Onboarding.
- Privacy → Onboarding and Onboarding → Diagnostic use structured path/params objects. Profile refreshes when it regains focus after editing.
- Browser workflow [47658076938](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47658076938) completed SUCCESS. It exercised the complete first-launch journey, five learner tabs, profile edit/save/return and cancel-without-save. Screenshot artifact: `speakbuddy-web-ui-smoke`, ID `15991590588`, expires 13 December 2026 14:00:08 UTC.
- Android workflow 47658089787 has passed configuration/type/lint/regression and Android/web bundle gates, plus native Prebuild and speech-module autolinking. At this update, Gradle debug APK assembly is still in progress; verify run and artifact before marking native CI complete.
- Browser E2E proves local persistence in one web browser session only. Android force-stop/restart, native migrations, TalkBack, hardware Back, keyboard/focus, notifications, share/delete and 200% text size still require Android device acceptance.
- Next: verify Android workflow 47658089787 final conclusion and APK artifact; if successful, record exact artifact ID/size/expiry in task/backlog/status/README/handoff. Then continue the next major learner frontend acceptance slice without adding inactive speech/AI or unapproved curriculum.


---

# Authoritative continuation update — FE-UX-18 Appearance preference (6 December 2026)

- Continue on feat/android-frontend-foundation. No merge/deploy/branch switch without approval.
- FE-UX-18 adds the Settings → Appearance experience from the parent UI/UX specification: System, Dark and Light.
- SQLite schema v5 stores the app-level preference in local_appearance_settings, separate from learner data. Learner-data deletion preserves this row. Missing row means System.
- Root provider uses NativeWind useColorScheme / setColorScheme; useSpeakBuddyTheme reads the same scheme. Tailwind is class-based.
- test:appearance-settings passed in Android workflow 47660609731, including the v5 DDL, repository default/all allowed values/invalid-value rejection and provider/Settings contracts.
- Browser workflow [47660590725](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47660590725) completed SUCCESS: it selected System → Dark → Light → System, verified aria-checked, passed axe/overflow and confirmed System persisted after reload. Screenshot artifact 15992193885 (1,027,184 bytes; expires 13 December 2026 14:25:39 UTC).
- Android workflow 47660609731 has passed TypeScript, ESLint, configured regressions, Android/web bundle exports, Prebuild and speech native-module autolinking. Gradle debug APK assembly/upload is still the final automated gate; record exact artifact metadata after completion.
- ADR-007 records the preference contract. Android OS-theme following, overrides across system setting changes, force-stop/restart persistence and TalkBack remain deferred under AND-23.
- Next: confirm 47660609731 final conclusion/artifact, then proceed with the next coherent learner frontend task. Do not claim production speech AI/curriculum/diagnostic functionality.

---

# Authoritative continuation update — FE-UX-18 verification and FE-UX-19 route audit (6 December 2026)

## Repository and branch

- Repository: `buddyforstudydev-art/SpeakBuddy-`.
- Continue only on `feat/android-frontend-foundation`; the default `main` branch remains untouched. Do not merge, deploy or switch branches without approval.
- The latest application/test change before this handoff update is `b7cee7175e4b4aa0a75784ef13e6e5a86bd094c0` (`test(a11y): audit remaining learner routes in browser`). It changes the browser smoke test; no application source behavior was changed by this commit.
- Current stack remains Expo SDK 54, React Native 0.81.5, TypeScript, Expo Router, NativeWind class-based theming and local SQLite.

## FE-UX-18 — System / Dark / Light preference

- The feature is implemented: SQLite schema v5 stores `system`, `light` or `dark` in the separate app-level `local_appearance_settings` row. Missing row defaults to System. Learner-data deletion preserves this setting.
- ADR-007 is accepted for the current local MVP. Root `AppearancePreferenceProvider` uses NativeWind's public color-scheme API. Settings exposes one labelled radio group with explicit `aria-checked`.
- Browser workflow [47661313286](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661313286) completed SUCCESS on commit `220e9fbd3a868217e651edebf43f048811cf6233`. It verifies all three choices, selected state, rendered dark/light/System background surfaces, System reload persistence, axe and overflow. Screenshot artifact `speakbuddy-web-ui-smoke`, ID `15993355811`, 1,027,184 bytes, expires 13 December 2026 at 14:33:00 UTC.
- Current-head Android workflow [47661891043](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661891043) is required for the full native build/artifact gate. Do not mark FE-UX-18 fully TESTED until it succeeds.
- Native Android System-theme changes, explicit overrides, force-stop/restart persistence, TalkBack and 200% font-scale acceptance remain DEFERRED under AND-23.

## FE-UX-19 — Route-level browser accessibility and responsive acceptance

- Task checklist: `Docs/tasks/feat-android-frontend-foundation.md`, section FE-UX-19. Backlog: BL-50.
- Audit identified that the existing browser journey covers Welcome/Privacy, onboarding/diagnostic deferral, five tabs, Profile save/cancel and Appearance, but does not individually axe-scan every detailed learner route.
- Commit `b7cee7175e4b4aa0a75784ef13e6e5a86bd094c0` adds a route-audit helper to `scripts/test-ui-smoke.mjs`.
- Phone baseline matrix: 23 routes spanning Path, Plan, Lesson detail/player/summary, Free Talk, Role-play, conversation session/summary, Grammar, Listening, Pronunciation, Word detail, Vocabulary review, skill detail, Reminders, Pack Manager and six Settings sections.
- Wide-window matrix: Path, Lesson Player, Grammar, Words, Progress and Learning Settings at 768×1024 and 1280×900.
- Each route asserts a rendered heading, no horizontal overflow, no runtime exception and axe WCAG 2.2 A/AA. Failure output includes route/viewport, visible text, runtime details and a screenshot. Do not weaken rules or hide inaccessible elements if a violation is found.
- Browser workflow [47661891053](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661891053) and Android workflow [47661891043](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661891043) are running/queued on the current application/test head `b7cee7175e4b4aa0a75784ef13e6e5a86bd094c0`. Their final results are not yet verified in this handoff.
- Next exact task: inspect the result of browser run 47661891053. Fix only the reproducible route-level accessibility/layout failures reported by the run, add a focused regression assertion for each correction, and rerun CI. Then verify the full Android workflow and APK artifact.

## Tracking snapshot

- Roadmap backlog: 50 entries — 18 TESTED, 5 IN PROGRESS, 11 DEFERRED, 6 BLOCKED, 9 NOT STARTED, and 1 TESTED — BROWSER E2E SCOPE. Status counts do not turn device-only work into CI-complete work.
- FE-UX-18 / BL-49: IN PROGRESS pending current-head Android CI; AND-23 remains DEFERRED.
- FE-UX-19 / BL-50: IN PROGRESS; browser and Android workflows above are pending.
- No test is marked passed without an executed workflow. No native device acceptance is inferred from web/CI success.

## Product and architecture guardrails

- Preserve deterministic local preview data and truthfully label scripted/unavailable capabilities.
- Do not claim the diagnostic assigns CEFR placement, or that practice produces validated assessment evidence.
- No production STT, VAD, LLM, TTS, pronunciation scoring, cloud backend, mandatory authentication, cloud sync, audio uploading or telemetry has been introduced.
- Continue updating source ↔ tests ↔ docs ↔ task checklist ↔ commits. Do not restart completed onboarding, tab, profile or FE-UX-01–18 work.

---

# Superseding continuation update — browser route acceptance passed (6 December 2026)

This update supersedes earlier notes in this handoff that say FE-UX-19 browser workflow is still running or that the Daily Reminder / Pack Manager findings are unresolved.

## FE-UX-19 — current verified state

- Browser workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) completed SUCCESS with 12/12 steps on source commit `8e5dcb12806f8772744ebc1691c58f190b8236af`.
- It covered 23 secondary learner routes at 390×844 plus six routes at 768×1024 and 1280×900. The configured axe WCAG 2.2 A/AA checks and horizontal-overflow assertions passed.
- It verified the corrections made from earlier scans: light-theme violet (#5F4CC8), light-theme success (#0F6B41), explicit `aria-checked` plus checked state on shared `OptionCard`, and explicit `aria-checked` on the Daily Reminder switch.
- Artifact: `speakbuddy-web-ui-smoke`, ID `15992952661`, 2,327,019 bytes, expires 13 December 2026 at 14:51:44 UTC.
- FE-UX-19 / BL-50: browser route matrix is TESTED. Overall task remains IN PROGRESS until full native CI/APK verification and any remaining native gate are recorded.

## FE-UX-18 — current native gate

- Browser verification remains green on run [47661313286](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661313286), including theme-surface checks and reload persistence.
- Android foundation workflow [47663164954](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663164954) is running on code/test commit `6721be76acaa3602e619a1b83de497656a797a22`. All registered regressions, TypeScript/lint and Android/web exports have passed; Gradle debug APK assembly is in progress and upload is pending.
- Do not mark FE-UX-18 fully TESTED until this current-head Android run and APK artifact upload complete. AND-23 device checks (OS theme lifecycle, restart, TalkBack, 200% font scale) remain DEFERRED.

## Next exact task

1. Check workflow 47663164954 through Gradle APK assembly and artifact upload. Record exact conclusion, artifact name/ID/size and tested commit. If it fails, inspect the job log and fix only the reproduced failure.
2. After native CI success, update FE-UX-18 / BL-49 and FE-UX-19 / BL-50 statuses. Keep AND-23 device tasks deferred unless actual Android device evidence is provided.
3. Add an interactive radio checked-state assertion to the route smoke only if it can be done without weakening the now-passing route matrix; then rerun the browser workflow if changed.

## Current branch scope

Continue on `feat/android-frontend-foundation`; default branch `main` remains untouched. No merge/deploy was requested or performed.

---

# Continuation update — Grammar radio interaction test (6 December 2026)

- The prior FE-UX-19 browser matrix is green: workflow 47663160930 passed 23 learner routes at 390×844 plus six representative routes at 768×1024 and 1280×900, with 12/12 steps and artifact 15992952661.
- New follow-up: `scripts/test-ui-smoke.mjs` now performs an actual Grammar radio interaction after route auditing. It asserts all three start unchecked, clicks the second option, asserts `false/true/false`, and requires exactly one checked radio.
- Current browser validation: [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334), source/test commit `eaa2927443227e57978df932e56d412cf6d5406b`.
- Current Android validation: [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305), same current branch head. The earlier Android run 47663164954 was cancelled by this new push before Gradle APK upload; it did not produce an APK.
- Next exact task: inspect 47664391334 for the Grammar interaction and full browser matrix result; inspect 47664391305 through regression suite, Android bundle, Prebuild, speech-module autolinking, Gradle APK assembly and artifact upload. Update FE-UX-18/BL-49 and FE-UX-19/BL-50 only from current-run evidence.
- Continue only on `feat/android-frontend-foundation`. Do not merge, deploy or claim Android device acceptance. AND-23 remains device-gated.

---

# Superseding update — Grammar radio interaction passed (6 December 2026)

- Browser workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) completed SUCCESS, 12/12 steps, on test/source head `eaa2927443227e57978df932e56d412cf6d5406b`.
- The Grammar interaction assertion passed: three answer radios start with `aria-checked=false`; clicking the second changes the values to `false / true / false`; exactly one option is exposed as checked. The full 23-route phone matrix and six wide-route checks also remained green.
- Artifact: `speakbuddy-web-ui-smoke`, ID `15994166968`, size 2,327,002 bytes, expires 13 December 2026 at 15:04:19 UTC.
- Current Android foundation workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is validating the same source/test head. It has passed 68 steps and is preparing the Android SDK/native toolchain; Prebuild, native autolinking, Gradle APK assembly and artifact upload still need final confirmation. The prior run 47663164954 was cancelled before APK upload.
- Next exact task: verify workflow 47664391305 through APK artifact upload. If it fails, inspect and fix the specific failing gate. Update BL-49 and BL-50 only when the current Android run and artifact are confirmed. Keep AND-23 native device acceptance deferred until actual device evidence exists.

---

# Latest verification update — 6 December 2026

- FE-UX-19 route matrix and Grammar radio interaction: [workflow 47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) SUCCESS, 12/12 steps, on source/test commit `eaa2927443227e57978df932e56d412cf6d5406b`.
- Interaction proof: Grammar's three options start unchecked; choosing the second yields `false / true / false`; exactly one radio is checked. Full route matrix and wide-view checks remain green.
- Artifact: `speakbuddy-web-ui-smoke` ID `15994166968`, 2,327,002 bytes, expires 13 December 2026 15:04:19 UTC.
- Current Android workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) has passed all registered regressions, TypeScript/ESLint, both Expo exports, Prebuild and native speech-module autolinking. Gradle debug APK assembly is in progress (71 of 76 steps successful at last check); no artifact uploaded yet.
- Previous Android run 47663164954 was cancelled when the new run started; do not cite it as a successful APK build.
- Next task remains the current APK build gate. Only after its conclusion and artifact are verified should CI portions of BL-49/BL-50 be marked complete. AND-23 TalkBack, OS-theme, restart and font-scale checks remain device-gated.


---

# Superseding continuation update — frontend Debate/GD preview slice (6 December 2026)

- Continue on feat/android-frontend-foundation only. Do not merge to main, deploy or switch branches without explicit approval.
- The current frontend implementation adds a shared text-only UI prototype for Phase 2 Debate and Group Discussion at /practice/debate and /practice/group-discussion, surfaced under the existing Practice tab.
- The journeys include overview, briefing, three sequential scripted learner turns, pause/resume and a two-part sample summary. Debate has one scripted simulated opponent; Group Discussion has three scripted simulated roles. The topic statements are illustrative and explicitly pending content review.
- Typed answers live only in component state, are capped at 600 characters and are cleared after each successful submission. No microphone, audio, AI, network, transcript storage, learning progress, scoring or CEFR update is connected.
- Browser workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698 completed SUCCESS on UI commit 217ba4a533381ad42a42767a229c63dc433c366f; both flows, axe WCAG 2.2 A/AA, runtime and overflow checks passed. Screenshot artifact speakbuddy-web-ui-smoke, ID 15995532854, 2,756,555 bytes, expires 13 December 2026 15:45:15 UTC.
- Latest Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021 is running on exact branch code/test head 52a1351d516fd9136776598681da24a7f68c4824. TypeScript, ESLint, all registered regressions including test:phase-two-preview, learner route access and route registry passed. Android/web JS exports passed; SDK/Gradle APK packaging and artifact upload remained pending at this update. Poll the run before claiming Android packaging success.
- Phase 2 production gates remain open in Docs/PHASE_2_DECISION_REGISTER.md (MVP stability/sign-off, topic review/licensing, age/privacy/consent, evaluation rubric, speech runtime/model licenses, Tier L/Tier M performance and accessibility/device acceptance). Do not describe these preview routes as production Debate/GD.
- After Android workflow completion, record actual APK artifact metadata in task/backlog/status/handoff. Then update BL-47–BL-50 CI statuses from the exact verified workflow evidence. Keep all physical-device acceptance entries deferred unless actual device results are obtained.

---

# Superseding handoff — verified frontend closeout (6 December 2026)

## Current branch
- Repository: buddyforstudydev-art/SpeakBuddy-
- Work only on feat/android-frontend-foundation. Do not merge, deploy or switch branches without explicit user approval.
- Latest verified application/test commit: 52a1351d516fd9136776598681da24a7f68c4824. Later commits only update documentation; app/test sources are unchanged.

## Verified CI results
- Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021 completed SUCCESS (78 steps): Expo Doctor, TypeScript, ESLint, registered regressions, Android/web exports, Prebuild, local native module autolinking, Gradle debug APK assembly and artifact upload.
- APK artifact: speakbuddy-android-debug, ID 15996204278, 59,667,029 bytes, SHA-256 70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd, expires 13 December 2026 16:04:09 UTC.
- Browser workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698 completed SUCCESS for Debate/GD text-only UI previews, axe WCAG 2.2 A/AA, runtime and overflow checks. Artifact speakbuddy-web-ui-smoke ID 15995532854, 2,756,555 bytes, expires 13 December 2026 15:45:15 UTC.
- Frontend backlog BL-47–BL-51 and task slices FE-UX-16–FE-UX-20 are TESTED at automated browser/source/CI scope.

## Product boundary
- Debate and Group Discussion are text-only prototypes, not live AI. They use scripted turns and temporary typed responses. No mic, VAD, STT, LLM, TTS, captions, scores, progress writes or CEFR placement are connected.
- Core frontend screens cover five learner tabs, onboarding, profile/preferences, local settings and appearance, lesson preview/resume, grammar, vocabulary, progress, streak/recovery, privacy export/deletion, reminders, Pack Manager availability, responsive navigation and the Debate/GD prototypes.
- Production diagnostic/placement, adaptive plan, approved Core-3000 and lesson/audio content, live AI conversation, pronunciation processing, production Debate/GD and iOS remain unimplemented or gated.

## Deferred acceptance
- Physical Android checks AND-01–AND-23 remain deferred until emulator/device evidence is recorded. This includes APK install/cold launch, TalkBack, 200% font scale, theme lifecycle, SQLite force-stop/restart, notification delivery, share/delete, Back/keyboard, tablet/foldable, microphone capture and privacy network inspection.
- Phase 2 approval register Docs/PHASE_2_DECISION_REGISTER.md remains open for topic policy/licensing, age/privacy/consent, assessment rubrics, model/runtime artefacts and Tier L/Tier M performance.

## Next-work selection
- Do not invent a product feature to fill the queue. BL-28 requires an approved content schema/editorial policy; BL-31 requires product/curriculum/legal/device/runtime sign-off; BL-05–BL-08 require approved licensed model artifacts and benchmarks; physical tasks require Android hardware.
- A bounded source-side frontend QA improvement may continue without product changes: expand responsive browser acceptance from the selected wide routes to all registered learner routes, at compact phone, tablet and desktop widths. Keep it test-only unless an actual defect is reproduced. Track it as FE-UX-21 / BL-52 and do not weaken axe rules.
---

# Responsive route matrix update — 6 December 2026

- FE-UX-21 / BL-52 is TESTED at browser scope. Browser workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221408 completed SUCCESS (12/12 steps) on commit bd2dfd4386aa246606cd4dfca7bac2013edd9284.
- All 25 learner routes passed at 360×800, 390×844, 768×1024 and 1280×900: 100 route/viewport combinations. axe WCAG 2.2 A/AA, runtime and horizontal-overflow checks all passed. No axe rules were weakened.
- Artifact speakbuddy-web-ui-smoke ID 15997474099, 2,756,600 bytes, SHA-256 6c523028329f6d022de0e8303c08cafc0cbea2c6da2c8618a9facd0e89ea4b86, expires 13 December 2026 16:31:36 UTC.
- Android workflow 47673221449 first attempt failed only during Gradle resolution of com.google.code.gson:gson:2.9.1 because Maven Central and the Gradle plugin mirror returned HTTP 429. The preceding 72 steps passed. Failed Gradle job retry attempt 2 was started as job 146158030623; check its conclusion/artifact before stating the latest source commit has a successful APK build.
- No application code was changed for the HTTP 429. Do not add dependency mirrors or pin unrelated dependency versions unless a repeatable source/configuration issue is demonstrated.
- Physical device gates AND-01–AND-23 remain separate.
---

# Latest continuation state — 6 December 2026

- FE-UX-21 / BL-52 is TESTED. Browser workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221408 passed all 25 learner routes at 360×800, 390×844, 768×1024 and 1280×900 (100 route/viewport combinations). Axe WCAG 2.2 A/AA, runtime and overflow checks were green; artifact 15997474099.
- The FE-UX-21 change is test-only in scripts/test-ui-smoke.mjs; it does not change the learner application bundle. Android app source remains identical to the app/test commit 52a1351d, for which APK artifact 15996204278 was already built successfully.
- Android workflow 47673221449 was retried after attempt 1 hit a transient Maven Central 429 while resolving Gson 2.9.1. Attempt 2 passed 72 steps and is at Gradle debug APK assembly with no failure recorded at the latest check. Check for the actual conclusion/artifact before making a new APK claim.
- Current app source feature scope and browser QA backlog are closed through FE-UX-21; physical Android AND-01–AND-23 remain deferred. No new learner-facing product feature should be invented while curriculum, content rights, assessment, legal/privacy and model/runtime approval gates remain open.

---

# Backend engineering handoff — 6 December 2026

## Current branch and architecture

- Repository: buddyforstudydev-art/SpeakBuddy-
- Active branch: feat/android-frontend-foundation
- Current backend foundation commit: 736a029c06fdc7d48fef2ec19dabded96b1202da
- Do not merge, deploy, switch branch or add a conventional remote learner backend without explicit authorization.
- The approved MVP backend is primarily on-device: application/domain services, SQLite repositories, validated static content/model packs and native runtime adapters. There is no approved learner REST/GraphQL API, cloud learner DB, cloud AI, audio upload or sync protocol.

## BE-01 — SQLite schema hardening

- src/data/database.ts now declares CURRENT_SCHEMA_VERSION = 5 and rejects invalid/negative or newer-than-supported PRAGMA user_version values after closing the opened handle.
- scripts/test-database-migrations.mjs now validates contiguous versioned migrations, transactional migration blocks, fresh install, upgrade paths from v0 through v5, preservation of all existing row categories, final tables/indexes, foreign-key behavior, singleton constraints, migration idempotence, rollback and a newer-schema rejection path.
- CI: Android workflow 47676326590; at the last check it had passed setup, Expo configuration, TypeScript, ESLint and the earlier regression suites. It had not yet reached the SQLite migration test step. Poll to completion and inspect the exact result before marking BE-01 TESTED.
- Web workflow 47676326584 was also triggered by the commit and was still installing its browser runner; no application UI source changed in this commit.

## Backend continuation

Read Docs/BACKEND_IMPLEMENTATION_PLAN.md before selecting another backend slice. BE-02 content schema and BE-03 import/pack pipeline are blocked on approval of the proposed content schema/editorial states and provenance/rights requirements. BE-05 diagnostic/placement is blocked on an approved assessment rubric, teacher calibration and validated speech evidence. BE-06 plan/adaptation requires approved curriculum and assessment inputs. BE-07 requires an approved Core-3000 corpus. BE-08 requires pinned licensed native model artifacts and Tier L/Tier M measurements. BE-09 requires a final manifest contract and real pack artifacts.

Do not create invented production content, scores, CEFR levels, schemas, licensing claims or model outputs to make the backend appear further along than it is. Replace demo-backed sources only when the real validated local source is ready.


---

# Cross-chat progress checkpoint — 6 December 2026 (authoritative latest update)

## Canonical task counter

Read `Docs/tasks/50-task-backend-completion-tracker.md` first for the 6-page/50-task sequence and exact statuses. It is the canonical counter across chats.

- Overall completion: **1/50 (2%)**.
- Page 1 — Local data foundation: **1/8**.
- Pages 2–6: **0 completed** in each page.
- Last completed: Task 01 / BE-01 — SQLite schema-version and migration hardening.
- Next source-side task: Task 03 — audit local repositories against approved data contracts.
- Task 02 — physical Android migration/restart acceptance — is DEFERRED until emulator/physical-device execution is available; do not substitute CI for device evidence.

## BE-01 final verification

Commit `736a029c06fdc7d48fef2ec19dabded96b1202da` is tested. Android workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) passed all 74 steps, including migration tests, TypeScript, ESLint, regression suite, Android/web exports, Prebuild, native autolinking, Gradle APK assembly and artifact upload. The test covers schema v0–v5 upgrades, row preservation, constraints, idempotence, rollback and newer-schema rejection.

This supersedes the earlier BE-01 note in this file that said the migration step/workflow was still pending. Physical-device SQLite migration/restart, TalkBack, large fonts and native hardware acceptance remain open.

## Working protocol for future chats

After each task, update the canonical tracker, implementation status, changelog and this handoff; report overall X/50 and all six page counts. Only TESTED tasks count as completed. Resume the first incomplete task whose prerequisites are satisfied; never restart finished work, invent approvals or change branches/merge/deploy without authorization.


---

# Cross-chat progress checkpoint — Task 03 complete — 6 December 2026

- Canonical tracker: `Docs/tasks/50-task-backend-completion-tracker.md`.
- Overall: **2/50 (4%)**. Page 1: **2/8**; Pages 2–6: **0 completed** each.
- Completed tasks: Task 01 (BE-01 SQLite schema hardening) and Task 03 (local repository/data-contract audit).
- Task 02 (physical Android SQLite migration/restart acceptance) remains DEFERRED and does not count as complete.
- Audit report: `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md`. Six repositories reviewed: `learnerProfileRepository.ts`, `lessonAttemptRepository.ts`, `streakRepository.ts`, `localReminderRepository.ts`, `appearanceSettingsRepository.ts`, `localLearnerDataRepository.ts`.
- Open findings: R-01/R-02 → Task 04; R-05 → Task 05; R-06 → Task 06; R-03/R-04 → Task 07. Do not claim these findings are fixed.
- Contract status: `API_AND_DATA_CONTRACTS.md` and `ENGINEERING_MODULES.md` remain PROPOSED. Audit compares implementation with documented local-first constraints; no formal product/curriculum/legal approval is implied.
- Next executable task: **Task 04 — safe handling for corrupt, unreadable and unsupported local databases**, beginning with strict runtime validation across all learner-profile write paths and typed safe errors for malformed appearance preferences.
- Preserve branch `feat/android-frontend-foundation`; do not merge/deploy or introduce remote learner APIs/cloud sync/audio upload.


---

# Cross-chat checkpoint — Task 04 verification pending — 6 December 2026

- Canonical counter: `Docs/tasks/50-task-backend-completion-tracker.md`. Current verified total remains **2/50 (4%)**; Page 1 **2/8**, Pages 2–6 **0 completed**.
- Task 04 source implementation is committed at `99fca3b521a8620b8d2f9da194d63ab2370c71ff`: strict onboarding/profile input guards across all three write paths; persisted language allowlist validation; typed appearance validation and corruption errors; non-destructive corrupt-row handling.
- Regression changes cover partial/complete/invalid onboarding drafts, reject-before-open behavior, persisted-language validation, appearance invalid input and malformed persisted appearance rows.
- Workflow [47686545781](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47686545781) passed TypeScript, ESLint, relevant existing regression suites, SQLite migration tests, Android/web JS exports, Expo Prebuild and native-module autolinking. At the checkpoint, Gradle debug APK assembly was still in progress.
- **Resume by checking workflow 47686545781.** If APK assembly and artifact upload pass, reconcile Task 04 to TESTED in the canonical tracker, implementation status, changelog, backend plan and this handoff; increment to 3/50. If it fails, inspect the exact Gradle failure and fix before closing.
- Physical Android process-restart and device acceptance remain separate deferred gates. Do not count Task 02 from CI.


---

# Superseding checkpoint — Task 04 APK verification refreshed — 7 December 2026

- The earlier source implementation and targeted regression evidence remain valid. Latest application/data source commit: `99fca3b521a8620b8d2f9da194d63ab2370c71ff`.
- Workflow `47686545781` passed all relevant source tests, typecheck/lint, SQLite migrations, Android/web exports, Expo Prebuild and speech-module autolinking, but its Gradle debug APK assembly remained in progress and no artifact was produced.
- CI diagnostic commit `ce5d776214003fb80865bd8c36403a67bd046a01` adds `--console=plain --stacktrace` to Gradle assembly so the next run exposes useful diagnostics. Replacement workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) is running.
- **Resume by polling workflow 47687129273.** If Gradle and APK artifact upload pass, reconcile Task 04 to TESTED and increment to 3/50. If it fails, inspect Gradle output and fix the concrete issue. Do not start Task 05 before Task 04 is reconciled.
- Tracker remains 2/50; Task 04 IN PROGRESS. Task 02 remains DEFERRED pending physical Android SQLite restart acceptance.


---

# Superseding handoff — Task 04 TESTED; Task 05 active — 7 December 2026

## Canonical counter
- Read `Docs/tasks/50-task-backend-completion-tracker.md` first.
- Overall: **3/50 (6%)**.
- Page 1 — Local data foundation: **3/8**.
- Pages 2–6: **0 completed** each.
- Completed: Task 01 (SQLite schema/migration hardening), Task 03 (local repository audit), Task 04 (strict profile and appearance data-boundary validation).
- Task 02 remains DEFERRED for physical Android SQLite migration/restart acceptance.

## Task 04 evidence
- Application/data source commit: `99fca3b521a8620b8d2f9da194d63ab2370c71ff`.
- Focused Local data boundary acceptance workflow [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842) completed SUCCESS. All steps passed: dependency installation, Expo Doctor, TypeScript, ESLint, onboarding, learner-profile transaction/editing/UI, persisted-profile validation, SQLite migrations, appearance persistence/corruption and local learner export/deletion regression.
- R-01 and R-02 are resolved and evidenced in `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md`.
- Broad Android packaging workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) remains stuck at Gradle debug APK assembly; this is not the focused Task 04 data-boundary acceptance gate. No APK artifact is claimed from it.

## Task 05 — next active work
- Task 05: verify transactional atomicity/rollback for learner-owned writes and close R-05 (OS notification/database reconciliation).
- Primary files: `src/application/localLearnerData.ts`, `src/application/localReminders.ts`, `src/data/localLearnerDataRepository.ts`, `src/data/localReminderRepository.ts`.
- Existing `disableDailyReminder` cancels the OS schedule and then saves the disabled settings. If cancellation succeeds but the SQLite save fails, storage can retain an enabled row pointing to a cancelled schedule. If reminder disable succeeds but learner-data deletion later fails, learner data remains while the reminder has changed to off; decide and test a consistent recovery contract.
- Inject failures at scheduler cancellation, reminder-settings persistence and transactional learner-row deletion. Preserve original errors; restore/reconcile the previously enabled reminder where possible; if recovery itself fails, surface explicit typed recovery state rather than implying cross-system atomicity.
- Test that each SQLite multi-row transaction rolls back entirely when an intermediate write fails; include existing profile, lesson-attempt, streak, reminder and delete workflows.
- Do not modify the approved local-first architecture or introduce a cloud learner backend.
- Work only on `feat/android-frontend-foundation`; no merge/deploy/branch change without explicit approval.



---

# Superseding handoff — Task 05 TESTED; Task 06 active — 7 December 2026

## Canonical six-page counter
- `Docs/tasks/50-task-backend-completion-tracker.md` is authoritative.
- Overall: **4/50 (8%)**.
- Page 1: **4/8**; Pages 2–6: **0 completed** each.
- Completed tasks: 01 SQLite schema/migration hardening; 03 local repository audit; 04 safe profile/appearance validation; 05 transaction rollback/reminder reconciliation.
- Task 02 remains DEFERRED pending physical Android SQLite restart acceptance.
- Active task: **Task 06 — database initialization, concurrent callers and close/reopen lifecycle**.

## Task 05 evidence
- Source commits include `a0b9911bb519fd24df505bb4bd16dbe2cfa58b7f` (reminder disable reconciliation), `05cc139a4911ba196ed3facc02f7bcb2a9a34a11` (restore reminder after failed learner-data deletion), and the real SQLite rest-day rollback test `bb2edd0356755155bc9de1865e04c19ea894a866`.
- Focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698) completed SUCCESS, 22/22 job steps. It passed TypeScript/ESLint, profile/onboarding, migration, appearance, local-data deletion, local reminder reconciliation, streak and lesson-attempt regression suites.
- Real SQLite failure injection verifies that learner-data deletion rolls back all six learner tables on an intermediate delete failure and that a rest-day insert followed by a failure is rolled back before commit.
- R-05 resolved. Reminder schedule reconciliation is compensating recovery, not cross-system atomicity; unresolved restoration emits a typed error.

## Task 06 — next work
- Audit `src/data/database.ts` and `scripts/test-database-migrations.mjs`.
- Verify concurrent `getDatabase()` callers share exactly one open/init promise and receive the same connection.
- Inject failures during open, PRAGMA setup and migrations. Every acquired handle must be closed on failed initialization; a close error must never mask the original initialization error.
- Verify the cached promise is cleared after failure so a later caller can retry successfully, and explicit close/reopen does not reuse a stale handle/promise.
- Add deterministic fake-database lifecycle tests and run focused TypeScript/ESLint/migration tests.
- Keep working on `feat/android-frontend-foundation`; no merge/deploy/branch change or remote learner backend.



---

# Superseding handoff — Task 06 TESTED; Task 07 active — 7 December 2026

## Canonical counter
- `Docs/tasks/50-task-backend-completion-tracker.md` is authoritative.
- Overall: **5/50 (10%)**.
- Page 1: **5/8**; Pages 2–6: **0 completed** each.
- Completed tasks: 01, 03, 04, 05, 06. Task 02 remains DEFERRED for physical Android SQLite migration/restart acceptance.
- Active: **Task 07 — application/domain/data boundaries and storage error mapping**.

## Task 06 evidence
- Source implementation commit: `5ad239d0049cd341380856a0cbd56b5638989d08`.
- Lifecycle test suite: `scripts/test-database-lifecycle.mjs`; script `npm run test:database-lifecycle`.
- Focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500) completed SUCCESS, 23/23 steps. TypeScript, ESLint, SQLite migration and lifecycle tests plus the complete local-data regression suite passed.
- Initialization failures now close every acquired handle; cleanup failures preserve the original initialization error; cached promise reset is identity-safe; concurrent callers share a promise; explicit close/reopen exists for learner and isolated QA DBs.
- R-06 resolved.

## Task 07 — next work
- Audit presentation → application → domain/data dependencies and typed storage error presentation.
- R-03: inspect unbounded `listAllAttempts`, `listResumableAttempts`, streak history reads and export aggregation. Define pagination or bounded/streamed export that never silently truncates learner data.
- R-04: replace permissive `Date.parse` for streak `claimedAt` values with the domain's strict ISO-8601-with-timezone contract, with fixtures for ambiguous and malformed timestamps.
- Preserve safe `ApplicationError` contracts, redaction and retry policy. Do not leak SQL or private learner values into UI messages.
- Work only on `feat/android-frontend-foundation`; no merge/deploy/branch change or cloud learner backend.


---

# Superseding handoff — Task 07 TESTED; Task 08 active — 7 December 2026

## Canonical six-page counter
- Read Docs/tasks/50-task-backend-completion-tracker.md first; it is the cross-chat source of truth.
- Overall: 6/50 (12%).
- Page 1 — Local data foundation: 6/8.
- Pages 2–6: 0 completed each.
- Completed: Tasks 01, 03, 04, 05, 06 and 07. Task 02 remains DEFERRED pending physical Android SQLite migration/restart acceptance.
- Active task: Task 08 — SQLite schema/data dictionary and migration policy.

## Task 07 evidence
- Latest source/test checkpoint: a5687eccd26358f9e98f707bf717428a62d02a9e.
- Focused workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) completed SUCCESS, 26/26 steps.
- R-03: resumable/materialized lesson attempt reads have explicit limits and typed overflow errors; full history uses an Expo SQLite getEachAsync() cursor; local learner export is complete-or-error with a 2,000,000-character cap and never returns a silently truncated/partial export; streak record reads have explicit limits and typed overflow handling.
- R-04: strict ISO-8601-with-timezone date/time validation is shared by incoming and persisted streak rest-day timestamps. Invalid caller input and corrupt stored rows map to distinct typed safe errors.
- Profile presentation mapping moved into src/application/profilePresentation.ts. Boundary tests prevent data repository imports in learner presentation screens and keep domain modules independent of app/data/framework layers. Progress/privacy UIs map storage limit errors to safe copy.
- Workflow passed Expo Doctor, TypeScript, ESLint, onboarding/profile/migration/database lifecycle, appearance, learner export/deletion, reminder reconciliation, strict streak timestamp/history, lesson attempt streaming, presentation/domain boundaries, profile mapper and async-resource error policy tests.
- R-03 and R-04 are resolved.

## Task 08 — next work
- Audit actual SQL migrations in src/data/database.ts (schema version 5) and the repository SQL statements.
- Publish an implementation-derived data dictionary: table names/columns/types/nullability/defaults/primary keys/foreign keys/check constraints/unique constraints/indexes.
- Map each table to owning repository/service and lifecycle (create/update/read/export/delete). Explain why app appearance preference is preserved across learner-data deletion.
- Document migration ordering, transactional guarantees, supported upgrade path, rollback behavior, unsupported future schema handling and initialization failure cleanup.
- Distinguish observed implementation facts from proposed retention/compatibility policy. Do not imply unapproved product/legal retention decisions.
- Keep working on feat/android-frontend-foundation; no merge/deploy/branch change or cloud learner backend.


---

# Superseding handoff — Task 08 TESTED; Task 09 active — 7 December 2026

## Canonical six-page counter
- Read `Docs/tasks/50-task-backend-completion-tracker.md` first.
- Overall: **7/50 (14%)**.
- Page 1 — Local data foundation: **7/8**.
- Pages 2–6: **0 completed** each.
- Completed: Tasks 01, 03, 04, 05, 06, 07 and 08. Task 02 remains DEFERRED pending physical Android SQLite migration/restart acceptance.
- Active task: **Task 09 — reconcile content requirements across curriculum, learning-system and content-library specifications**.

## Task 08 evidence
- New reference: `Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md`.
- Test: `scripts/test-schema-data-dictionary.mjs`, command `npm run test:schema-data-dictionary`.
- Focused workflow [47691539897](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47691539897) completed SUCCESS, **27/27 steps**.
- The dictionary covers all seven schema v5 tables, every DDL column definition, both named indexes, constraints, row ownership, create/read/update/export/delete lifecycle, appearance preference separation, migration sequence v1–v5, WAL/FK pragmas, transactional migration/rollback and unsupported future-version handling.
- The source-parity test reads `src/data/database.ts` and checks the schema documentation against actual table/column/index/migration statements. TypeScript, ESLint and all local-data suites also passed.
- Facts are distinguished from unresolved retention, backup, encryption, multi-account, cloud and future-compatibility policy decisions; proposed API/data documents remain proposed.

## Task 09 — next work
- Reconcile source requirements in the Product & Engineering Documentation Pack, curriculum specification, Learning System specification, Diagnostic specification and Educational Content Library specification.
- Create a traceability matrix recording: source document/section, verbatim or faithfully paraphrased requirement, requirement category, affected content/model fields, current implementation/validator, implementation gap/conflict, and status (approved/proposed/open).
- Call out conflicts between specifications rather than resolving them silently. Distinguish approved product intent from proposed field names and editorial assumptions.
- Do not create or approve a canonical content schema in Task 09. Task 10 remains blocked until product owner and curriculum/editorial review approve it.
- Keep working on `feat/android-frontend-foundation`; no merge/deploy/branch change or cloud learner backend.


---

# Superseding checkpoint — Task 09 reconciliation drafted; CI pending — 7 December 2026

## Canonical tracker
- `Docs/tasks/50-task-backend-completion-tracker.md` remains authoritative.
- Verified completion is still **7/50 (14%)**, Page 1 **7/8**; Pages 2–6 **0 completed**.
- Task08 is TESTED. Task09 is IN PROGRESS. Do not increment the counter yet.
- Task02 physical Android SQLite restart acceptance remains DEFERRED.

## Task09 artifact and scope
- Matrix: `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md`.
- Test: `scripts/test-content-requirements-reconciliation.mjs`, `npm run test:content-requirements-reconciliation`.
- Source set: Product & Engineering Documentation Pack; Learning System; Learning Methodology/Curriculum; Diagnostic Assessment/Learner Placement; Educational Content Library; AI Learning/Intelligence; Personalization/Progress Tracking; Phase 2 Decision Register.
- Matrix records source authority/status and 29 requirement rows, implementation/validator evidence, demo/production distinctions, conflicts and approval gates.
- Key reconciliations: full Pre-A1–C2 long-term curriculum vs A1–B2 MVP diagnostic range; 3,000-word parent requirement vs proposed level distribution; lesson completion vs OPEN mastery thresholds; multidimensional competencies vs OPEN aggregate CEFR formula; proposed Content Library MUST/SHOULD fields vs not-yet-approved schema; on-device architecture vs unapproved model artifacts; source attribution vs actual commercial/redistribution rights; scripted Debate/GD preview vs Phase 2 approval.
- No canonical content schema, curriculum numeric target, rubric threshold, AI model, licensing or release policy is approved by this matrix. Task10 remains BLOCKED on product-owner and curriculum/editorial approval.

## CI checkpoint
- Workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) is running on the latest Task09 test revision after correcting the requirement-row parser.
- Latest changes fix the matrix table parser to match literal pipe delimiters and count IDs only inside Section 3. Poll this workflow and inspect the named traceability test. If it passes all source inventory, ID uniqueness/family, implementation evidence and approval-gate checks plus the rest of the workflow, reconcile Task09 to TESTED, increment to **8/50**, and update the tracker, status, changelog, backend plan, index and this handoff. If it fails, fix the exact assertion and rerun.
- Continue only on `feat/android-frontend-foundation`; do not implement Task10 schema without approval.


---

# Superseding handoff — Task 09 TESTED; Task 10 BLOCKED for approval — 7 December 2026

## Canonical six-page tracker
- Source of truth: `Docs/tasks/50-task-backend-completion-tracker.md`.
- Overall: **8/50 (16%)**.
- Page 1 — Local data foundation: **7/8**.
- Page 2 — Content model and import pipeline: **1/8**.
- Pages 3–6: **0 completed** each.
- Completed: Tasks 01, 03, 04, 05, 06, 07, 08 and 09. Task02 physical Android SQLite migration/restart acceptance remains DEFERRED.
- Current task: **Task10 — approve canonical content schema/editorial lifecycle; BLOCKED awaiting explicit product-owner and curriculum/editorial sign-off.**

## Task09 evidence
- Matrix: `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` (SB-TRACE-001 v0.1).
- Test: `scripts/test-content-requirements-reconciliation.mjs`, npm command `test:content-requirements-reconciliation`.
- Focused workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) SUCCESS, **28/28 steps**; source inventory, unique ID/family, authority/gap and Task10-gate tests passed.
- Broad Android foundation workflow [47692959375](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959375) SUCCESS, **78/78 steps**, including Gradle debug APK assembly and upload. Artifact name: `speakbuddy-android-debug` (GitHub Actions artifact; expires 13 Dec 2026, not a physical-device result).
- 29 requirement rows, eight source authority entries, 10 reconciled conflicts. No proposal became approved product policy.

## Task10 approval package
- Read `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` (SB-DEC-CONTENT-001 v0.1).
- It presents 10 proposed decisions with accept/revise/reject outcomes and reviewer sign-off: JSON interchange, hierarchy, MVP entity scope, IDs/revisions, CEFR/competencies, editorial lifecycle, provenance/rights, assessment metadata, localization/variants and pack compatibility.
- Required reviewers: product owner and curriculum/editorial lead. Hindi reviewer applies if localized fields are in scope. Legal/licensing clearance remains item/asset-specific.
- No canonical schema implementation until the required approval is recorded. If decisions are revised, update the brief and source specs/decision register before coding.
- Once Task10 is explicitly approved, proceed with Task11 identity/versioning/mapping and Task12 provenance/rights before Task13–16 implementation work.

## Branch and safety constraints
- Continue only on `feat/android-frontend-foundation`.
- No merge, deployment or branch switch without explicit approval.
- No learner cloud backend, audio/transcript upload, unapproved AI model, unlicensed content or fabricated CEFR/mastery thresholds.

---

# Superseding handoff — Task 46 TESTED; Task 10 remains approval-gated — 7 December 2026

## Canonical tracker state
- Source of truth: `Docs/tasks/50-task-backend-completion-tracker.md`.
- Overall: **9/50 (18%)**.
- Page 1 — Local data foundation: **7/8**.
- Page 2 — Content model and import pipeline: **1/8**.
- Page 3 — Learning domain services: **0/9**.
- Page 4 — Speech, assessment and AI runtime: **0/9**.
- Page 5 — Pack delivery and application integration: **0/8**.
- Page 6 — Verification and release acceptance: **1/8**.
- Completed tasks: 01, 03–09 and 46. Task 02 remains DEFERRED pending physical Android migration/persistence/process-restart acceptance.
- Task 10 remains BLOCKED pending explicit product-owner and curriculum/editorial sign-off. Do not create the canonical content schema without that approval.

## Task 46 — regression acceptance completed
- Added `scripts/test-backend-regression.mjs`, registered as `npm run test:backend-regression`.
- Added `.github/workflows/backend-regression-acceptance.yml`, running Expo Doctor, TypeScript, ESLint and the consolidated regression matrix on Node 22.13.0.
- The runner registers **38 existing suites** across domain rules, structural content validators, repository/persistence, SQLite migration/lifecycle and application integration. It checks for missing and duplicate suite registrations and runs each suite independently so a failing suite does not hide later results.
- Workflow [47760988014](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47760988014) completed SUCCESS. The job passed all eight workflow steps; the aggregate regression runner exited successfully with all 38 suites passing.
- Key verified behaviors include duplicate lesson-event idempotency, conflicting event-ID rejection, repository transaction rollback, SQLite migration idempotence/rollback, profile write rollback, reminder reconciliation after persistence failure, streak-claim rollback, multi-table learner-data deletion rollback, cursor/export failure handling, corrupted persisted-row rejection and typed application error/retry behavior.
- Content-validator suites test existing structural validators and fail-closed behavior only. They do **not** approve the content schema, editorial lifecycle, curriculum, production corpus, redistribution rights or model artifacts.
- CI evidence does not substitute for physical Android acceptance.

## Next independent task to audit
**Task 42 — integrate production local services into learner routes without direct SQL/native access.**
- First audit all learner-facing route imports and application use-case coverage.
- Identify routes that still reach into data repositories, SQLite/native modules, or demo-only repositories where an approved local service already exists.
- Integrate only already implemented local services through typed application use cases; retain truthful demo/unavailable states for content, speech, assessment and AI that remain gated.
- Verify loading, empty, offline and typed-error states, route boundary tests, TypeScript, ESLint and relevant regression suites.
- Do not treat Task 42 as permission to replace demo content with unapproved production curriculum or speech services.

## Outstanding gates
- Task 10–20 remain blocked where canonical content, curriculum, rights, assessment or production corpus decisions are prerequisites.
- Task 22–24 remain gated by approved assessment/curriculum/adaptation policies.
- Tasks 26–35 remain gated by curated content, speech evidence and approved runtime artifacts.
- Pack delivery tasks remain gated by approved manifest/asset contracts and real artifact metadata.
- Tasks 02, 29, 43, 44 and 48 remain device-acceptance gates; successful CI/APK packaging is not equivalent to device testing.
- No branch switch, merge or deployment without explicit approval.

---

# Superseding handoff — Task 42 TESTED; Task 10 approval gate — 7 December 2026

## Canonical tracker state
- Source of truth: `Docs/tasks/50-task-backend-completion-tracker.md`.
- Overall: **10/50 (20%)**.
- Page 1 — Local data foundation: **7/8**.
- Page 2 — Content model and import pipeline: **1/8**.
- Page 3 — Learning domain services: **0/9**.
- Page 4 — Speech, assessment and AI runtime: **0/9**.
- Page 5 — Pack delivery and application integration: **1/8**.
- Page 6 — Verification, privacy and release acceptance: **1/8**.
- Completed tasks: 01, 03–09, 42 and 46. Task 10 remains BLOCKED; Task 02 remains DEFERRED pending physical Android migration/persistence/process-restart acceptance.
- Current gate: **Task 10 — canonical content schema and editorial lifecycle approval**, pending explicit product-owner and curriculum/editorial sign-off.

## Task 42 — learner-route integration completed
- Audit: `Docs/LEARNER_ROUTE_APPLICATION_AUDIT.md`.
- Moved root notification-response handling from direct `expo-notifications` route use to `src/application/localNotificationNavigation.ts`. The application use case allows only the Learn destination, de-duplicates live/cold-start duplicate delivery, clears consumed cold-start responses and removes the event listener on unmount. Expo Notifications stays inside `src/data/localNotificationScheduler.ts`.
- Moved `Linking.openSettings()` out of `app/reminders.tsx` into `openLocalReminderSettings()` in `src/application/localReminders.ts`.
- Added `scripts/test-local-notification-navigation.mjs` for allowlisted routing, cold-start handling, duplicate delivery, unsubscribe-before-resolution and lookup failure.
- Added `scripts/test-learner-route-application-boundary.mjs` to recursively scan non-developer learner routes for direct data repository, SQLite, Expo Notifications or device app-settings access, and to verify persisted feature routes still call application facades. Only isolated developer QA routes are excluded.
- Extended `scripts/test-local-reminders.mjs` with supported/unsupported system-settings use-case tests.
- Expanded the consolidated backend runner to **40 suites**. A first run exposed a cross-VM strict-equality test-fixture issue; assertions were corrected to compare the returned status value. No application failure was found.
- Final backend acceptance workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) completed SUCCESS: Expo Doctor, TypeScript, ESLint and **40/40 regression suites** passed.
- Local data boundary workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) completed SUCCESS.
- Demo learning, vocabulary, speaking and practice screens remain honest previews; this task did not create production content, diagnostic, STT, pronunciation scoring, AI tutor or installed-pack services. Physical Android device acceptance remains separate.

## Next task / approval dependency
Task 10 is the next product decision gate. Read `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` and record explicit product-owner and curriculum/editorial sign-off or requested changes before creating the canonical content schema. The existing validator tests do not imply content approval. Do not introduce unapproved curriculum, asset licences, CEFR/mastery thresholds, speech models or AI runtimes.

No branch switch, merge or deployment without explicit approval.


---

# Superseding handoff — Task 25 TESTED; Task 10 remains approval gate — 7 December 2026

## Canonical tracker state
- Source of truth: `Docs/tasks/50-task-backend-completion-tracker.md`.
- Overall: **11/50 (22%)**.
- Page 1 — Local data foundation: **7/8**.
- Page 2 — Content model and import pipeline: **1/8**.
- Page 3 — Learning domain services: **1/9**.
- Page 4 — Speech, assessment and AI runtime: **0/9**.
- Page 5 — Pack delivery and application integration: **1/8**.
- Page 6 — Verification, privacy and release acceptance: **1/8**.
- Completed tasks: 01, 03–09, 25, 42 and 46. Task 02 remains DEFERRED pending physical Android SQLite migration/persistence/restart acceptance.
- Task 10 remains BLOCKED pending explicit product-owner and curriculum/editorial approval of the canonical content schema/editorial lifecycle.

## Task 25 — verified progress summary
- Application read model: `src/application/progressSummary.ts`.
- Focused test: `scripts/test-verified-progress-summary.mjs`; command `npm run test:verified-progress-summary`.
- Documentation: `Docs/VERIFIED_PROGRESS_SUMMARY.md`.
- Only lessons accepted by the existing `approved:<version>` marker contribute. The summary streams the complete local lesson-attempt cursor and reuses the existing required-activity completion contract. Preview/demo/draft/unknown versions are excluded. Required activity instances are counted per attempt, not as unique curriculum coverage.
- Progress route `app/(tabs)/progress.tsx` displays the approved-activity summary separately from the sample activity history. Skill/competency status remains NOT MEASURED; no proficiency, CEFR, mastery or recommendation is inferred. No extra learner data is persisted.
- The five focused summary subtests cover approved-version filtering, optional/required activity counting, preview-only/no-evidence states, interrupted/abandoned attempt handling, repository cursor wiring and no-partial-summary failure behavior.
- Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) completed SUCCESS: Expo Doctor, TypeScript, ESLint and **41/41 suites** passed.
- Android workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract, Android/web bundle exports and native project generation. At the time of this checkpoint, Gradle debug APK assembly was still in progress; do not claim APK upload or physical-device acceptance.

## Next approval/development gate
- Task 10 — use `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md`. User direction is to use provenance and industry-standard practices; this is guidance, not an explicit accept/revise record for all ten decisions. Product-owner and curriculum/editorial sign-off remain required before canonical schema implementation. Legal/licensing clearance remains resource-specific.
- If Task 10 is still awaiting reviewer approval, do not bypass it. Continue only with a task independently eligible in the canonical tracker.

## Branch and safety constraints
- Continue only on `feat/android-frontend-foundation`.
- No merge, deployment or branch switch without explicit approval.
- No learner cloud backend, audio/transcript upload, unapproved AI model, unlicensed content or fabricated CEFR/mastery thresholds.


## Dependency-gate audit — 7 December 2026

- Task 21 is now BLOCKED pending approved activity definitions and evidence contracts (Tasks 10–13, 19 and 28). Existing lesson-attempt lifecycle idempotency is already tested, but `src/application/lessonAttempt.ts` and `src/application/lessonPreviewSession.ts` are sample-preview adapters only. Do not promote demo text/choice checks into production scoring or mastery evidence.
- Task 40 is now BLOCKED pending pack manifest, verified installation and storage lifecycle (Tasks 36–39). No production pack store currently exists for meaningful quota/uninstall acceptance.
- Task 45 is now BLOCKED pending approved runtime assets and installable packs (Tasks 30–39). Demo and CI checks do not prove physical-device offline/low-storage behavior.
- Task 10 remains BLOCKED pending explicit product-owner and curriculum/editorial approval. No canonical schema or production assessment policy may be inferred.



---

# Superseding approval checkpoint — DEC-02 hierarchy partially accepted — 7 December 2026

## Recorded user decision
- On the active branch `feat/android-frontend-foundation`, the user approved the recommended hierarchy shown in the decision walkthrough: **Learning Path → CEFR Level → Unit → optional Module → Lesson**.
- Recorded in `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` as a **partial product-owner acceptance of DEC-02**.
- The approval did not explicitly cover the proposed Lesson → Activity/Task relationship; keep that detail OPEN rather than infer approval.
- DEC-01 and DEC-03 through DEC-10 remain OPEN. The curriculum/editorial lead has not yet signed off.
- This is a decision-log update only. It does not authorize canonical schema implementation or count Task 10 as complete.

## Canonical tracker
- Overall remains **11/50 (22%)**.
- Page totals remain: Page 1 **7/8**; Page 2 **1/8**; Page 3 **1/9**; Page 4 **0/9**; Page 5 **1/8**; Page 6 **1/8**.
- Task 10 remains **BLOCKED** pending the remaining product-owner decisions and curriculum/editorial sign-off.
- Continue one decision at a time. The next decision to present is DEC-01: versioned JSON as the canonical structured interchange and pack-build input, with CSV only as an optional flat-table editing aid.
- Include the engineering recommendation and explain its impact before asking for the user's decision. Do not bundle multiple decisions into one question.

## Branch and implementation constraints
- Continue only on `feat/android-frontend-foundation`.
- Do not implement the canonical content schema until the required approvals are complete.
- No branch switch, merge or deployment without explicit approval.



---

# Superseding approval checkpoint — DEC-01 accepted; DEC-02 partially accepted — 7 December 2026

## Recorded user decisions
- On `feat/android-frontend-foundation`, the product owner explicitly approved **DEC-01**: versioned JSON is the canonical structured interchange and pack-build input; CSV remains an optional flat-table editing aid.
- DEC-02 remains **PARTIALLY ACCEPTED**: approved hierarchy is Learning Path → CEFR Level → Unit → optional Module → Lesson. Lesson → Activity/Task placement remains OPEN.
- DEC-03 through DEC-10 remain OPEN. Curriculum/English editorial sign-off remains pending. Do not claim that the canonical content schema is approved.

## Canonical tracker
- Overall remains **11/50 (22%)**.
- Page totals remain: Page 1 **7/8**; Page 2 **1/8**; Page 3 **1/9**; Page 4 **0/9**; Page 5 **1/8**; Page 6 **1/8**.
- Task 10 remains **BLOCKED**. This is a decision-log update only; no task completion count changes.
- Next, present **DEC-03 — reusable content entity scope** only. Explain the proposed entity groups, recommend an MVP-minimum/optional distinction, and ask one decision question. Continue to include a clear engineering recommendation with each question.

## Branch and implementation constraints
- Continue only on `feat/android-frontend-foundation`.
- Do not implement the canonical content schema until the required approvals and curriculum/editorial sign-off are recorded.
- No branch switch, merge or deployment without explicit approval.



---

# Superseding approval checkpoint — DEC-03 accepted — 7 December 2026

## Recorded product-owner decisions
- **DEC-01 ACCEPTED:** versioned JSON is the canonical structured interchange and pack-build input; CSV is optional for flat-table editing.
- **DEC-02 PARTIALLY ACCEPTED:** hierarchy approved through Lesson: Learning Path → CEFR Level → Unit → optional Module → Lesson. Lesson → Activity/Task placement remains OPEN.
- **DEC-03 ACCEPTED:** reusable content entities remain separate from lessons. MVP foundation includes vocabulary entries/senses/forms, example sentences/phrases, grammar topics, dialogues/conversation scenarios, speaking tasks, exercise definitions, listening items/assets, and mandatory content-source/revision governance records. Advanced pronunciation entities are optional initially; detailed assessment definitions and scoring rubrics are deferred until assessment policy approval.
- **DEC-04 through DEC-10 remain OPEN.** Curriculum/English editorial sign-off remains pending. Accepted decisions do not by themselves approve the full canonical schema, any vocabulary corpus, scoring rubric, content asset or production release.

## Canonical tracker
- Overall remains **11/50 (22%)**.
- Page totals remain: Page 1 **7/8**; Page 2 **1/8**; Page 3 **1/9**; Page 4 **0/9**; Page 5 **1/8**; Page 6 **1/8**.
- Task 10 remains **BLOCKED**. This decision-log update does not change the task completion count.
- Next decision: **DEC-04 — stable identity and revision/version strategy**. Present one decision only, with recommendation, concrete example, benefits and trade-offs. Continue to preserve the approval gates.

## Branch and implementation constraints
- Continue only on `feat/android-frontend-foundation`.
- Do not implement the canonical schema until required approvals and curriculum/editorial sign-off are recorded.
- No branch switch, merge or deployment without explicit approval.


---

# Superseding handoff — product-owner content decisions recorded — 7 December 2026

## Repository and branch
- Repository: buddyforstudydev-art/SpeakBuddy-
- Continue only on feat/android-frontend-foundation.
- Do not switch branch, merge, deploy or discard local work without explicit approval.
- Latest verified application/test source commit for Task 25: ea3108142aad2a2e13d1864b24c8708295dd0ed7. Changes in this checkpoint are documentation/ADR changes only; application source was not changed.
- Read the current branch tip for the latest documentation commit; the source/test SHA is not the branch tip after these documentation commits.

## Product-owner direction and recorded decisions
The product owner gave standing direction to use the assistant's production-grade recommendation for all remaining content decisions. DEC-01–DEC-10 are recorded in DECISIONS/DECISION_LOG.md and CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2. DEC-02's remaining Activity/Task hierarchy question is resolved as ordered Activity instances under Lesson, while reusable task/exercise/speaking-task definitions remain separate entities referenced by activities.

New ADRs:
- ADR-008 — immutable UUIDv7 identity and append-only positive integer revisions; history pins exact (id, revision).
- ADR-009 — Council of Europe CEFR descriptor metadata, separate seven-competency mappings, explicit acyclic hard/recommended prerequisites.
- ADR-010 — auditable editorial state machine with per-gate evidence, independent review and fail-closed publication.
- ADR-011 — W3C PROV-style provenance and per-source/per-asset rights; SPDX where applicable; unknown rights block release.
- ADR-012 — assessment records reference versioned tasks, competencies, rubrics/evidence and policies only; no thresholds/weights/automatic placement.
- ADR-013 — BCP 47 localization, deterministic reviewed fallback and separately reviewed language variants.
- ADR-014 — separate SemVer dimensions, tested app/schema compatibility, JSON Schema 2020-12, signed release manifest and asset SHA-256 integrity.

## Exact current development state
- Backend completion: **11/50 (22%)**. Page 1 7/8; Page 2 1/8; Page 3 1/9; Page 4 0/9; Page 5 1/8; Page 6 1/8.
- Last verified completed task remains **Task 25** — approved activity progress summary.
- Active gate remains **Task 10** — canonical content schema/editorial lifecycle.
- Task 10 is **BLOCKED** because product-owner direction is recorded but curriculum/English editorial sign-off is still pending. Hindi language review, assessment/teacher-calibration review, legal/licensing per asset and engineering/security pack-manifest review remain separate gates.
- Do not implement the canonical schema, production import/publish/pack pipeline, diagnostic scoring, CEFR placement, production speech/AI or production Debate/GD on the basis of the product-owner decisions alone.
- Tasks 11–16 remain dependent on Task 10 and its specialist gates. No task count increased during the decision-recording work.

## CI evidence correction — Task 25
- Android workflow 47765528827 completed SUCCESS, 74/74 steps, including Gradle debug APK assembly and upload.
- Artifact speakbuddy-android-debug, ID 16036327732, 59,667,017 bytes, SHA-256 fb995e441f8eb8cfdc5db5f3f2653858260557a7ea080adfb05b82ce63e2b1f7.
- Backend workflow 47765528865 completed SUCCESS with 41/41 regression suites, Expo Doctor, TypeScript and ESLint.
- Physical Android install, process restart, TalkBack, 200% font scale, microphone privacy and other device gates remain open.

## Exact next step
Obtain and record the curriculum/English editorial lead's review of the complete Task 10 decision set. Request focused reviewer feedback on hierarchy, CEFR descriptors, the seven competency mappings, prerequisite relationships, required/optional MVP entities and lifecycle gates. Do not mark the review passed until reviewer identity and evidence are recorded. Then re-evaluate Task 10 and only proceed to Task 11/12 when their dependency and reviewer gates are genuinely closed.

## Verification boundary for this session
This session created/updated documentation and ADRs only. No application source code or tests were modified, and no new test run is claimed. The previously verified CI evidence above remains valid for the source commit stated.


---

# Superseding handoff — Task 10 curriculum/editorial review packet prepared — 7 December 2026

## Current repository state
- Branch: feat/android-frontend-foundation.
- Latest documentation checkpoint before this handoff refresh: 2ffa0dacb89324ce860293ae19c7b8790f1b8801; this handoff refresh is itself the newest documentation commit.
- Product-owner design baseline DEC-01–DEC-10 is recorded in Docs/DECISIONS/DECISION_LOG.md and Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2.
- ADR-008–ADR-014 describe the accepted design direction.
- Reviewer-ready packet: Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md (SB-REV-CURRICULUM-001 v0.1).

## Exact progress
- Overall backend: 11/50 (22%); Page 1 7/8; Page 2 1/8; Page 3 1/9; Page 4 0/9; Page 5 1/8; Page 6 1/8.
- Last verified completed backend task: Task 25 — approved learning progress summary.
- Active task: Task 10 — canonical content schema and editorial lifecycle.
- Product-owner decision status: DEC-01–DEC-10 design direction accepted.
- Task 10 status: BLOCKED pending curriculum/English editorial sign-off. Reviewer identity, responses and evidence are pending.
- Separate gates: Hindi reviewer for localized content; assessment/teacher calibration before scoring/placement; legal/licensing per external asset; engineering/security pack manifest and signature design.

## Exact next action
Obtain a qualified curriculum/English editorial review against Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md. Collect R1–R8 outcomes, reviewer identity/qualifications/date, rationale, source evidence and traceable confirmation. Incorporate revisions into appropriate source specifications/ADRs. Do not begin canonical schema implementation or mark Task 10 TESTED before the required specialist review is complete.

## Source conflicts to keep visible
- Curriculum and Content Library diagrams place Module before Unit; Learning System places Unit before optional Module. Product-owner design direction selects Unit → optional Module → Lesson, pending editorial confirmation.
- Seven SpeakBuddy competencies are a separate product taxonomy, not the CEFR's official taxonomy. Map them to reviewed CEFR descriptors without creating numeric overall scores or weights.
- Proposed 3,000-word allocation and module/unit/lesson counts remain unapproved planning proposals.
- CEFR is not a ready-made syllabus or calibrated diagnostic; the curriculum reviewer must select/adapt relevant descriptors for SpeakBuddy's population.

## Verification boundary
The current session added documentation only. No application source or test was changed/run. Packet status is IMPLEMENTED — NOT VERIFIED; external reviewer approval remains BLOCKED. Previously verified Task 25 Android and backend CI results remain as recorded in the canonical tracker.


---

# Superseding handoff — BL-15 pack-transfer policy recorded — 7 December 2026

## Current branch and repository
- Branch: feat/android-frontend-foundation.
- New decision: ADR-015 — Docs/DECISIONS/ADR-015-pack-transfer-execution-policy.md.
- Dedicated checklist: Docs/tasks/bl-15-pack-transfer-execution-policy.md.
- BL-15 status: IMPLEMENTED — NOT VERIFIED at decision/documentation scope.

## BL-15 accepted design
- Android API 34+ long user-initiated pack transfers prefer JobScheduler UIDT jobs.
- WorkManager remains for shorter/interruptible work and the below-API-34 compatibility path (within the app's minimum supported SDK).
- Transfers are user-initiated only; no first-launch auto-download, background prefetch or automatic updates.
- One large active transfer at a time.
- Unmetered/Wi-Fi by default; one-transfer mobile-data override requires size disclosure and confirmation.
- Pause retains a validated partial checkpoint and requires explicit Resume; Cancel terminates the job and removes partial staging data.
- Persist transfer metadata locally; pack bytes remain in app-private filesystem staging.
- Bounded retries; one integrity retry; no install until hash, schema, dependency, rights and compatibility checks pass.
- This is a device-local scheduler; no paid server worker fleet or cloud queue was introduced.

## Exact development state
- 50-task backend tracker remains 11/50 (22%). BL-15 is a separate roadmap decision and does not affect that count.
- Task 10 remains BLOCKED pending curriculum/English editorial sign-off; review packet R1–R8 still requires a qualified reviewer.
- BL-15 native implementation is not started. It depends on BL-12/13 (actual artifacts and rights), BL-14 (resumable downloader with controlled HTTPS host) and a finalized pack/manifest contract.
- No application source was modified, no native WorkManager/UIDT module was added and no new test was run in this checkpoint.

## Next eligible action
Complete BL-14 against a controlled HTTPS host and real test artifact once approved pack metadata is available; then implement the API-aware native scheduler defined by ADR-015. In parallel, obtain the curriculum/English editorial review for Task 10. Do not build automatic downloads or add remote learner services.

## Android platform references
- UIDT jobs/API 34+: https://developer.android.com/develop/background-work/background-tasks/uidt
- WorkManager and Android 16 quota guidance: https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/long-running
- Android data-transfer API selection: https://developer.android.com/develop/background-work/background-tasks/data-transfer-options


---

# Superseding handoff — full MVP frontend-first execution — 7 December 2026

## Repository and branch
- Repository: buddyforstudydev-art/SpeakBuddy-.
- Continue only on `feat/android-frontend-foundation`.
- Branch head when this programme was created: `5c29928eac7ecd809ef71f717166fec8942c7ac6` (frontend completion tracker added).
- Do not switch branch, merge, deploy or discard local work without explicit approval.

## Product-owner execution order
- Complete the entire original MVP UI/UX and frontend before resuming remaining backend implementation.
- No MVP feature has been removed or reduced. This is a sequencing decision only.
- Frontend tracker: `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md`.
- Frontend tasks: FE-UX-23 through FE-UX-32; progress starts at **0/10**.
- The original backend 50-task tracker remains **11/50 (22%)** and is preserved, but is paused as the active queue until the frontend handoff gate is passed and the product owner authorizes backend resumption.

## Frontend work rules
- Preserve current Expo/React Native architecture, route names, navigation guards and tested UI foundations.
- Finish all learner-facing journeys, interactions, form states, permission/empty/loading/error/retry/success states, responsive layouts and accessibility behavior.
- Use typed deterministic frontend fixtures/adapters where the eventual backend/AI is absent. Keep them isolated and replaceable.
- Never present illustrative diagnostic results, CEFR placement, AI responses, speech recognition, pronunciation scores, vocabulary coverage, mastery, streaks or progress as real learner evidence.
- No backend feature implementation, database/schema changes, model runtime integration, content import/publishing, downloader/installer, native scheduler or remote learner APIs during this frontend programme.
- Complete one frontend task at a time, run focused UI tests, then update the tracker, implementation status, changelog and handoff.

## Current verified baseline
- Latest Local data boundary acceptance on commit `816f4f5981f3b76b7c1f44f0b973c313c8149d90`: workflow `47851952743` SUCCESS.
- Latest Backend regression acceptance on that commit: workflow `47851952609` SUCCESS.
- Android foundation workflow `47851952641` was still running at the last verified check; do not claim completion until rechecked.
- Existing browser matrix: 25 learner routes × four viewports (100 route/viewport combinations) passed in workflow `47673221408`. This is a responsive/accessibility baseline, not proof that all MVP interactions or native states are complete.
- Several existing routes remain sample/preview/unavailable experiences, including the diagnostic, adaptive plan, lesson content, AI Talk, pronunciation, listening, vocabulary corpus/review, progress evidence and pack-management functionality.

## First implementation task
Start with **FE-UX-23 — First-launch and diagnostic experience**. Preserve existing welcome/privacy/onboarding behavior, then complete the diagnostic interface states from the approved UI/diagnostic specifications. All diagnostic result examples must remain clearly illustrative until a validated assessment service is integrated later.

## Verification boundary
This checkpoint established the frontend-first programme and synchronized documentation. It did not implement a new learner-facing feature. Frontend implementation progress remains 0/10; backend tracker remains 11/50 (22%).
undefined

---

# Superseding handoff — FE-UX-24 implementation in progress — 7 December 2026

## Active programme
- Repository: `buddyforstudydev-art/SpeakBuddy-`; continue only on `feat/android-frontend-foundation`.
- Product-owner direction remains: finish the complete original MVP UI/UX and frontend before resuming remaining backend implementation.
- Frontend tracker: `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md`; progress remains 0/10 completed.
- Backend tracker remains 11/50 (22%) and is paused as the active queue.

## FE-UX-23 carry-over
- Development-only diagnostic UI route `/dev/diagnostic-preview` and contract test are implemented.
- TypeScript, ESLint, route registry and diagnostic UI contract test passed on source commit `340f1d5b43363838805f3d56d35bc795dea11fe8`.
- Browser UI smoke `47854585526` passed. Android APK assembly in workflow `47854841639` was still running at last check; the latest Android workflow should verify this task together with FE-UX-24.

## FE-UX-24 current implementation
- Learn dashboard includes weekly review entry and retains daily goal, resumable sample lesson and sample recommendation labels.
- Learning Path has accessible four-week tabs, per-lesson rationale and content-availability states.
- Plan overview has four-week navigation, saved daily-goal read/edit navigation, seven-day schedule preview and missed-session/reschedule states. All schedule changes are temporary UI state and are not persisted.
- Added `app/weekly-review.tsx`: reads verified local activity and streak summaries; shows no-approved-evidence/measured states; allows temporary reflection focus selection. No fabricated weekly minutes, vocabulary totals, proficiency score or adaptive plan claim.
- Added root stack and route-registry entry, `scripts/test-learning-plan-ui.mjs`, package script `test:learning-plan-ui` and Android CI step.

## CI at checkpoint
- Android workflow `47856736091` was queued/pending at the time of documentation update.
- Browser UI smoke workflow `47856691419` was in progress against the previous app-source checkpoint.
- Check both workflow results and correct any test/type/accessibility issues before closing FE-UX-24. Android run `47856736091` should include FE-UX-23 and FE-UX-24 source changes.

## Guardrails and next action
- Keep all sample curriculum, plan, schedule and reflection states explicitly preview-only until the approved learning-plan service and persistence contracts are connected later.
- Do not implement backend, adaptive planning, reminder scheduling, remote APIs or database changes during this phase.
- Next: inspect Android and browser CI for the latest source commit, fix failures, synchronize all trackers, then move to FE-UX-25 (complete lesson player UI).


## FE-UX-24 verification checkpoint


- Follow-up hardening: week selectors are grouped as accessible tablists, reflection choices as a radiogroup, and `/weekly-review` is included in the safe learner return-path allowlist.
- Browser E2E smoke now includes `/weekly-review` in the full learner route matrix and exercises week selection, schedule toggles, missed-session rescheduling and weekly reflection selection.
- Latest Android verification workflow `47857705633` is pending; latest browser smoke workflow `47857698012` is running. FE-UX-24 remains IN PROGRESS until both are checked. The earlier Android run `47856736091` exposed two TypeScript issues; both were corrected in subsequent commits.

Latest source commit: `a7cd237c1acd87fcde739647314977e5b5a15967`. The latest Android run is pending and browser run is in progress. Do not mark FE-UX-23 or FE-UX-24 complete until the current Android/browser outcomes are verified.

## FE-UX-24 — CI failure fixes and latest rerun — 7 December 2026

- Previous Android workflow `47857705633` failed in the older `test:learning-experience-contract` assertions because they expected obsolete Path/Plan copy and implementation expressions. Updated those assertions to the current four-week tabbed Path and Plan UI; no product behavior was weakened.
- Previous browser workflow `47857698012` exposed missing required `aria-checked` on schedule-day checkbox semantics in React Native Web. Replaced those controls with clearly labelled toggle buttons that expose selected/not-selected state and accessible hints; browser E2E assertions now exercise the real toggle and reschedule behavior.
- Latest Android foundation workflow: `47858631787` (run #486, source `3c43d7c74dd3f2bdcd08be5c6709d47ade755681`) — IN PROGRESS at checkpoint.
- Latest browser UI smoke workflow: `47858631719` (run #124, same source) — IN PROGRESS at checkpoint.
- Do not close FE-UX-23 or FE-UX-24 until the latest Android and browser workflows pass. FE-UX-24 remains IN PROGRESS; frontend progress remains 0/10 completed. Backend implementation remains paused at 11/50.


# Superseding handoff — FE-UX-23 and FE-UX-24 verified complete — 7 December 2026

## Repository and branch
- Repository: `buddyforstudydev-art/SpeakBuddy-`.
- Continue only on `feat/android-frontend-foundation`.
- Verified source commit: `471fecb8084e9078bb55c1107f2f967070b2a55d`.
- Do not switch branches, merge, deploy or change architecture without explicit approval.

## Verified frontend progress
- FE-UX-23 — First-launch and diagnostic experience: **COMPLETE**.
- FE-UX-24 — Learn, learning path, plan and weekly review UI: **COMPLETE**.
- Frontend progress: **2/10**. Next workstream: **FE-UX-25 — Complete lesson player UI**.
- Android workflow [47863002782](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002782): SUCCESS. All 76 numbered steps passed, including TypeScript, ESLint, frontend regression suites, Android/web bundle exports, Expo native generation, speech-module autolinking, Gradle debug APK assembly and upload.
- Browser UI smoke/responsive workflow [47863002784](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002784): SUCCESS.
- Backend regression acceptance workflow [47863002987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002987): SUCCESS; no backend feature work was resumed.
- Debug APK artifact: `speakbuddy-android-debug`, ID `16080743379`, 59,667,030 bytes, SHA-256 `5e2b536f333d574b612f1f6a7431cb5a3b3819178d120d5bb005a920d1ca00b9`, expires 14 December 2026 16:30:28 UTC. Download through the Android workflow's Artifacts section.

## Remaining verification boundary
- The workflow proves a successful debug APK build and upload, not a physical-device test.
- Still open: install/restart, TalkBack, 200% font scale, actual microphone privacy/permission behavior, notification behavior, offline lifecycle and broader device acceptance.
- Diagnostic preview remains development-only and illustrative. No real microphone capture, speech recognition, assessment or CEFR placement was added.
- Weekly schedule/reflection preview state remains temporary; no adaptive planning engine or schedule persistence was added.
- Backend implementation remains **11/50 (22%)**, paused. Do not resume until FE-UX-23–FE-UX-32 are complete and the product owner explicitly authorizes the backend phase.

## Immediate next task — FE-UX-25
Audit and complete the six lesson activity interfaces: Repeat, Read Aloud, Sentence Completion, Quick-fire Q&A, Listen-and-pick and Guided Dialogue. Include instructions, response states, progress, pause/resume, exit confirmation, feedback, retry/interruption recovery and lesson summary. Keep sample content/results visibly preview-only. Do not implement assessment scoring, speech engines, new backend/database work or production content pipelines in this frontend workstream.


# FE-UX-25 continuation handoff — 7 December 2026

- Branch: `feat/android-frontend-foundation`. Latest docs commit: `a79322c6f1ee8b34718e42e05b839238f155af8b`; source/CI fixes are in `f70e8ca7da0ab5ca2071b5d6b8f0005e2875b177` and `fdbaa052d26c5097a4504c22a741cf094a4a4da0`.
- FE-UX-23 and FE-UX-24 remain COMPLETE (2/10). FE-UX-25 remains IN PROGRESS.
- Lesson player now has Pause preview / Resume preview and a confirmation view for Exit preview (Keep learning / Save and exit). Position remains device-local; typed answers and selected choices are not persisted.
- Browser run `47868206339` failed because the pause/exit Pressables had custom accessibility labels that differed from their visible labels. The screenshot artifact confirmed the controls rendered. The override labels were removed so accessible names match visible text. Browser retry run: `47873256236`, based on source commit `f70e8ca7da0ab5ca2071b5d6b8f0005e2875b177`.
- Android run `47868206382` failed during Gradle dependency resolution because Maven Central returned HTTP 429 for Gson 2.9.1; TypeScript, ESLint and frontend regression checks passed. The Android workflow now retries Gradle APK assembly up to three times with increasing waits. Retry run: `47873265864`, based on workflow commit `fdbaa052d26c5097a4504c22a741cf094a4a4da0`.
- At the last check, both retry workflows were still running. Poll runs `47873256236` (web) and `47873265864` (Android) before making further changes or marking FE-UX-25 complete.
- Backend remains 11/50 (22%), paused. Do not start FE-UX-26 or resume backend until FE-UX-25 is verified and the user explicitly advances.


# Current development checkpoint — 7 December 2026

Repository: \`buddyforstudydev-art/SpeakBuddy-\`  
Active branch: \`feat/android-frontend-foundation\`  
Current source checkpoint: \`f67f7a4ba6ccff7561219544949f26ba2052fbe5\`  
Current documentation checkpoint: \`aa8fb835b1db44d522a880b422621505b4701815\`  
Current frontend workstream: **FE-UX-25 — IN PROGRESS**  
Frontend completed: **2/10**  
Backend tracker: **11/50 (22%), paused**

## Work completed in this session

- Audited existing branches, commits, source tree, implementation tracker and UI/UX / feature-flow specifications. Continued the existing Android foundation branch; did not restart setup or touch \`main\`.
- Added \`src/components/LessonActivityPanel.tsx\` with dedicated presentation for Repeat, Read Aloud, Sentence Completion, Quick-fire Q&A, Listen-and-pick and Guided Dialogue.
- Updated \`app/lesson/player/[lessonId].tsx\` to render activity-specific panels and safely review previous activities without changing the current attempt pointer.
- Updated \`src/application/lessonPreviewSession.ts\` action wording and wrong-answer feedback to avoid revealing the correct listening choice.
- Added the sentence-completion clear/retry action.
- Updated \`scripts/test-learning-experience-contract.mjs\`, \`scripts/test-lesson-preview-session.mjs\` and \`scripts/test-ui-smoke.mjs\` with UI, state-machine and browser-journey coverage.
- Synchronized the frontend tracker, branch checklist, implementation status, changelog, UI/UX specification, feature-flow specification, README and AI handoff.
- Responses remain temporary. No production microphone, audio, AI model, server, cloud sync or learner scoring was added.

## Source files changed

- \`src/components/LessonActivityPanel.tsx\` (new)
- \`app/lesson/player/[lessonId].tsx\`
- \`src/application/lessonPreviewSession.ts\`
- \`scripts/test-learning-experience-contract.mjs\`
- \`scripts/test-lesson-preview-session.mjs\`
- \`scripts/test-ui-smoke.mjs\`

## Current verification status at source checkpoint

- Backend regression workflow [47885826616](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826616) completed SUCCESS on source checkpoint \`f67f7a4...\`.
- Android foundation workflow [47885826349](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826349) was still running; TypeScript and ESLint had passed and native toolchain/Android packaging was in progress.
- Browser E2E/responsive workflow [47885826307](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826307) was still running; web export and Playwright installation had passed and the browser UI smoke journey was in progress.
- These outcomes are recorded as a historical checkpoint. The documentation-only commit does not alter the application source; verify latest run state before further code changes.
- Do not report any workflow as successful if it is still pending or if its latest run was cancelled.

## Immediate next actions

1. Poll Android run \`47885826349\` and browser run \`47885826307\`; inspect failure logs if either fails.
2. Verify all six browser activity journeys, retry states, read-only review, summary, responsive overflow and WCAG 2.2 A/AA checks.
3. Verify current-source TypeScript, ESLint, state-machine/UI contracts, Android JS/native build, APK artifact and regression matrix.
4. Complete focused acceptance for interrupted/restarted attempts, final summary semantics and skip/not-assessable rules. Never count a skipped required activity as completed.
5. Update this handoff and active checklist with final evidence; keep FE-UX-25 IN PROGRESS until all acceptance items are resolved.
6. Continue the frontend-first FE-UX-26 through FE-UX-32 programme; backend remains paused until frontend release acceptance and product-owner review.

## Unverified / deferred

- CI/browser checks do not establish physical Android acceptance.
- Device install/restart, TalkBack, 200% font scale, keyboard, system Back, offline and app lifecycle still require device evidence.
- AI Talk, speech capture, transcription, TTS, pronunciation analysis, assessment scoring, real content packs and cloud functionality remain non-production/unimplemented or separately gated.


# Latest FE-UX-25 verification checkpoint — 7 December 2026

- Latest source checkpoint: \`f279d9c491424fc5d8264936c1d815049f894f39\`.
- Latest documentation checkpoint before this handoff update: \`120f36a0bb5f411388cf61e761b988cb02d05a50\`.
- Browser E2E/responsive workflow [47887106772](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106772) completed SUCCESS, including all six lesson activity interfaces, retry/review, mid-lesson page reload recovery, responsiveness and axe WCAG 2.2 AA. Artifact ID \`16088464244\`.
- Backend regression workflow [47887106551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106551) completed SUCCESS.
- Android workflow [47887106576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106576) passed TypeScript, ESLint, all registered regression tests, Android/web bundles, native project generation and local speech module autolinking. Gradle debug APK assembly was in progress at the last status check; do not assume an APK exists.
- FE-UX-25 remains IN PROGRESS until native packaging and final acceptance checks complete. Frontend progress remains 2/10; backend remains 11/50 and paused.
- The branch may have a newer docs-only HEAD; always inspect the actual branch head and latest run IDs before continuing.


# Current handoff — FE-UX-31 closed; continue FE-UX-32 — 9 December 2026

## Repository state

- Repository: `buddyforstudydev-art/SpeakBuddy-`
- Active branch: `feat/android-frontend-foundation`
- Verified source revision at FE-UX-31 closeout: `8a9576d41feef4961c45e0f7bcad53a1f001af6f`
- Frontend programme: **9/10 complete**. FE-UX-23 through FE-UX-31 are complete at the recorded automated CI acceptance scope. FE-UX-32 is active.
- Backend implementation remains paused at **11/50 (22%)**. Do not resume backend work until the frontend release acceptance and product-owner review gate is met.

## FE-UX-31 final CI evidence

- Android foundation [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296): SUCCESS, 80/80 steps. APK artifact `speakbuddy-android-debug`, ID `16197848785`, 59,667,011 bytes; SHA-256 `f84e2ebb1f0677e8dea0e8173446db571c650e6882e00246386fecc910a480d5`.
- Browser UI/responsive [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294): SUCCESS, 12/12 steps; screenshot artifact `16197357612`.
- Backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327): SUCCESS, 11/11 steps.
- These workflows ran against the same source commit. TypeScript, ESLint, focused regression/contract tests, Android/web bundles, native generation/autolinking and browser axe WCAG 2.2 A/AA/responsive checks passed.

## Immediate next actions — FE-UX-32

1. Audit shared design tokens and reusable components across all learner routes; identify visual drift rather than redesigning screens without evidence.
2. Extend the existing 30-route/four-viewport browser matrix with keyboard/focus order, visible focus, dialog focus management, form errors, long labels and state transitions.
3. Verify consistent typography, spacing, surfaces, color themes and component variants across loading/empty/error/unavailable/success states.
4. Capture a named screenshot baseline and produce a concise frontend acceptance report.
5. Record backend integration contracts required for the approved MVP, but do not implement backend features during the frontend-first phase.
6. Keep TalkBack, 200% native font scale, Android keyboard/system Back, notification settings/delivery, SQLite process-death/restart and privacy inspection in the physical-device runbook.

## Important constraints

- Do not merge or switch to `main`; work only on `feat/android-frontend-foundation`.
- Keep sample/demo experiences separate from production learner records and label illustrative outputs.
- Do not activate speech/AI, remote accounts, cloud sync, model downloads, admin CMS, payments or production content not approved in the source specifications.
- Do not treat the CI APK as a physical-device release approval.

# Latest FE-UX-32 checkpoint — 9 December 2026

## Repository state

- Repository: `buddyforstudydev-art/SpeakBuddy-`
- Active branch: `feat/android-frontend-foundation`
- Latest verified source/branch head at this checkpoint: `939526d545bf5e3e9153dd9957fdb231f4b63728`
- Frontend programme: **9/10 complete**; FE-UX-23 through FE-UX-31 are complete at the recorded automated CI acceptance scope. FE-UX-32 remains **IN PROGRESS**.
- Backend implementation remains **11/50 (22%)**, paused. Do not resume backend implementation or merge/switch branches without explicit product-owner approval.

## FE-UX-32 implementation completed so far

- Added `src/components/AppDialog.web.tsx` for web dialog focus management: initial focus, Tab/Shift+Tab loop, Escape close and focus restoration.
- Added shared visible-focus styling in `global.css`, with light/dark focus-ring tokens.
- Added theme-specific `dangerText` values and applied them to destructive button labels.
- Changed the selected `OptionCard` indicator to use the current theme background token; added contrast assertions.
- Extended source accessibility contracts and the browser smoke journey for dialog accessible name/role, focus loop, visible focus and focus restoration; bottom-sheet keyboard behavior is covered as well.
- Fixed the theme-contract assertion to accept both hex and supported RGBA palette values; the glass surface tokens legitimately use RGBA.
- No backend feature, data-schema, learner-record, production speech/AI or native service implementation was added.

## Latest CI evidence

- Browser UI/responsive [48228349669](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228349669): SUCCESS, 12/12 steps, app-source checkpoint `dfb83b482215f84cf4d5afe7a2b499d23bb406e3`. Screenshot artifact ID `16249430683`, 3,381,669 bytes; SHA-256 `23d89f9b2c4b11e7d9a9996abd222f02462163450c3381f5e44801d0de6011e6`; expiry 16 December 2026.
- Backend regression [48228636013](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228636013): SUCCESS, 11/11, commit `939526d545bf5e3e9153dd9957fdb231f4b63728`.
- Android foundation [48228635979](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228635979): SUCCESS, 76/76, commit `939526d545bf5e3e9153dd9957fdb231f4b63728`.
- Android APK artifact `speakbuddy-android-debug`, ID `16249589104`, 59,667,030 bytes; SHA-256 `37339787d13e51ad2a97f9807c70a378aa4bd1bad357dcf190ac45175c3e6f86`; expiry 16 December 2026.
- Browser E2E ran on the immediately preceding app-source checkpoint. The later commit through `939526d` corrected only the palette test's supported-color matcher; app implementation was unchanged.

## Continue FE-UX-32 — next actions

1. Finish the shared-component consistency audit across learner routes: typography, spacing, surfaces, button/input/card variants, dialog/sheet treatment, disabled/loading/error/empty/unavailable/success states and light/dark themes.
2. Use source evidence and existing route screenshots to fix only verified inconsistencies; avoid broad redesign or changing feature scope.
3. Preserve the 30-route/four-viewport Playwright matrix, runtime-error checks and axe WCAG 2.2 A/AA assertions. Do not weaken or bypass tests.
4. Produce the named screenshot baseline and concise frontend acceptance report.
5. Document required backend contracts without implementing backend features in this phase.
6. Keep frontend count at 9/10 until FE-UX-32 acceptance evidence is complete and recorded.

## Physical-device acceptance remains separate

The CI APK is a build artifact, not evidence of physical-device acceptance. Still required: install/cold launch, TalkBack navigation and announcements, 200% Android font scaling, native keyboard and system Back, notification permission/settings round-trip and real delivery, SQLite process-death/restart behavior, offline/lifecycle recovery and privacy inspection.

## Guardrails

- Continue only on `feat/android-frontend-foundation`; re-fetch HEAD before each write and use `expected_sha` for branch updates.
- Keep demo/fixture content visibly distinct from real learner evidence.
- Do not introduce backend services, AI runtime, remote accounts, cloud sync, production pack downloading/installing, payments or unapproved features.
- Backend remains 11/50 (22%), paused pending the complete frontend gate and explicit product-owner review.


# Superseding continuation checkpoint — 9 December 2026

This section supersedes older frontend/backend continuation notes above where their task counts or next-task instructions conflict with this checkpoint.

## Active repository state

- Repository: `buddyforstudydev-art/SpeakBuddy-`.
- Active branch: `feat/android-frontend-foundation` only.
- Security audit documentation was added in commit `48591cbe1b99c61cdf16cb5da47311dbd7331730`; later changelog/handoff and verification-evidence updates are on the same active branch. Do not switch branches, merge or deploy without explicit direction.
- Language Worlds first-mission vertical slice is implemented as a clearly labelled preview: world → mission → words → Grammar in Use → phrases → guided practice → speaking brief → retrieval.
- The Practice tab retains the legacy Grammar sample route and has a separate shortcut to contextual mission Grammar.
- Learner route return-path allowlisting accepts only the Language World directory, one-segment world IDs and the defined mission stage names.
- The local learner session lifecycle is TESTED at automated regression scope; BL-53 and implementation status were updated accordingly.

## Latest CI evidence

- Backend regression [48277801131](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801131): SUCCESS on `c4dbfff00a4783bb7c236fa84687e5bc7b9d1862`.
- Browser UI/responsive [48277618754](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277618754): SUCCESS on app-source checkpoint `2095dd65247fcb458b9d050198277f02da924eb7`; the later `c4dbfff` change was a test-only assertion update. Screenshot artifact `16271100862`.
- Android foundation [48277801347](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801347): SUCCESS. TypeScript, ESLint, all registered route/domain/application regression suites, SQLite migration checks, Android/web bundle exports, native project generation, speech-module autolinking, Gradle APK assembly and artifact upload passed. APK artifact `16271930533`, 59,667,013 bytes; SHA-256 `388c4c4d3ddd960734e115228482931532e9bc1940ec11d461fb11dfe124ca07`.
- Dependency remediation preview [48273377342](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48273377342): FAILED at `npm audit fix --package-lock-only`. Candidate artifact `16267579202` reported 26 vulnerabilities (6 high, 20 moderate, no critical). Candidate install and regression steps were skipped. See `Docs/DEPENDENCY_SECURITY_AUDIT.md`.

## Current constraints

- Backend programme counter remains 11/50 (22%) in the existing plan.
- BE-02 canonical content contract remains BLOCKED pending curriculum/English editorial sign-off. Product-owner design direction alone is not the missing editorial acceptance.
- Do not create a canonical production content schema, import/publish/install packs or replace preview repositories before BE-02 and required rights/editorial gates are closed.
- The Language Worlds sample is not durable mission completion or verified learning evidence. Do not add mastery, CEFR, XP, proficiency, retention or Core-3000 claims.
- Remote learner authentication, cloud sync, learner-data APIs, production STT/LLM/TTS, real-time rooms, payments and admin CMS remain out of scope.
- Dependency audit findings are an open production-release security gate. Do not use `npm audit fix --force`, downgrade Expo or independently major-upgrade React Native/router. Follow `Docs/DEPENDENCY_SECURITY_AUDIT.md` and test an SDK 54-compatible candidate.

## Next safe actions

1. Android workflow `48277801347` and APK artifact `16271930533` are verified for source checkpoint `c4dbfff`; physical-device acceptance remains open.
2. Continue the dependency audit through an isolated SDK 54-compatible candidate; do not change the committed lockfile until `npm ci`, Expo Doctor, typecheck, lint, backend regressions, Android build and browser/responsive checks all pass on the exact candidate.
3. Keep BE-02 blocked until the curriculum/English editorial approval is supplied. Do not bypass this gate with engineering assumptions.
4. After the dependency candidate, choose only engineering tasks whose product/content/security inputs are already approved. Maintain the preview/production boundary.
