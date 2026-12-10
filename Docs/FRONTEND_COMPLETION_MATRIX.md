# SpeakBuddy — Frontend Completion Matrix and Integration Handoff

**Updated:** 10 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Scope:** Android-first learner MVP only  
**Authority:** Parent Product & Engineering Documentation Pack, accepted ADRs and companion specifications.

> A route or preview screen is not evidence that its production learning engine, content, persistence, model or device behaviour is complete. This matrix separates built UI, demonstration interactions, unavailable dependencies and release gates.

## Current FE-UX-33 verification checkpoint — 10 December 2026

- Current app/test source checkpoint: f41590802418a0b58022e5dbd5864af104b3faaa.
- FE-UX-33A–33D are complete at source/automated-test scope; their physical Android checks remain open.
- FE-UX-33E route review for Settings home and all seven sections, Reminders, Privacy & Data and Pack Manager passed the learner-evidence/settings contract step in Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330. The verified scope is the currently implemented local feature set and labelled previews; it does not imply production audio, AI, cloud sync or pack installation.
- Backend regression workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400 passed all 47 registered suites.
- Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330 completed SUCCESS (82/82), including TypeScript, ESLint, all registered learner-flow/domain/UI regressions, Android/web bundles, Expo native project generation, speech-module autolinking, Gradle APK assembly and upload. Artifact speakbuddy-android-debug ID 16435259494 (59,666,348 bytes; archive SHA-256 fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f). App/test commit f41590802418a0b58022e5dbd5864af104b3faaa. Physical-device validation remains open.
- Source/test changes repaired compiler narrowing and test contracts; they did not change the UI product surface, persistence schema or offline-first architecture.
- Physical Android runtime, TalkBack, 200% font scale, process restart, reminder delivery and install/pack/device validation remain separate acceptance gates.

## 1. Architecture boundary

The approved MVP is Android-first and offline-first. Learner state is stored locally in SQLite; inference is intended to run on-device; content/model artifacts are delivered through static manifests and packs. The parent architecture does **not** define a conventional learner REST backend.

Do not silently add mandatory sign-up/login, cloud sync, cloud AI, audio/transcript upload, learner web parity, payments, an admin CMS or real-person voice rooms. The historical `UI-UX-Instructions.md` contains wider assumptions and proposals; where these conflict with the parent pack or accepted ADRs, the parent pack and ADRs take precedence.

## 2. Learner screen inventory

| Journey | Current routes | Current implementation | Production dependency / remaining work |
|---|---|---|---|
| First launch | `/welcome`, `/privacy`, `/onboarding` | Local welcome and privacy notice; approved five-question onboarding; draft answers persist and resume in SQLite. | Final reviewed privacy/legal wording, retention and consent decisions. |
| Diagnostic | `/diagnostic` | Assessment briefing and explicit deferral. No microphone prompt, placement result or CEFR score is fabricated. | Approved rubric, on-device capture/STT, confidence/evidence rules, interrupted-attempt recovery, evaluation set and device benchmarks. |
| Today | `/(tabs)/learn` | Reads saved daily-minute preference; deterministic sample next step and navigation to path/practice/words. | Real next-action and plan use case using validated local learning evidence and actual content availability. |
| Learning path / plan | `/path`, `/plan` | Fixed four-week sample outline with rationale and unavailable-content states. Not personalized. | Approved curriculum registry, assessment evidence, deterministic plan generation/adaptation and versioned content IDs. |
| Lessons | `/lesson/[lessonId]`, `/lesson/player/[lessonId]`, `/lesson/summary/[lessonId]` | Lesson detail and six activity previews: repeat, read-aloud, sentence completion, quick-fire Q&A, listen-and-pick and guided dialogue. Local SQLite stores preview attempt/activity position and completion events; sample text and choices remain temporary. Preview completion is not assessment evidence. | Reviewed content packs, production typed activity adapters, approved assessment/feedback rules, robust process-death recovery and Android migration/restart validation. |
| Speaking | `/practice/free-talk`, `/practice/role-play`, `/practice/session`, `/practice/summary`, `/practice/debate`, `/practice/group-discussion` | Free Talk and Role-play are authored scripted previews. Debate and Group Discussion have separately labelled text-only Phase 2 interface prototypes with sequential turns, pause/resume and sample summaries. No microphone, generated tutor response, saved transcript or proficiency score is connected. | Local VAD/STT/LLM/TTS adapters, tutor orchestration and safety, approved Phase 2 topics/content/rubrics, session policy and device tests. See PHASE_2_DECISION_REGISTER.md. |
| Grammar | `/practice/grammar` | Three authored sample questions, answer explanation and temporary state. | Reviewed curriculum question bank, content schema, accepted answers, localization and durable attempt semantics. |
| Listening | `/practice/listening` | Truthful unavailable state; no play control because no reviewed offline audio is bundled. | Licensed/reviewed audio and transcript/caption packs, offline playback, replay/slow-speech and accessibility validation. |
| Pronunciation | `/practice/pronunciation` | Readiness state for word-level checking; no mic request, capture or score. | Approved STT runtime, word timestamps/confidence, accepted Indian English variants, calibration and Tier L/Tier M device tests. Phoneme scoring is Phase 2. |
| Vocabulary | `/(tabs)/words`, `/word/[wordId]` | Searchable eight-word sample catalogue and detail/meaning/example/hint. | Core-3000 catalogue, word senses/forms, level tags, reviewed Hindi explanations, provenance/licensing and local index. |
| Vocabulary review | `/words/review` | Five-word sample journey: reveal meaning/example/hint and advance. No mastery or due dates are written. | Approved spaced-repetition algorithm, local review queue, outcomes, scheduling, interruption and deletion rules. |
| Progress | `/(tabs)/progress`, `/progress/skill/[skillId]` | Progress shows read-only local sample activity history and a local practice-consistency card. The streak ledger counts only required completed activities from approved versioned lessons; preview history, app opens and reminders are excluded. Weekly recovery is a separate, non-practice record. Six skill areas remain **NOT YET MEASURED**; streaks are not competency evidence. | Approved lesson-content registry must issue qualifying version IDs before practice days appear. Vocabulary/speaking event adapters are not yet wired. Android SQLite v4 migration/restart, timezone/DST and TalkBack/large-font acceptance remain open. |
| Privacy and local data | Settings → Privacy & Data | Versioned JSON export with on-screen count preview and native share sheet; destructive delete cancels local reminder before transactionally removing learner-owned profile, attempt, reminder and streak rows. | Android share-target behavior, cancellation/relaunch, full deletion/re-onboarding, rollback, TalkBack and 200% font scale remain device gates. Downloaded pack deletion is separate and not implemented. |
| Responsive shell | Five existing learner tabs; Words master/detail | Phones retain bottom navigation and the existing word-detail route. Windows ≥768dp use a left material rail; Words uses an in-place vocabulary list/detail workspace at ≥1024dp. Shared screens use a 960dp maximum width and 20/32dp gutters. | Other two-pane Path/lesson workspaces are a candidate in UI/UX spec §20.2 ("consider"), not an approved MVP requirement. Hinge-aware panes, split-screen resizing and physical tablet/foldable accessibility remain device acceptance. 
| Profile | `/(tabs)/me`, `/profile`, `/profile/edit`, Settings → Learning | Local profile summary plus a five-step edit flow for saved goal, optional detail, deadline, daily minutes, native language and self-reported comfort. Updates validate and write one existing row transactionally while preserving onboarding completion and diagnostic status. | Existing sample plan is not rebuilt; future approved planner needs a separate explicit rebuild action. Full CI and Android Back/save/cancel/TalkBack/large-text acceptance pending under AND-22. |
| Settings | `/settings`, `/settings/[section]` | Appearance provides persisted System/Dark/Light selection through a separate SQLite v5 app-preference row; Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage, About & Licenses remain available. System text scale and reduced-motion are read; unavailable capabilities are informational. | Native OS theme lifecycle/restart/TalkBack/large-font acceptance remains AND-23. Real local audio/caption/rate preferences when engines exist, approved privacy controls/legal copy/licences and pack deletion remain future work. |
| Daily reminder | `/reminders` | Opt-in local daily notification with saved time and permission status; app-generated taps open Learn. | Android/iOS permission, delivery/time accuracy, reboot/Doze, cancellation, tap routing and TalkBack acceptance on device. |
| Packs | `/packs` | Availability-only inventory; no install/delete controls. Runtime Lab remains separate. | Versioned signed manifest, exact hash/size/compatibility/licence metadata, allowlisted delivery, download/integrity verification and atomic install. |
| Developer QA | `/dev/native-storage-check`, `/dev/speech-capture-check` | Development-only synthetic SQLite and short PCM feasibility screens. | Real-device restart, permission, interruption, backgrounding, Tier L/Tier M audio and privacy checks. Keep these out of normal learner journeys. |

