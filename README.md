# SpeakBuddy

Android-first, offline-first spoken-English learning application.

## Current implementation state

The active implementation branch is feat/android-frontend-foundation. The repository contains an Expo / React Native TypeScript application shell and the five accepted learner tabs:

- Learn
- Practice
- Words
- Progress
- Me

The first-run welcome, privacy notice and five-answer onboarding are implemented with local SQLite draft persistence. A diagnostic briefing is present, but the offline speech engine and scoring pipeline are not connected; the app does not yet run the spoken assessment or assign a placement level.

The learner tabs now contain deterministic frontend preview experiences for Today, Path, Plan, lesson detail and six activity types, Free Talk and Role-play, Grammar in Use, truthful Listening and Pronunciation readiness screens, a sample vocabulary review journey, sample vocabulary search/detail, evidence-aware Progress, local Profile and Settings, plus an availability-only Pack Manager. These screens are not equivalent to production learning engines: lesson preview attempts now persist local lifecycle/checkpoint state, but sample responses are not scored, vocabulary review is not scheduled, and no diagnostic placement or AI speech inference is connected.

## Requirements

- Node.js LTS compatible with the pinned Expo SDK.
- Android Studio and Android SDK for local native builds.
- A physical Android device or emulator for runtime and accessibility smoke tests.

## Getting started

1. Install dependencies: npm install
2. Start Metro: npm start
3. Run on Android: npm run android
4. Check types: npm run typecheck
5. Lint: npm run lint
6. Onboarding domain tests: npm run test:onboarding

Use an Expo development build for native AI modules. Expo Go is not the target runtime for native speech/model integration.

## Current frontend implementation boundary

The learner UI is being implemented on `feat/android-frontend-foundation`. Sample lesson, vocabulary and conversation screens are deterministic demonstrations. They do not invoke the microphone, generate AI replies, calculate mastery or alter learner progress. See `Docs/IMPLEMENTATION_STATUS.md` and `Docs/tasks/feat-android-frontend-foundation.md` for the verified implementation and remaining device gates.

## Native Android development

The repository uses Expo Continuous Native Generation. The `android/` and `ios/` folders are generated and ignored by Git; the tracked source of truth is `app.json`, Expo plugins and local native modules under `modules/`.

To build or rebuild the Android development client after pulling native module changes:

    npx expo run:android

Expo CLI generates the Android project through Prebuild when it is absent, then builds and installs the development app. Do not commit generated `android/` or `ios/` directories.

## Local web preview (developer use only)

To run the current UI in a browser:

    npx expo start --web --clear

Metro registers .wasm assets and adds the browser isolation headers required by the expo-sqlite web worker. If deploying a web build, configure Cross-Origin-Embedder-Policy: credentialless and Cross-Origin-Opener-Policy: same-origin response headers on the production host. This preview does not indicate web-platform release parity; Android remains the supported product target.

## Product and engineering source of truth

Read Docs/AI_HANDOFF.md and Docs/IMPLEMENTATION_STATUS.md first, then follow Docs/Product & Engineering Documentation Pack.md and the companion specifications. The parent product pack remains authoritative for MVP scope, privacy and architecture. Proposed or assumed capabilities must not be treated as approved requirements.

## Privacy and architecture constraints

- Core AI inference is intended to run on-device.
- Learner audio must not be uploaded.
- The MVP is local-first; SQLite is the intended source of truth.
- No mandatory account, cloud AI or cloud sync is introduced by the current implementation.
- SQLCipher/encryption-at-rest is not enabled or claimed.
- Admin, iOS parity and production Phase 2/3 experiences are outside the current MVP. Debate and Group Discussion have text-only UI prototypes, but their live AI, reviewed content and assessment dependencies are not integrated.


## Isolated AI Runtime Lab

The separate model-evaluation app lives at `tools/ai-runtime-lab/`. It has its own Expo configuration, dependency manifest, routes and Android native module. It does not change the production app entry point or its learner database.

To run it after Android SDK setup:

```powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo run:android
```

Use an Android development build, not Expo Go. The current lab increment reads permission-free device diagnostics and displays the agreed model catalogue. **VAD, STT, tutor LLM and TTS inference are not integrated yet.** See `tools/ai-runtime-lab/README.md` for the scope and manual checks.


## Frontend implementation status — 4 December 2026

The current learner UI implementation is on feat/android-frontend-foundation, not the default branch. It includes deterministic preview flows across the five learner tabs, an editable device-local Profile, grouped Settings with persisted System/Dark/Light appearance choices and an availability-only Pack Manager. Sample lesson, vocabulary and conversation interactions are not real speech assessment or production learning progress.

The latest combined automated workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357 completed successfully. TypeScript, ESLint, FE-UX-01–05 contracts, regression suites, Android/web exports, Expo Prebuild, native autolinking and Gradle APK assembly passed. It uploaded speakbuddy-android-debug (58,903,665 bytes). Physical-device/TalkBack acceptance is deferred.