## 3. Shared design and interaction foundation

- Five approved tabs: Learn, Practice, Words, Progress and Me.
- Shared components: AppText, Screen, SectionHeader, OptionCard, PrimaryButton, ProgressBar, StatePanel, GlassCard and ProfileValueRow.
- Shared Screen reads top and bottom system insets, supports keyboard inset adjustment and persistent keyboard taps.
- AppText exposes heading semantics and system text scaling up to 200%.
- Buttons, options and section actions expose accessible roles/states and practical minimum touch dimensions.
- StatePanel supports loading, empty, error, offline and notice states with live/busy announcements.
- System-aware light/dark tokens and automated contrast tests cover base, raised, glass and glass-strong composites.
- Demo learning, practice, vocabulary and progress repositories are isolated from profile persistence; demo reads return defensive copies.

Automated contracts do not replace device visual QA, TalkBack, large-font or keyboard checks.

## 4. Current CI validation record

**Latest app/test commit:** `52a1351d516fd9136776598681da24a7f68c4824`  
**Android workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021  
**Browser workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698

[TESTED] Android workflow 47668675021 completed SUCCESS (78 steps): Expo Doctor, TypeScript, ESLint, all registered regressions, Android/web exports, Expo Prebuild, local speech-module autolinking, Gradle debug APK assembly and artifact upload. Artifact `speakbuddy-android-debug`, ID `15996204278`, 59,667,029 bytes, SHA-256 `70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd`, expires 13 December 2026 16:04:09 UTC. Browser workflow 47668615698 completed SUCCESS for the Debate/GD journeys, axe WCAG 2.2 A/AA, runtime and overflow checks; screenshot artifact 15995532854. Physical-device, TalkBack and native SQLite restart checks remain open.


## 5. Manual Android release gates

These gates remain open until actually run:

- [ ] Install and cold launch on representative Android hardware.
- [ ] Navigate every learner route; validate Android back behaviour and unavailable/deep-link states.
- [ ] TalkBack order, labels, selected states, headings, progress and loading/error announcements.
- [ ] 200% system font scale and display size; verify no clipping or hidden primary actions.
- [ ] Light/dark contrast on actual device surfaces.
- [ ] Reduced-motion, keyboard overlap, safe areas and input focus.
- [ ] SQLite force-stop/relaunch persistence, migrations and corrupt-database recovery.
- [ ] Offline, low-storage, permission-denied and background interruption flows.
- [ ] Native capture on real Tier L and Tier M devices: 16 kHz PCM, frame shape, stop/cleanup, denial and interruption.
- [ ] Network/privacy inspection proving no audio or transcript leakage.
- [ ] Content/model licences and legal/privacy release review.

## 6. Next integration layer

Screens must call typed application/domain use cases, not SQLite/native modules/network directly. Candidate services to implement from the specifications (not claims they already exist):

1. Profile/preferences repository and schema versioning.
2. Versioned curriculum/content repository and static manifest parser.
3. Diagnostic task repository, evidence model and validated on-device assessment adapter.
4. Deterministic plan generation/adaptation from approved curriculum and valid evidence.
5. Lesson attempt/checkpoint repository, activity adapters and idempotent completion. A local SQLite-backed preview-attempt repository and resume entry point now exist; production activity adapters and evidence semantics remain outstanding.
6. Core-3000 vocabulary repository and deterministic spaced-review scheduler.
7. Speech capture controller, VAD/STT/LLM/TTS adapters, tutor turn state machine and scripted fallback.
8. Local learning event history, evidence evaluator and explainable progress summaries.
9. Signed static pack manifest, downloader/integrity/atomic install and local notification scheduler when the required platform decisions are approved.

The MVP does not require a conventional remote learner REST API. The next engineering layer is local application/domain services, SQLite, static pack delivery and approved on-device inference. Change that architecture only through an explicit product decision.

## 7. Blocked and deferred work

- Production diagnostic, AI Talk and word-level pronunciation: blocked by runtime/model selection, licensing, evaluation and hardware gates.
- Core-3000 content, lesson library, listening audio and reviewed Hindi explanations: content-gated / not started.
- Lesson attempts: local preview lifecycle persistence and a Learn-dashboard resume affordance are implemented but awaiting CI/device validation; production activity adapters, assessed evidence, review scheduling, evidence-backed progress and adaptive plans remain outstanding.
- Local streak tracking and weekly recovery (BL-23 / FE-UX-11), local JSON export/deletion (BL-24 / FE-UX-12) and responsive navigation (BL-25 / FE-UX-13) are implemented in source; combined CI/APK verification is pending. Sample previews remain ineligible until approved lesson content is connected. Daily reminder (FE-UX-10 / BL-44) is TESTED in CI, with physical-device acceptance deferred.
- Remote auth, cloud sync, admin console, payments, learner web parity and human rooms: outside approved MVP.
- Tablet/foldable and iOS parity: deferred until Android phone MVP is validated.

## 8. Definition of production-integrated

A route is production-integrated only when approved behaviour and typed data contracts, real repository/use-case integration, required loading/empty/error/offline/permission states, persistence/migration/restart tests, accessibility and manual device gates, privacy/security and content/licence gates are complete. A preview, successful JS export or debug APK alone does not satisfy this definition.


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


## FE-UX-03 learner experience visual refinement — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Today presents the sample next step as the primary action, displays the actual saved daily goal, links to the fixed sample Path and exposes practice shortcuts. The zero-percent sample progress bar was removed so no unearned learner-progress signal is displayed.
- [IMPLEMENTED — NOT VERIFIED] Path uses source-backed four-week/week/lesson data, connected sequence markers and explicit content availability states. Only the included sample lesson exposes an open action.
- [IMPLEMENTED — NOT VERIFIED] Plan overview stays a fixed demonstration outline and shows weekly topic counts/rationales without a personalized plan claim.
- [IMPLEMENTED — NOT VERIFIED] Lesson detail/player/summary present the six activity patterns with temporary input and truthful speech/AI boundaries; summary records no learner outcome.
- [TESTED] CI run 47341654669 passed TypeScript, ESLint, learner-experience contract, all regression suites, route/accessibility/layout/contrast, application-boundary and design-system checks, plus Android/web JS exports.
- [IN PROGRESS] Android SDK/native toolchain installation; native build and APK artifact steps remain to be confirmed.
- [BLOCKED] Device visual/accessibility and physical Android lifecycle checks remain open until the product owner makes the device environment available.


## FE-UX-04 and FE-UX-05 visual implementation status — 4 December 2026

- FE-UX-04 practice screens have a source-level visual refinement and a new route/content/privacy contract test. Workflow 47343516014 passed TypeScript, ESLint, that test, all existing regression suites, Android/web JS exports, Expo Prebuild and native speech-module autolinking; APK assembly remains in progress.
- FE-UX-05 source work is implemented on this branch: Words, Review, Progress, skill detail, Me, Profile and Settings use the refined shared presentation hierarchy.
- FE-UX-05 preserves the sample vocabulary/review boundary, evidence-first “not yet measured” status, read-only device-local profile, Android system-derived accessibility values and informational-only unavailable settings.
- Combined workflow 47345313357 passed all source/regression/Android-web export/Prebuild/autolinking gates; Gradle APK assembly remains active. See `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md` for manual device sign-off.


## FE-UX-05 — Vocabulary, Progress, Profile and Settings visual refinement — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Words screen retains the sample bank (not Core-3000) and uses clearer search/list/review hierarchy. Word detail exposes authored meaning, example and hint; unavailable pronunciation/review features remain informational.
- [IMPLEMENTED — NOT VERIFIED] Five-word review remains transient screen state and records no mastery, retention, review date or due queue.
- [IMPLEMENTED — NOT VERIFIED] Progress/skill screens continue to show “NOT YET MEASURED” until valid evidence and deterministic evaluation are available.
- [IMPLEMENTED — NOT VERIFIED] Me/Profile use local onboarding values and remain read-only. Settings sections retain actual Android font-scale/reduced-motion values; unavailable controls remain informational.
- [TESTED] Combined CI run 47345313357 passed the new learner evidence/profile/settings contract, all previous FE-UX contract tests and full regression/route/accessibility/layout/contrast test groups, plus Android/web JS exports and native Prebuild/autolinking.
- [IN PROGRESS] APK assembly remains the final CI step. [BLOCKED] Device visual/accessibility and lifecycle validation remain open.

## Current automated verification and source queue — 4 December 2026

- Workflow 47345313357 completed successfully on code commit 999ce5a3085cf6abfcc63e4a1957d6ffead07640.
- TypeScript, ESLint, FE-UX-01–05 contracts, root regressions, accessibility/layout, application boundary, route registry, contrast, Android/web exports, Expo Prebuild, native autolinking and Gradle APK assembly passed.
- Artifact speakbuddy-android-debug (58,903,665 bytes) was uploaded.
- Device installation, TalkBack, large fonts, visual checks, SQLite restart, PCM hardware and privacy network checks are deferred in Docs/ANDROID_STUDIO_DEFERRED_WORK.md.
- FE-12 is a policy-injected domain scheduler with no production interval values. It is not connected to the current sample UI or SQLite.

## 9. Latest FE-17 persistence and FE-18 frontend interaction status — 5 December 2026

- FE-17: learner onboarding profile answers and completion marker are now written in one transaction. Corrected CI workflow 47482054920 passed and uploaded the Android debug APK. Native SQLite interruption/restart QA remains deferred.
- FE-18 (active): lesson player interaction state machine for the six existing sample activity types. Work is limited to in-memory preview behavior, accessible feedback and deterministic retry/advance transitions.
- FE-18 does not turn the lesson player into a production learning engine. Reviewed lesson content, microphone/audio runtime, AI tutor, durable attempts, assessment and progress remain separate dependencies.


## 9. FE-18 lesson player preview verification — 5 December 2026

- FE-18's six-activity in-memory interaction state machine and player wiring are implemented and automated-test verified.
- Workflow `47488696511` passed TypeScript, ESLint, dedicated lesson preview state-machine tests, learning-experience UI contract tests, all configured regression suites, Android/web exports, Expo Prebuild, native audio-module autolinking, Gradle APK assembly and artifact upload.
- Artifact: `speakbuddy-android-debug`, 58,903,658 bytes; SHA-256 `1ed2b99e983c3a2244c66107f66c3477c31e03c7c9641c8c9b455145fb1f1980`; expires 12 December 2026.
- This verifies source contracts and native packaging only. It does not verify installation, runtime behavior, device accessibility, audio capture or production learning integration.
- Android install, TalkBack, 200% font scale, keyboard/Back, visual review, SQLite lifecycle and Tier L/Tier M capture checks remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


## 10. FE-19 — local lesson-attempt integration — 5 December 2026

- [IMPLEMENTED — NOT VERIFIED] SQLite schema v2 stores local lesson-attempt snapshots and append-only lifecycle events.
- [IMPLEMENTED — NOT VERIFIED] `src/data/lessonAttemptRepository.ts` exposes a transactional repository; duplicate event delivery is idempotent and persisted fields are allowlisted.
- [IMPLEMENTED — NOT VERIFIED] `src/application/lessonAttempt.ts` opens/resumes the six-activity sample attempt and records activity/attempt lifecycle transitions.
- [IMPLEMENTED — NOT VERIFIED] The lesson player restores its saved activity position on re-entry. Text responses and selected choices remain transient and are not persisted.
- [OPEN] Focused repository/application tests and full CI workflow 47492289247 are pending final outcome.
- [DEFERRED] Android SQLite migration, force-stop/relaunch and interruption acceptance remain AND-06/AND-07.
- Boundary: this only persists sample preview navigation/completion. It does not create assessment evidence, competency evidence, scores, mastery or CEFR placement.

## 11. FE-19/FE-20 lesson persistence and resume entry point — 5 December 2026

- [IMPLEMENTED — NOT VERIFIED] FE-19 persists sample lesson attempt/activity lifecycle snapshots and events in local SQLite; the player restores its active activity.
- [IMPLEMENTED — NOT VERIFIED] Activity transitions validate the saved sequence. Application regression tests cover stale definitions, invalid ordering and process interruption between completion/start events.
- [IMPLEMENTED — NOT VERIFIED] FE-20 adds a read-only resumable-preview query and a Learn dashboard Continue card showing the current activity and completed count.
- [IMPLEMENTED — NOT VERIFIED] Dashboard and application tests verify the resume card contract and ensure the summary contains labels/counts only, not learner responses.
- Workflow 47493170277 is validating the corrected test harness and these changes; verify its final result before marking either slice tested.
- Native SQLite migration, force-stop/relaunch, corruption and lifecycle checks remain deferred under AND-06/AND-07.
- Product boundary: sample completion remains navigation state only, not assessment evidence, competency evidence, score, mastery or CEFR placement.

## 12. FE-21 explicit sample-attempt abandonment — 5 December 2026

- [IMPLEMENTED — NOT VERIFIED] The application layer exposes an explicit abandonment operation for supported active/interrupted preview attempts.
- [IMPLEMENTED — NOT VERIFIED] The player asks for confirmation before ending an attempt; cancel leaves the learner in the current activity.
- [IMPLEMENTED — NOT VERIFIED] Abandoned attempts become terminal and are excluded from resumable attempts. Reopening the lesson creates a new attempt instead of resuming the abandoned one.
- [IMPLEMENTED — NOT VERIFIED] Regression coverage includes active/interrupted abandonment, repeat abandonment rejection, completed-attempt protection, fresh attempt creation and the UI confirmation contract.
- Workflow `47493791899` is validating the current source. TypeScript, ESLint, FE-19/FE-20/FE-21 application tests and all configured regression suites have passed; Android/web exports and APK assembly remain in progress.
- Physical SQLite process-restart and migration checks remain deferred in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