See:
- Docs/IMPLEMENTATION_STATUS.md
- Docs/tasks/feat-android-frontend-foundation.md
- Docs/ROUTES_AND_NAVIGATION.md
- Docs/FEATURES_AND_USER_FLOWS.md
- Docs/TESTING_AND_ACCEPTANCE_CRITERIA.md
- Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md — step-by-step Android install, visual, TalkBack, persistence and privacy acceptance checklist
- Docs/ANDROID_STUDIO_DEFERRED_WORK.md — separate Android Studio/emulator/physical-device deferred-work log


## Frontend completion and integration handoff

See [Docs/FRONTEND_COMPLETION_MATRIX.md](Docs/FRONTEND_COMPLETION_MATRIX.md) for the screen inventory, implementation status, local application integration boundaries, automated test coverage and remaining device/content/runtime gates. The approved MVP is local-first; the architecture does not require a conventional remote learner REST backend.


## Local practice consistency — 6 December 2026

The current feature branch adds an offline SQLite practice-streak ledger and a free learner-claimed weekly recovery day. Only completed required activities from an approved lesson version qualify; sample previews, app opens and reminders do not. Protected recovery is displayed separately and never counts as practice or competency evidence. See [ADR-003](Docs/DECISIONS/ADR-003-local-practice-streak-and-rest-day-policy.md). Source implementation is awaiting full CI and Android device acceptance.

## Local learner privacy and adaptive layouts — 6 December 2026

The active Android feature branch includes a user-initiated, versioned JSON export of the current local learner data categories and a confirmation-gated local deletion flow. Export opens the Android share sheet; the app does not upload it. Deletion cancels the local reminder then transactionally removes learner-owned SQLite rows, preserving the app schema and separately managed content.

The five learner tabs adapt from bottom navigation on compact windows to a left navigation rail at 768dp and wider. Shared content is centered with a 960dp maximum width. Full CI and Android device acceptance are pending. See [ADR-003](Docs/DECISIONS/ADR-003-local-practice-streak-and-rest-day-policy.md), [ADR-004](Docs/DECISIONS/ADR-004-local-learner-data-export-and-deletion.md) and the branch task checklist.

## Editable local learner preferences — 6 December 2026

Learners can edit their saved goal, target timeline, daily practice minutes, native language and self-reported speaking comfort from Profile or Settings → Learning. The update is local and transactional and preserves diagnostic history. It does not automatically recalculate the sample learning plan or assign a proficiency level. See [ADR-005](Docs/DECISIONS/ADR-005-learner-preference-editing.md).


## Responsive vocabulary workspace — 6 December 2026

The Words tab now presents a master list and selected-word detail panel on wide tablet/foldable windows (1024dp+). Phones retain the dedicated word detail route. It remains a sample vocabulary catalogue; no Core-3000 coverage, audio, spaced-review dates or mastery are implied. See the branch task checklist and AND-21d/AND-21e acceptance gates.


## Frontend verification — 6 December 2026

The current feature branch passed Android workflow [47629933249](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933249), including the registered regression suite, TypeScript, ESLint, Android/web exports, native Prebuild, local speech-module autolinking and debug APK assembly/upload. Browser workflow [47629933155](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933155) passed the DB-independent Welcome/Privacy and responsive UI smoke checks with screenshots. Physical Android acceptance remains open; this does not mean production speech AI, approved curriculum, diagnostic placement or Phase 2 discussion features are complete.

## Automated accessibility checks — 6 December 2026

The standalone browser smoke suite now runs axe-core checks against WCAG 2.0/2.1 A/AA and WCAG 2.2 AA for the Welcome and expanded Privacy journeys. The audit caught and corrected light-theme contrast on the nested Privacy card; browser workflow [47635194308](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47635194308) passed and uploaded screenshot artifact 15980893471. This does not replace Android TalkBack, large-font, keyboard/focus or physical-device acceptance.

## Shared accessibility regression coverage — 6 December 2026

The frontend now has source-level contracts for the shared text, button, choice, progress, state and screen components, all five tab labels and the minimum button target size. Browser axe scans also cover the expanded Welcome explainer at phone, tablet and desktop widths. Browser workflow 47637106329 passed; Android workflow 47637173411 passed the focused accessibility test and is completing its APK build. Native TalkBack and physical-device accessibility remain separate acceptance gates.

## First-launch and profile verification — 6 December 2026

The feature branch now uses class-based NativeWind dark mode, a corrected SQLite v3 reminder migration, structured first-launch route parameters and a mounted router stack during protected-route checks. The Profile screen reloads saved preferences when returning from the editor.

Browser workflow [47658076938](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47658076938) passed the complete browser-session learner journey, including onboarding, diagnostic deferral, the five tabs and profile save/cancel; screenshot artifact 15991590588. This is not a substitute for native Android SQLite restart, TalkBack, notifications, hardware Back or physical-device acceptance. Android workflow 47658089787 passed its registered checks and is at the final APK assembly gate.

## Device-local appearance preference — 6 December 2026

Settings → Appearance now supports System, Dark and Light. The selected value is stored in a separate SQLite v5 app-preference row, applied through the root NativeWind provider and kept independent of learner progress/data deletion. Browser workflow [47660590725](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47660590725) passed the integrated appearance journey and accessibility checks. Android workflow [47660609731](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47660609731) is still completing Gradle APK assembly; Android OS theme, restart, TalkBack and large-font checks remain deferred under AND-23.