## FE-22 — sample activity history

The Progress tab reads an eight-item local history window and displays preview lifecycle state, lesson/activity labels, completed/total activity counts and last activity date. It deliberately does not expose answer text, transcript/audio, event receipts, assessment evidence, mastery, scores or CEFR placement. Android force-stop/relaunch remains an AND-06 device-only gate.

FE-22 status: TESTED at source/automated-CI level by workflow `47497933446`. Artifact `speakbuddy-android-debug` (ID `15923658999`) is available until 12 December 2026. Physical device acceptance remains open.


## FE-24 — persisted lesson-attempt snapshot validation (5 December 2026)

- [IMPLEMENTED — NOT VERIFIED] Added strict exact-shape validation for schema-v2 attempt snapshots, including nested activities, IDs, statuses, timestamps and event receipts.
- [IMPLEMENTED — NOT VERIFIED] Validator replays receipt fingerprints through the existing lifecycle reducer and compares the final reconstructed snapshot.
- [IMPLEMENTED — NOT VERIFIED] All repository read paths map malformed persisted state to safe DATABASE_CORRUPT errors without deleting or resetting the row.
- [TESTED] Workflow 47522196911 passed TypeScript, ESLint, configured regression tests (including FE-24 repository tests), Android/web JavaScript exports, Expo Prebuild and native autolinking.
- [IN PROGRESS] Gradle APK assembly and artifact upload.


## FE-24 — persisted lesson-attempt snapshot validation closeout

- [TESTED] Workflow `47522196911` completed successfully, including repository tests, TypeScript, ESLint, full configured regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
- [TESTED] Artifact `speakbuddy-android-debug`, ID `15934491435`, 58,903,660 bytes; SHA-256 `67d8fa9c9ba66f7dc3929fe6279807f90a617670b51c6ad2b51dfe8374d60313`.
- [DEFERRED] Real-device SQLite corruption and force-stop/restart acceptance remain open.

## FE-25 — safe async-resource errors and corruption-aware Progress

- [IMPLEMENTED — NOT VERIFIED] Async-resource failures now preserve only immutable, copied ApplicationError envelopes accepted by the runtime guard; raw Error instances and unknown rejection values are redacted.
- [IMPLEMENTED — NOT VERIFIED] Progress suppresses Retry for DATABASE_CORRUPT and other typed non-retryable errors; unknown and explicitly retryable errors retain Retry.
- [IMPLEMENTED — NOT VERIFIED] Focused regression suite added and registered in Android foundation CI.
- [IN PROGRESS] Workflow `47524747556` is the complete verification gate; do not claim TESTED until APK upload succeeds.


## FE-25 — safe async-resource errors and corruption-aware Progress

- [TESTED] Safe error normalizer copies/freezes only validated allowlisted ApplicationError fields; raw Error and arbitrary rejection values are not retained.
- [TESTED] Progress hides Retry for DATABASE_CORRUPT and typed non-retryable failures; unknown and explicitly retryable errors retain Retry.
- [TESTED] Focused FE-25 regression suite is registered in package scripts and Android foundation CI.
- [TESTED] Workflow `47524747556` completed SUCCESS, including regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
- [TESTED] Artifact `speakbuddy-android-debug`, ID `15935213691`, 58,903,664 bytes; SHA-256 `aaa0c7439d461b1dcc5c63ffafd33fe46ce074d9583f0ec689b76aefb7de9ea2`.
- [DEFERRED] Physical-device corruption/restart and accessibility acceptance remain open.


## FE-UX-06 — Practice skill routes and Pack Manager frontend continuation

**Status:** IN PROGRESS on `feat/android-frontend-foundation`.

The next visual/interaction completion slice covers:
- Grammar in Use: a clearer three-question preview progression, selected/checked feedback and finish state, without durable progress or proficiency claims.
- Listening: a useful unavailable/readiness screen that explains the missing reviewed audio/caption pack and routes to Pack Manager without a fake play action.
- Pronunciation: a clear word-level readiness screen explaining the required recognition evidence while preserving the accent-respectful product voice and avoiding microphone/score controls.
- Pack Manager: a clearer distinction between bundled sample content, production packs not integrated, and blocked release prerequisites; no fictitious install/download lifecycle.

Required: focused route contract tests, TypeScript, ESLint, configured regression suites and a complete Android foundation workflow. Device visual/TalkBack/font-scale acceptance remains separately deferred.


## FE-UX-06 — Practice skill routes and Pack Manager (verified 5 December 2026)

- [TESTED] Grammar now has a clear three-question sample progression, accessible choice selection, sample feedback and finish state; no learning score or mastery is written.
- [TESTED] Listening and Pronunciation are clear readiness states with missing dependencies explained; no fake audio, microphone or score controls.
- [TESTED] Pack Manager distinguishes bundled sample content, production lessons not integrated and blocked speech/AI packs; no fictitious install/download actions.
- [TESTED] Workflow `47528920172` completed SUCCESS with all configured regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
- [TESTED] Artifact `speakbuddy-android-debug`, ID `15937061430`, 58,903,664 bytes; SHA-256 `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`.
- [DEFERRED] Visual, TalkBack, large-font and keyboard acceptance remain physical-device gates.

## FE-UX-07 — Welcome, Privacy, Onboarding and Diagnostic (verified 5 December 2026)

- [IMPLEMENTED — NOT VERIFIED] Welcome has a clear product proposition and accessible expandable explainer.
- [IMPLEMENTED — NOT VERIFIED] Privacy notice distinguishes current local SQLite behaviour from planned speech features and can be revisited from Settings.
- [IMPLEMENTED — NOT VERIFIED] Onboarding retains exactly five approved answers, restores saved drafts, provides progress/validation and accessible answer selection.
- [IMPLEMENTED — NOT VERIFIED] Diagnostic remains a briefing/deferral; no microphone access, recording or placement score is introduced.
- [TESTED] Focused first-launch contract, TypeScript, ESLint and configured regression suites passed in attempt `47540374098`.
- [TESTED] Workflow 47543376464 completed SUCCESS through Gradle APK assembly and artifact upload; artifact 15943411074. Device acceptance remains deferred.

## FE-UX-08 — Android hardware-Back and lesson pause/exit (verified 5 December 2026)

- [IMPLEMENTED — NOT VERIFIED] Android Back on Practice, Words, Progress and Me tab roots returns to Learn; Learn uses a two-press exit confirmation hint.
- [IMPLEMENTED — NOT VERIFIED] Nested/non-tab routes delegate to normal Expo Router navigation.
- [IMPLEMENTED — NOT VERIFIED] Back during an active lesson opens Keep learning / Save and exit / End attempt. Save and exit preserves the resumable attempt; explicit End attempt uses the existing abandonment use case.
- [IMPLEMENTED — NOT VERIFIED] Focused pure decision and UI contract tests are registered in Android foundation CI.
- [TESTED] Workflow 47543376464 passed the full TypeScript/ESLint/regression/native build and uploaded artifact 15943411074. Physical Back/Alert acceptance remains deferred.


## FE-UX-09 — Protected learner routes and safe deep-link continuation (verified 5 December 2026)

- [IMPLEMENTED — NOT VERIFIED] Added a pure learner-route access policy for public entry, onboarding, diagnostic and protected learner paths.
- [IMPLEMENTED — NOT VERIFIED] Root navigation reads the existing local profile and blocks protected routes until onboarding is complete and the diagnostic has been deferred.
- [IMPLEMENTED — NOT VERIFIED] A strict same-app return allowlist accepts known learner destinations and rejects external URLs, scheme-relative URLs, path traversal, encoded separators, query/hash injection, setup/privacy routes and development-only routes.
- [IMPLEMENTED — NOT VERIFIED] Valid deep links are retained through Welcome, Privacy, Onboarding and Diagnostic, then resumed after setup.
- [TESTED] Added `test:learner-route-access` and expanded the first-launch contract to cover route preservation.
- [TESTED] Workflow 47543376464 passed TypeScript, ESLint, configured regressions, Android/web exports, Prebuild, native autolinking, APK assembly and artifact upload; artifact 15943411074.
- [DEFERRED] Physical deep-link cold-start, process restart, TalkBack and Android Back acceptance remain device checks.


## FE-UX-07 / FE-UX-08 / FE-UX-09 combined verification — 5 December 2026

- [TESTED] Source head `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`; workflow [47543376464](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47543376464) completed SUCCESS.
- [TESTED] TypeScript, ESLint, all configured regressions (including first-launch, Android Back and learner route-access/deep-link suites), Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle Android debug APK assembly and upload passed.
- [TESTED] Artifact `speakbuddy-android-debug`, ID `15943411074`, 58,903,660 bytes; archive SHA-256 `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`; expires 12 December 2026 at 16:53:51 UTC.
- [DEFERRED] Physical-device first-launch, deep-link cold-start, hardware-Back/Alert, TalkBack, 200% font scale, keyboard/safe-area and lifecycle/restart checks remain outstanding.


## FE-UX-10 — Local daily reminder source status

- [IMPLEMENTED — NOT VERIFIED] Protected `/reminders` route is exposed from Settings → Learning. It defaults off at 7:00 PM and supports 15-minute time adjustment.
- [IMPLEMENTED — NOT VERIFIED] SQLite schema v3 stores only enabled/time/notification identifier. Runtime validation rejects malformed state without mutation.
- [IMPLEMENTED — NOT VERIFIED] Permission is requested only after the learner enables the reminder; Android channel creation happens before the request, and denied permission keeps the reminder off.
- [IMPLEMENTED — NOT VERIFIED] Time replacement is schedule-first/save-second/cancel-old-last; failed persistence cancels the new schedule. Disable cancels the recorded notification.
- [IMPLEMENTED — NOT VERIFIED] App-generated notification taps route to Learn. No push token, cloud service, account, analytics or learner activity upload is included.
- [TESTED] Workflow `47547477986` has passed TypeScript and the focused reminder test suite; full CI/APK verification remains in progress.
- [DEFERRED] Device permission/delivery, wall-clock accuracy, reboot/Doze, process restart, cancellation, tap routing and TalkBack.
- Earlier 'streak not started' notes in this matrix are superseded by FE-UX-11/ADR-003 and the current integration checkpoint.


## FE-UX-10 — Local daily practice reminder (verified 6 December 2026)

- [TESTED] Reminder domain/time rules, strict schema-v3 local settings validation, non-destructive corruption handling, schedule/permission orchestration, update rollback and disable cancellation have focused regression coverage.
- [TESTED] Settings → Learning exposes the protected reminder experience. Permission is requested only on explicit enable; default state is off; notifications are local only; notification taps navigate to Learn.
- [TESTED] Workflow 47547477986 on `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6` passed all 65 numbered CI steps, including full configured regressions, TypeScript, ESLint, Android/web exports, Prebuild, native autolinking, APK assembly and upload.
- [TESTED] Artifact `speakbuddy-android-debug`, ID `15945285473`, 59,667,020 bytes; SHA-256 `5154aea226523b703c6225ca68ad458a210fcb04e510eb780a3a028a2402c708`; expires 12 December 2026 at 17:43:13 UTC.
- [DEFERRED] Physical Android permission, delivery/timezone, cancellation, reboot/Doze, restart, notification tap and accessibility checks remain AND-18a–AND-18g.


## FE-UX-11 local streak integration checkpoint — 6 December 2026

- [IMPLEMENTED — NOT VERIFIED] SQLite v4 adds `streak_activity_events` and `streak_rest_days`; the repository validates persisted rows and uses an ISO-week unique constraint for recovery.
- [IMPLEMENTED — NOT VERIFIED] The accepted lesson-attempt transaction records only completed required activities from lesson versions in the `approved:` namespace; `preview-v1` remains excluded.
- [IMPLEMENTED — NOT VERIFIED] Progress shows current/longest consistency with practice days and protected recovery days separately. No skill competency or CEFR claims are generated.
- [IMPLEMENTED — NOT VERIFIED] Local date/time-zone capture, idempotence, week boundaries, recovery eligibility, no-chaining and no-activity cases have dedicated tests registered in Android foundation CI.
- Workflow [47622517669](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47622517669) is the verification run for source checkpoint `bde70590e9b6803fce5ed16ff83deff242300706`; check its final conclusion before marking this work TESTED.
- [DEFERRED] Android migration/restart, timezone/DST, recovery claim, TalkBack and large-font checks are tracked under AND-19a–AND-19f. APK compilation does not replace device testing.


## FE-UX-11 / FE-UX-12 / FE-UX-13 integration state — 6 December 2026

- FE-UX-11 local practice streak uses SQLite v4, accepted completion events from approved lesson versions and a non-chained weekly recovery. Full CI is pending; preview lessons remain excluded.
- FE-UX-12 local JSON export/deletion is implemented in source with allowlisting, a bounded share payload, explicit confirmation and transactional learner-row deletion. Full CI/device acceptance pending.
- FE-UX-13 responsive navigation adapts from bottom tabs to a left rail at 768dp, with bounded reading width and landscape enabled. Full CI/device acceptance pending; master-detail composition is not included.
- Latest combined source branch commit at this checkpoint: `7908cd71677efc01f4bb7dbb4d9b0921b8b56070`. Workflow 47624158725 is the verification run; check its final result before marking any of these tasks TESTED.
- Physical Android acceptance remains separate under AND-18, AND-19 and AND-20/21; APK packaging does not establish device behavior.


## FE-UX-14 profile editing checkpoint — 6 December 2026

- [IMPLEMENTED — NOT VERIFIED] Profile and Settings → Learning expose the dedicated `/profile/edit` route.
- [IMPLEMENTED — NOT VERIFIED] The five-step form loads persisted values, validates them and keeps changes local until Save.
- [IMPLEMENTED — NOT VERIFIED] Repository update uses one SQLite transaction and preserves onboarding completion, completion timestamp, diagnostic status and profile creation timestamp.
- [DECIDED] No automatic plan rebuild, diagnostic rerun, CEFR placement or mastery change occurs when preferences are saved.
- [IMPLEMENTED — NOT VERIFIED] Transaction/rollback, invalid-input, incomplete-profile, route and copy contracts are registered in `test:profile-editing` and `test:profile-editing-ui`.
- [DEFERRED] Android save/reopen, cancel/back, Settings return route, TalkBack and 200% text-scale acceptance are tracked under AND-22a–AND-22f.


## FE-UX-15 responsive vocabulary master/detail checkpoint — 6 December 2026

- [IMPLEMENTED — NOT VERIFIED] Words uses a master/detail workspace at 1024dp and wider, with selected list item and meaning/example/hint detail panel.
- [IMPLEMENTED — NOT VERIFIED] Narrow windows retain the existing route-based phone detail screen.
- [IMPLEMENTED — NOT VERIFIED] Search filtering, empty state, accessible selected state and deep route from the detail pane are preserved.
- [IMPLEMENTED — NOT VERIFIED] The responsive-layout suite covers the 1023/1024dp boundary, invalid width and route integration.
- [DEFERRED] Physical phone/tablet/foldable, split-screen, TalkBack and 200% font verification remains under AND-21d–AND-21e.