## Route-level accessibility coverage — FE-UX-19 (6 December 2026)

A rendered browser route-audit matrix is being added for the detailed learner screens not all individually covered by the first-launch and tab smoke. The 390×844 phone baseline covers Path/Plan, Lesson detail/player/summary, Free Talk/Role-play/session/summary, Grammar/Listening/Pronunciation, Word detail/Review, skill detail, Reminders, Pack Manager and Settings sections. Path, Lesson Player, Grammar, Words, Progress and Learning Settings also receive 768×1024 and 1280×900 checks.

Current browser workflow [47661891053](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661891053) and Android workflow [47661891043](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661891043) are pending on commit `b7cee7175e4b4aa0a75784ef13e6e5a86bd094c0`. The workflow checks axe WCAG 2.2 A/AA, horizontal overflow and runtime errors; CI evidence is not a substitute for Android TalkBack or hardware tests.

## Browser route matrix passed — FE-UX-19 (6 December 2026)

Workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) passed the expanded accessibility/responsive journey: 23 learner routes at 390×844 and six selected routes at 768×1024 and 1280×900. The run completed 12/12 steps with axe WCAG 2.2 A/AA and horizontal-overflow checks. Screenshot artifact: [speakbuddy-web-ui-smoke #15992952661](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930).

The Android foundation build [47663164954](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663164954) has passed the regression suite and Expo bundle exports and is completing Gradle debug APK assembly; the APK artifact is pending.

## Latest route and radio interaction verification — 6 December 2026

Browser workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) passed 12/12 steps on commit `eaa2927443227e57978df932e56d412cf6d5406b`. It verified the Grammar radio group starts with all options unchecked, selecting option two makes it the only checked option, and the full 23-route plus six wide-route acceptance matrix remains green. Artifact: `speakbuddy-web-ui-smoke` ID `15994166968`.

Current Android workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is passing the regression suite, exports, Prebuild and native module autolinking. Gradle APK assembly and upload are pending. The previous Android run 47663164954 was cancelled before upload.


## Latest automated frontend verification — 6 December 2026

The learner frontend through FE-UX-20 passed its browser and Android CI gates. Android workflow [47668675021](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021) completed 78 steps successfully and uploaded the `speakbuddy-android-debug` artifact (ID 15996204278; 59,667,029 bytes). Browser workflow [47668615698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698) passed the Debate and Group Discussion text-only UI journeys and accessibility/responsive checks (artifact 15995532854).

The APK has not been accepted on a physical device. TalkBack, 200% font scale, SQLite restart, notification delivery, microphone hardware and privacy inspection remain device gates. The production speech/AI stack, diagnostic placement, reviewed learning content, adaptive plan and production Debate/GD remain unimplemented or gated by approvals. Current details: `Docs/FRONTEND_COMPLETION_MATRIX.md` and `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`.

## Frontend completion and Android acceptance — 6 December 2026

The learner frontend is complete through FE-UX-21 at source and automated browser/CI scope on `feat/android-frontend-foundation`. The browser workflow [47673221408](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221408) passed all 25 learner routes at four viewport sizes (100 route/viewport combinations) with axe WCAG 2.2 A/AA, runtime-error and horizontal-overflow checks.

Practice includes Debate and Group Discussion text-only prototypes with scripted turns, pause/resume and illustrative summaries. They do not connect live AI, microphone capture, VAD, STT, LLM, TTS, captions, scoring, transcript storage or progress updates.

The latest completed Android debug APK is available as artifact `speakbuddy-android-debug` ID `15996204278` from [workflow 47668675021](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021). The latest branch-tip change is test-only, so this APK contains the current app source. Android install, cold launch, TalkBack, 200% font scale, native keyboard/Back behavior, SQLite restart, notification delivery, microphone hardware and privacy inspection are still unverified. Follow [the Android device acceptance runbook](Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md); do not infer release readiness from CI packaging.


## Latest frontend verification — 9 December 2026

FE-UX-31 (Profile, Settings, Privacy and Reminders) is complete for automated CI acceptance on source commit `8a9576d41feef4961c45e0f7bcad53a1f001af6f`. Browser workflow [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294) passed 12/12 and produced responsive screenshot artifact `16197357612`. Backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327) passed 11/11. Android foundation [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296) passed 80/80 and uploaded debug APK artifact `16197848785` (59,667,011 bytes; SHA-256 `f84e2ebb1f0677e8dea0e8173446db571c650e6882e00246386fecc910a480d5`).

Frontend progress is **9/10**; FE-UX-32 — frontend-wide design consistency and release acceptance — is active. APK packaging is not physical-device approval: TalkBack, 200% font scale, native keyboard/Back, notification delivery, SQLite restart/lifecycle and privacy inspection remain open. Backend implementation remains paused at 11/50 (22%). See [the frontend tracker](Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md), [completion matrix](Docs/FRONTEND_COMPLETION_MATRIX.md) and [Android device acceptance runbook](Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md).