## Profile preference browser E2E coverage — 6 December 2026

- [IMPLEMENTED — NOT VERIFIED] A Playwright journey verifies onboarding persistence, diagnostic deferral, profile loading, edits to all five saved preferences, save/return, preserved diagnostic state and cancel-without-save.
- [IMPLEMENTED — NOT VERIFIED] The browser journey runs at phone and wide-window sizes and captures profile editor/summary screenshots with overflow and runtime-error checks.
- [DEFERRED] Physical Android persistence, keyboard, navigation, TalkBack and large-font acceptance remains AND-22a–AND-22f. The web flow does not replace device acceptance.


## FE-UX-11 through FE-UX-15 combined verification — 6 December 2026

- [TESTED — CI] Branch head `6ef917367e80e6e62f4523f945af4458fa145bf1` passed Android workflow [47629933249](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933249), including Expo Doctor, TypeScript, ESLint, all registered regressions, Android/web exports, Prebuild, native speech module autolinking, Gradle APK assembly and upload.
- [TESTED — CI] Android debug artifact `15979602894`, 59,667,029 bytes. The artifact is a debug build, not a production release.
- [TESTED — BROWSER] Playwright workflow [47629933155](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933155) passed the DB-independent Welcome/Privacy journey, accessible control checks, no-horizontal-overflow checks at phone/tablet/desktop sizes and screenshot upload. Artifact `15979287647`.
- [TESTED — CI] FE-UX-11 local streak/recovery, FE-UX-12 privacy export/deletion, FE-UX-13 responsive navigation, FE-UX-14 profile preference editing and FE-UX-15 vocabulary master/detail all pass their registered automated suites.
- [DEFERRED — DEVICE] AND-19, AND-20, AND-21 and AND-22 remain open for real Android migration/restart, notifications, share/delete, resizing, keyboard, TalkBack and large-font acceptance.
- [NOT IMPLEMENTED / GATED] Production curriculum, diagnostic placement, STT/TTS/VAD/LLM inference, phoneme scoring, production adaptive planning, Phase 2 Debate/Group Discussion and iOS are not included in this CI result.


## Automated accessibility audit — 6 December 2026

- [TESTED — BROWSER] axe-core scans cover WCAG 2.0 A/AA, WCAG 2.1 A/AA and WCAG 2.2 AA on Welcome at 360/768/1280px and expanded Privacy at 390/1280px.
- [TESTED — BROWSER] Browser workflow 47635194308 passed, including responsive overflow/runtime checks and screenshot artifact 15980893471.
- [TESTED — SOURCE] Light-theme gold and tertiary text tokens were corrected for the nested Privacy card composite; the design-token regression explicitly covers both colours against the observed #DFDCD8 surface.
- [LIMITED SCOPE] This audit does not scan every learner route and does not test persisted web SQLite.
- [DEFERRED — DEVICE] Android TalkBack, 200% font scale, keyboard/focus behavior, reduced motion and physical-device accessibility remain open acceptance gates.

## FE-UX-16 shared accessibility regression coverage — 6 December 2026

- [TESTED — BROWSER] Expanded Welcome explainer states are scanned by axe at 360/768/1280px; expanded Privacy remains scanned at 390/1280px. Workflow 47637106329 completed SUCCESS.
- [TESTED — SOURCE SUITE] Component contract checks cover AppText, PrimaryButton, OptionCard, ProgressBar, StatePanel, Screen, 48dp shared button targets and all five learner tab accessibility labels. The focused step passed in Android workflow 47637173411.
- [IN PROGRESS — CI] The Android workflow's native APK assembly/upload is the remaining gate at the time of this update.
- [LIMITED SCOPE] Browser axe coverage is Welcome/Privacy only; shared-component source contracts are not an app-wide screen audit.
- [DEFERRED — DEVICE] Android TalkBack, focus order, 200% font scale, keyboard interaction, reduced motion and physical-device acceptance remain open.

## FE-UX-17 — First-launch, route continuity and profile refresh — 6 December 2026

- [TESTED — BROWSER] Workflow 47658076938 passed Expo web export and the Playwright learner E2E journey: Welcome, Privacy, five onboarding answers, diagnostic deferral, Learn, all five tabs, Profile read, preference save/return and cancel-without-save. Screenshot artifact 15991590588.
- [TESTED — CI STEPS] NativeWind class dark-mode contract and executable SQLite schema migration test passed in Android workflow 47658089787. TypeScript, ESLint, registered regressions, Android/web exports, Prebuild and native-module autolinking also passed.
- [IN PROGRESS — ANDROID] Gradle debug APK assembly in workflow 47658089787 is the remaining native CI gate at this update.
- [DEFERRED — DEVICE] Android persisted database migration/restart, hardware Back, TalkBack, 200% font scaling, keyboard/focus and device lifecycle acceptance remain open under AND-18–AND-22.
- [LIMITED SCOPE] Browser E2E is one browser session. It does not replace native Android process-restart validation. Axe screen scans remain bounded to Welcome/Privacy and learner-tab states checked in the smoke workflow; this is not an app-wide WCAG certification.

## FE-UX-18 — Device-local appearance preference — 6 December 2026

- [IMPLEMENTED] Settings → Appearance exposes System, Dark and Light as an accessible radio group; the selected value is applied by the root NativeWind appearance provider.
- [IMPLEMENTED] SQLite schema v5 persists the allowlisted choice in `local_appearance_settings`, separate from learner progress/profile data. First install defaults to System.
- [TESTED — SOURCE] The registered appearance-settings regression checks the v5 migration, allowed writes/readback, invalid enum rejection, provider mounting and Settings contracts.
- [TESTED — BROWSER] Workflow 47660590725 passed the integrated learner journey with Dark/Light/System selection, checked-state updates, System reload persistence, axe checks and overflow checks. Screenshot artifact 15992193885.
- [IN PROGRESS — ANDROID CI] Workflow 47660609731 is still completing Gradle APK assembly and artifact upload; record only its final result.
- [DEFERRED — DEVICE] System theme changes, override behavior, force-stop/restart, TalkBack and 200% font-scale validation remain AND-23.

## FE-UX-19 — Rendered route-level accessibility coverage — 6 December 2026

- Existing route inventory/source review identified secondary routes that did not all receive rendered axe and overflow checks even though they were represented in route definitions and local component contracts.
- [IMPLEMENTED — NOT VERIFIED] The browser smoke now iterates 23 existing learner routes at 390×844 after local onboarding, runs axe WCAG 2.2 A/AA and checks horizontal overflow. Wide checks at 768×1024 and 1280×900 cover Path, Lesson Player, Grammar, Words, Progress and Learning Settings.
- [TESTED — BROWSER] Workflow 47663160930 completed SUCCESS on commit 8e5dcb12806f8772744ebc1691c58f190b8236af. All 23 phone routes and selected wide routes passed axe WCAG 2.2 A/AA, runtime-error and horizontal-overflow checks; artifact 15992952661.
- [IN PROGRESS — ANDROID CI] Workflow 47663164954 passed registered regression tests and bundle exports and is at Gradle debug APK assembly on source/test commit 6721be76acaa3602e619a1b83de497656a797a22.
- Route-level results are not available until the browser workflow finishes. No claim of app-wide WCAG conformance is made.
- Physical Android TalkBack, hardware Back, keyboard, 200% font scale, tablet/foldable and device lifecycle checks remain separate.

### FE-UX-19 first audit findings — 6 December 2026

- Role-play: a small light-violet label failed axe contrast at 4.29:1 on #DFDCD8. The shared light-violet token is now #5F4CC8, yielding 4.58:1 on the observed surface; the theme contrast contract includes the nested surface.
- Grammar: answer options rendered through OptionCard exposed radio/selected semantics but lacked explicit aria-checked. OptionCard now exposes aria-checked and checked + selected + disabled accessibility state; the source contract requires both.
- Subsequent scans also found Daily Reminder switch `aria-checked` missing and Pack Manager success text at 4.19:1 on the nested light surface. Added the explicit switch state and changed light success from #117547 to #0F6B41 (approximately 4.80:1). Browser workflow 47663160930 then passed the full 23-route and selected wide-route matrix; workflow 47664391334 additionally passed the Grammar radio state interaction.

- Pack Manager success-label contrast and Daily Reminder switch checked-state defects were corrected after earlier route runs. The final route-matrix run is green; no axe rule was disabled.

### FE-UX-19 interaction verification — Grammar radio group

- [TESTED — BROWSER] Workflow 47664391334 completed SUCCESS (12/12 steps) on commit `eaa2927443227e57978df932e56d412cf6d5406b`. All three Grammar radios began unchecked; selecting option two changed the state to `false/true/false`; exactly one checked radio was exposed. The full route matrix also passed. Artifact 15994166968.
- [IN PROGRESS — ANDROID CI] Workflow 47664391305 is the current native build gate; the prior 47663164954 was cancelled before APK upload.


## 9. Phase 2 Debate and Group Discussion UI prototype — 6 December 2026

| Journey | Current routes | Current implementation | Remaining production work |
|---|---|---|---|
| Debate preview | /practice/debate | Overview, briefing, three sequential scripted turns, pause/resume and summary; one simulated opponent. All learner responses are temporary and cleared between turns. | Separate Phase 2 authorization; approved B1 access policy, teacher-reviewed topics/content and licensing, on-device VAD/STT/LLM/TTS, safety, feedback rubric, session data/recovery policy and device acceptance. |
| Group Discussion preview | /practice/group-discussion | Overview, briefing, three sequential scripted discussion roles, learner contributions, pause/resume and summary. Participants are explicitly simulated, never represented as real people. | Same Phase 2 gates; approved facilitator/turn policy, reviewed topics and content, measured on-device speech stack, text fallback parity, feedback rubric and device acceptance. |

The two routes are text-only UI prototypes. No AI generation, microphone/audio, captions, transcript persistence, network upload, progress write, assessment score or CEFR change is connected. The visible topics and scripts are illustrative, not reviewed release content. Refer to PHASE_2_DECISION_REGISTER.md for the unresolved approvals and runtime gates.

[TESTED — BROWSER] Workflow 47668615698 passed both journeys end-to-end with route accessibility, runtime and overflow checks. Artifact speakbuddy-web-ui-smoke, ID 15995532854.

[IN PROGRESS — ANDROID CI] Workflow 47668675021 passed the Phase 2 state tests, learner route-access/return-path tests, route registry, all configured regression suites, TypeScript/ESLint and Android/web JS exports. Native SDK/Gradle APK assembly and artifact upload remain to be verified.


## Consolidated automated frontend verification — 6 December 2026

- Android workflow [47668675021](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021) completed SUCCESS (78 steps) on app/test commit `52a1351d516fd9136776598681da24a7f68c4824`. The registered test suite, TypeScript, ESLint, Android/web exports, Expo Prebuild, local speech-module autolinking, Gradle APK assembly and artifact upload all passed.
- APK artifact `speakbuddy-android-debug`: ID `15996204278`, 59,667,029 bytes, SHA-256 `70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd`, expiry 13 December 2026 16:04:09 UTC.
- Browser workflow [47668615698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698) completed SUCCESS for both Debate and Group Discussion route journeys, accessibility, runtime and overflow. Artifact `speakbuddy-web-ui-smoke`, ID `15995532854`, 2,756,555 bytes.
- FE-UX-16–FE-UX-20 and BL-47–BL-51 are TESTED at browser/source/CI scope. Android device acceptance AND-01–AND-23 and production content/model/assessment/legal gates remain separate and open.


## FE-UX-21 — Full responsive route matrix — 6 December 2026

- [TESTED — BROWSER] Workflow [47673221408](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221408) completed SUCCESS (12/12 workflow steps) on source/test commit `bd2dfd4386aa246606cd4dfca7bac2013edd9284`.
- All 25 registered learner routes passed at four viewport sizes: 360×800, 390×844, 768×1024 and 1280×900 — 100 route/viewport combinations.
- Each route/viewport check ran axe WCAG 2.2 A/AA, horizontal document/body overflow checks and runtime-error detection. Existing onboarding/profile/appearance/Grammar/Debate/GD interactive tests remain in the same workflow. No axe rules were disabled and no UI defect was reproduced in this matrix.
- Screenshot artifact `speakbuddy-web-ui-smoke`, ID `15997474099`, 2,756,600 bytes, SHA-256 `6c523028329f6d022de0e8303c08cafc0cbea2c6da2c8618a9facd0e89ea4b86`, expires 13 December 2026 16:31:36 UTC.
- [DEFERRED — DEVICE] This remains browser viewport coverage only. AND-01–AND-23 physical Android, TalkBack, 200% font scale, split-screen/foldable, keyboard and lifecycle acceptance remain open.


## FE-UX-23 — Diagnostic UI state preview — 7 December 2026

- Added the development-only route `/dev/diagnostic-preview` for the complete diagnostic interface states. It is hidden outside development builds and redirects to Welcome if opened in a non-development build.
- Main diagnostic page exposes a development-only link to the preview and retains the current learner-facing unavailable/continue-without-assessment behavior.
- Preview states: intro, permission explanation/granted/denied, five task screens (personal response, read aloud, listening response, description and follow-up), simulated recording, unclear recognition/retry, insufficient evidence and illustrative result.
- The preview uses component state and fixed example strings only. It does not invoke Android permission APIs, PCM capture, SQLite, learner-profile services, speech recognition, scoring, or network calls.
- [TESTED] New `test:diagnostic-ui-preview` contract suite, route registry, TypeScript and ESLint passed on commit `340f1d5b43363838805f3d56d35bc795dea11fe8` in Android workflow `47854841639`. Browser UI smoke workflow `47854585526` passed on the same app-source checkpoint.
- [IN PROGRESS] Android Gradle debug APK assembly in workflow `47854841639`; FE-UX-23 remains open until packaging completes.


## FE-UX-24 — Learn, Path, Plan and weekly review UI — 7 December 2026

- [IMPLEMENTED — NOT VERIFIED] Learn dashboard adds a clear weekly check-in entry and retains the saved daily goal, resumable sample lesson and clearly labelled sample recommendation.
- [IMPLEMENTED — NOT VERIFIED] Learning Path has accessible week tabs for all four sample weeks, lesson rationale, preview availability/locked states and links to plan and weekly review.
- [IMPLEMENTED — NOT VERIFIED] Plan overview has four-week navigation, saved daily goal display/edit navigation, seven-day schedule preview, missed-session and reschedule preview states. The schedule is explicitly temporary and not saved.
- [IMPLEMENTED — NOT VERIFIED] Weekly Review reads verified local activity and streak services, handles no-evidence/loading/error states, and offers a temporary reflection-focus choice. It does not fabricate weekly minutes, vocabulary totals, proficiency or adaptive recommendations.
- Added route `/weekly-review`, route registry coverage, `test:learning-plan-ui` and Android CI step.
- [IN PROGRESS — CI] Android workflow `47856736091` and browser workflow `47856691419` are pending/running at this checkpoint. FE-UX-23 Android packaging is also pending; the next Android build includes both tasks.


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


## FE-UX-23 and FE-UX-24 — verified closeout — 7 December 2026

- **FE-UX-23 COMPLETE** and **FE-UX-24 COMPLETE** for the automated frontend and Android debug-build acceptance scope.
- Android foundation workflow [47863002782](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002782) completed SUCCESS on commit `471fecb8084e9078bb55c1107f2f967070b2a55d`; all 76 numbered workflow steps passed, including TypeScript, ESLint, frontend regression suites, bundle exports, Expo native generation, speech-module autolinking, Gradle debug APK assembly and upload.
- Browser UI smoke/responsive workflow [47863002784](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002784) completed SUCCESS.
- Debug APK artifact `speakbuddy-android-debug` (ID `16080743379`, 59,667,030 bytes; SHA-256 `5e2b536f333d574b612f1f6a7431cb5a3b3819178d120d5bb005a920d1ca00b9`) is available from the Android workflow until 14 December 2026 16:30:28 UTC.
- Backend regression acceptance [47863002987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002987) completed SUCCESS. This is regression verification only; backend feature implementation remains paused at 11/50.
- Frontend workstream counter is now **2/10**. Next: **FE-UX-25 — Complete lesson player UI**.
- Physical-device acceptance remains deferred: install/restart, TalkBack, 200% font scale, microphone privacy, notification behavior, offline lifecycle and other device-specific checks have not been inferred from CI.
- No real diagnostic, speech, assessment, adaptive-planning or backend capability was activated by these UI previews.

## FE-UX-30 Pack Manager UI checkpoint — 8 December 2026

The Pack Manager inventory remains availability-only and source-backed: demonstration content is bundled with the app, production lesson packs are not integrated, and speech/model packs remain blocked. No real install or delete action is exposed.

A visual transfer walkthrough now covers queued, preparing, offline/recovery, metered-network consent, waiting for Wi-Fi, insufficient storage, illustrative progress, pause/resume, verification, install preview, failure/retry and cancellation. A separate hypothetical installed-pack fixture demonstrates removal confirmation and the post-removal state. Both journeys are clearly labelled demo-only and perform no network, storage, file, installer or learner-data operation.

Browser workflow [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085) and backend regression [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822) passed on source commit `b659707f9ead46aa89a0731d57ef8a668127f8e9`. Android workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) had passed source verification and was still assembling the debug APK. FE-UX-30 is not closed until Android packaging is successful and the artifact exists.

## FE-UX-30 verified closeout — 8 December 2026

Pack Manager now includes the source-backed availability catalogue and clearly labelled presentation-only transfer/removal previews, including offline recovery, metered-data confirmation, pause/resume, verification, failure/retry and safe cancellation/removal explanations. No real downloader, installer, file or network operation was added.

- Browser workflow [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085): SUCCESS.
- Backend regression [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822): SUCCESS.
- Android foundation [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820): SUCCESS, 79/79 steps, debug APK artifact `16170763511`.
- FE-UX-30 is complete for automated CI acceptance. Physical-device checks remain separate.

## FE-UX-31 — Profile, Settings, Privacy and Reminders — active

Current source checkpoint `81127cf9506aa46a861cd730555e6fd68adc47f3` adds proper profile-editor radio checked-state semantics and a truthful reduced-motion unavailable state. Browser coverage is expanded for Settings home/categories, Learning settings, the read-only Accessibility settings screen, unsupported browser reminder controls, Storage to Pack Manager navigation and the privacy-notice details/return journey.

Existing profile read/edit transactions, persisted theme preference, device-local notification scheduling, local JSON export and local learner-data deletion are retained. Remaining acceptance includes complete interaction and recovery-path verification for all areas, mobile-only export/share and deletion confirmation surfaces, permission/error/unsupported reminder behavior, all settings routes, and WCAG 2.2 A/AA/responsive validation. Current verification runs: Android [48117900502](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900502), browser [48117900532](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900532), backend [48117900658](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900658), local-data [48117900551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900551).

## FE-UX-31 current test checkpoint — 8 December 2026

The current source revision is 09713526cd1b7786720cd3a5c4a8336ac8b9385e. Browser checks now wait for the profile editor to render before asserting its radio semantics, and target the labelled native reminder input rather than a duplicate React Native Web wrapper role. Android [48120673000](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673000), browser [48120673293](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673293) and backend regression [48120673127](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673127) are validating this checkpoint. FE-UX-31 remains open.


## FE-UX-31 — verified closeout — 9 December 2026

FE-UX-31 is **COMPLETE for automated CI acceptance** on source revision `8a9576d41feef4961c45e0f7bcad53a1f001af6f`.

- Profile editor accessibility and save/reload/navigation acceptance passed. Settings routes and system-derived accessibility values were audited.
- Reminder state behavior is covered by device-local reminder regression tests; the browser verifies the unsupported-platform state.
- Privacy Notice navigation is browser-tested. Native export/delete safeguards are covered by UI contracts and local-data service tests; browser native-only controls remain gated.
- Android foundation [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296): SUCCESS, 80/80, APK artifact `16197848785`.
- Browser responsive/accessibility [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294): SUCCESS, 12/12, screenshot artifact `16197357612`.
- Backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327): SUCCESS, 11/11.
- Frontend progress is **9/10**. Physical Android device acceptance remains separate.

## FE-UX-32 — Frontend-wide design consistency and release acceptance — active

Current source checkpoint: `8a9576d41feef4961c45e0f7bcad53a1f001af6f`.

The existing rendered browser matrix includes 30 learner routes at 390×844, 360×800, 768×1024 and 1280×900, checking runtime errors, horizontal overflow and axe WCAG 2.2 A/AA. FE-UX-32 extends this baseline with:

- Shared token/component consistency across typography, spacing, surfaces, color, buttons, forms, cards, dialogs, sheets and state panels.
- Keyboard order, visible focus, control semantics, dialog focus/close and form error announcements where supported on web.
- Long-content, responsive density and theme consistency.
- A named screenshot baseline and final report recording known limitations and required backend integration contracts.

Do not infer actual Android 200% font scale, TalkBack, native keyboard/Back, notification, lifecycle or privacy acceptance from browser/CI results.

## Frontend release acceptance closeout — 9 December 2026

**FE-UX-32: COMPLETE for automated CI acceptance. Frontend programme: 10/10.**

Verified on source `74501a4ce7981d2ed0981586764b9dd541a2d2db`:

- Android foundation [48240235577](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235577): SUCCESS, 80/80; Android debug artifact `16254741331`.
- Browser UI/responsive [48240235576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235576): SUCCESS, 12/12; screenshot artifact `16252869979`.
- Backend regression [48240235603](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235603): SUCCESS, 11/11.
- Preserved the 30-route/four-viewport responsive matrix and axe WCAG 2.2 A/AA checks. Added the Language Worlds world/mission E2E journey, overflow/accessibility checks and dedicated screenshots.
- Added the screen-to-service integration handoff and production capability boundaries.

Automated frontend acceptance is closed. Physical Android install/accessibility/font-scaling/notification/SQLite lifecycle/privacy gates remain open. Production curriculum/content, diagnostic, adaptive planning, vocabulary review, speech/AI runtime and pack installation are backend/content/native workstreams, not frontend CI scope. See `FRONTEND_ACCEPTANCE_REPORT.md` and `FRONTEND_BACKEND_INTEGRATION_HANDOFF.md`.
