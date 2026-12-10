# SpeakBuddy Change History

All dates use the project team's local working date. This file records material source and documentation changes; commit history remains the authoritative code history.

## 2026-12-11 — FE-UX-33 automated acceptance closeout

- Android foundation workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330) completed SUCCESS, 82/82 steps, on app/test checkpoint `f41590802418a0b58022e5dbd5864af104b3faaa`.
- Uploaded `speakbuddy-android-debug` artifact [16435259494](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330/artifacts/16435259494), 59,666,348 bytes; archive SHA-256 `fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f`; expiry 17 December 2026 18:08:57 UTC.
- Backend regression workflow [48610073400](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400) completed SUCCESS: 47/47 suites and 11/11 workflow steps.
- Closed FE-UX-33F.1 and the FE-UX-33 automated source/regression/package acceptance gate. Settings, reminder, Privacy & Data and Pack Manager route contracts are covered by the successful Android workflow.
- Synchronized implementation status, frontend completion matrix, active task checklist, runbook, Android deferred-work log and AI handoff with the exact package evidence.
- The APK is a CI debug build, not a signed production release. Physical install/cold launch, emulator/physical-device runtime, TalkBack, 200% font scale, SQLite restart, notification delivery and hardware checks remain open.

## 2026-12-10 — FE-UX-33 cross-tab verification and regression recovery

- Completed source review for Settings home and all seven Settings sections, local reminder permission/scheduling/recovery, Privacy & Data export/deletion boundaries and Pack Manager's filter/search plus explicitly visual-only transfer/removal previews.
- Corrected TypeScript narrowing for native speech wall-duration diagnostics and preserved the RestDayClaimResult literal union in the coalesced rest-day claim operation.
- Corrected streak single-flight assertions, local learner-data queue/snapshot timing tests, the session-mutation transaction-start assertion, async-resource stale-request contract assertions and the Pack Manager all-caps visual-only label matcher. These changes align tests with the current implementation and do not alter production data behavior.
- Backend regression workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400 passed 47/47 suites (11/11 workflow steps).
- Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330 passed TypeScript, ESLint, all registered learner/domain/UI regression checks, Android/web bundles, native project generation and speech-module autolinking. Gradle APK assembly and artifact upload were still in progress at the time of this entry.
- App/test source checkpoint: f41590802418a0b58022e5dbd5864af104b3faaa; focused code/test commits include d76bfd313444795cc2d58d94a10cfd521b5ad9e2, a0134caa4e00d564b7a8f7341ca01d0a96e688e0, f251db370537a4ccb523c7ac695ff9a410107f3a, aa7c737b8c2defa452b695b7002331b1eccda807 and f41590802418a0b58022e5dbd5864af104b3faaa.
- Recorded the latest locked-dependency install result (30 advisories: 23 moderate, 6 high, 1 critical) as separate backlog item BL-54. No dependency upgrades, overrides or lockfile changes were introduced.
- No SQLite schema, learner product behavior, production AI integration, remote service or cloud synchronization was changed. Physical-device validation remains open.

## 2026-12-04

### Content validation infrastructure — CONTENT-01

- Added a branch-specific task and acceptance criteria for domain-level validation of vocabulary, grammar, lessons, exercises, phrases, speaking tasks, assessments, conversation scenarios and dialogues.
- Documented source-rights validation, versioned pack manifests, pack preflight and end-to-end pack-validation orchestration.
- Recorded CI evidence for Expo Doctor, TypeScript, ESLint, configured regression suites, Android/web exports, Expo Prebuild and native audio-module autolinking on source head `67fc44093369814bfedadd152a0598aec3174d95`.
- Recorded that Gradle APK assembly and artifact upload were still pending at the time of the update.
- Explicitly preserved the distinction between `ready_for_pack_build` and release, download or installation.
- The Educational Content Library Specification remains Version 0.1, proposed for review and approval. No proposed content count, schema decision, licensing assumption or publishing policy was silently approved.

### Documentation synchronization

- Added a documentation index and this change history because neither file existed on the audited feature branch.
- Updated implementation status, the active branch checklist, roadmap backlog and AI handoff to include CONTENT-01 and its verification boundary.
- Kept Android Studio, emulator, physical-device, TalkBack, SQLite restart and Tier L/Tier M capture work in the deferred-work log.


### FE-15 read-only progress projection — 4 December 2026

- Added a pure application projection composing required lesson activity completion, caller-policy-driven evidence quality and competency evidence summaries.
- Added focused tests for valid composition, completion/evidence separation, duplicate evidence IDs, timestamp validation, invalid attempt references and explicit empty state.
- Registered the new test in the root Android foundation CI.
- No persistence schema, learner UI, scoring, mastery, CEFR, streak or recommendation behavior was introduced.
- CI workflow 47396233850 was running against the final CI-registration commit at the time of this entry; test and APK outcomes were not yet confirmed.


### FE-15 progress projection verification — 4 December 2026

- [IMPLEMENTED] Added the read-only progress application projection and a focused Node/TypeScript regression suite.
- [TESTED] Workflow 47396706196 passed typecheck, lint, the focused projection test, configured root regression suites and Android/web bundle exports.
- [TESTED] Expo Prebuild and SpeakBuddyAudio autolinking passed.
- [IN PROGRESS] Gradle APK assembly and artifact upload remain pending; the run has no final conclusion at the time of this entry.
- No SQLite persistence, learner UI, scores, mastery, CEFR or recommendations were added.


## 4 December 2026 — FE-16

- Added strict runtime validation for application error envelopes and allowlisted diagnostic context fields.
- Extended application-result tests to reject unknown envelope/context properties and malformed scalar values.
- Kept retry orchestration, telemetry, recovery UX and device failure injection out of scope pending approved policy.
- Verification status: IMPLEMENTED — NOT VERIFIED; CI is pending.


### FE-16 verification correction

- The first CI attempt identified an optional-union narrowing issue in the feature allowlist check. Narrowing was corrected; workflow `47398390133` is the verification run.


## 2026-12-04 — FE-15 / FE-16 verification closeout

- Confirmed workflow `47398390133` passed the full configured Android foundation pipeline, including FE-15 progress projection and FE-16 application error envelope tests.
- Confirmed Android debug APK assembly and artifact upload: `speakbuddy-android-debug`, 58,903,664 bytes.
- Marked FE-15 and FE-16 TESTED at source/CI level. Android Studio, emulator, physical-device, TalkBack and native runtime checks remain deferred.


## 2026-12-05 — FE-17 started

- Identified a partial-write risk in learner onboarding completion: profile answers and the completion marker are currently persisted by separate writes without a shared transaction.
- Started a scoped correction using the existing schema and SQLite transaction API.
- No schema, product behavior or dependency changes are planned.


### FE-17 implementation update

- Onboarding completion now persists the learner profile and completion marker in one SQLite transaction.
- Added repository regression coverage for successful commit, rollback on second-write failure, invalid draft rejection, single-connection use and preservation of an existing completion marker.
- Workflow `47481951136` is queued; native SQLite rollback/device validation remains deferred.


## 2026-12-05 — FE-17 verification closeout

- TESTED: Atomic onboarding completion writes the existing profile upsert and completion marker in one SQLite transaction.
- Added deterministic repository regression tests for commit, rollback, single connection, invalid-draft rejection and preservation of the completion marker on subsequent draft updates.
- Corrected workflow 47482054920 passed the full configured Android foundation pipeline and uploaded a fresh debug APK (58,903,659 bytes).
- Native SQLite interruption/restart acceptance remains deferred.

## 2026-12-05 — FE-18 started

- Began the lesson player interaction-state task, scoped to the six existing sample activity types.
- The goal is a deterministic, accessible front-end state flow with correct retry/advance behavior; sample responses remain temporary and are never assessed or persisted.


## 2026-12-05 — FE-18 verification closeout

- Confirmed workflow `47488696511` passed the complete configured Android foundation pipeline, including TypeScript, ESLint, lesson preview state-machine tests, all root regression suites, Android/web exports, Expo Prebuild, native audio-module autolinking and Gradle APK assembly.
- Uploaded `speakbuddy-android-debug` (58,903,658 bytes), SHA-256 `1ed2b99e983c3a2244c66107f66c3477c31e03c7c9641c8c9b455145fb1f1980`; artifact expires 12 December 2026.
- FE-18 is TESTED for source and automated CI acceptance. Physical-device, keyboard, TalkBack, large-font and visual checks remain deferred.
- The lesson player remains a non-persistent sample preview; no production speech, AI, assessment or learner-progress behavior was introduced.


## 2026-12-05 — Phase 2 Debate and Group Discussion planning

- Added `Docs/PHASE_2_DEBATE_AND_GROUP_DISCUSSION_PRODUCT_BRIEF.md` to define the proposed AI Debate and simulated AI Group Discussion learner journeys, shared session experience, feedback boundaries, offline topic strategy, architecture, safety, dependencies and open decisions.
- Recorded the selected planning defaults: both modes, three AI participants plus learner for group discussion, voice-first with text fallback, detailed post-session feedback and reviewed offline topics first.
- Kept all detailed workflows and evaluation criteria proposed; no numeric rubric, exact B1 unlock rule, age policy, content catalogue, persistent transcript policy or model choice was silently approved.
- Phase 2 implementation remains gated on MVP stability and separate review. Real-person rooms remain Phase 3.


## 2026-12-05 — Phase 2 UX flow inventory

- Added `Docs/PHASE_2_DEBATE_AND_GROUP_DISCUSSION_UX_FLOW_INVENTORY.md` with shared screens, separate Debate/Group Discussion journeys, active-session layout, recovery states, feedback structure, accessibility requirements and open decisions.
- Route names and screen behaviors remain conceptual proposals; no production routes, UI or AI orchestration were implemented. Phase 2 implementation remains gated on MVP stability and separate review.


## 2026-12-05 — P2-01 decision review preparation

- Added `Docs/PHASE_2_DECISION_REGISTER.md` separating source requirements, selected planning defaults, open product/curriculum/assessment/privacy decisions and technical/device gates.
- Reconciled the parent FR-13/FR-14/FR-15 and Phase 2 roadmap scope. The current Debate/Group Discussion slice excludes phoneme-level scoring, streaming captions and Phase 3 real-person rooms unless separately approved.
- Added BL-31 to track the remaining product, curriculum, safety and assessment sign-offs. P2-01 remains IN PROGRESS; no unapproved policy or scoring decision was promoted to approved.


## 2026-12-05 — Phase 2 curriculum review preparation

- Added `Docs/PHASE_2_CURRICULUM_AND_CONTENT_REVIEW_WORKSHEET.md` with proposed neutral starter-topic candidates, topic review metadata, qualitative observable learning dimensions, scripted fallback expectations and reviewer sign-off fields.
- All sample topics and rubric dimensions are explicitly review-only. No content corpus, numeric assessment, CEFR placement or learner progress policy has been approved or implemented.

## 2026-12-05 — FE-19 lesson-attempt persistence started

- Added SQLite schema version 2 for versioned lesson-attempt snapshots and append-only event records.
- Added a local repository that writes each event and its resulting snapshot atomically, supports loading/resuming attempts, and treats exact duplicate events as idempotent.
- Added strict persisted-field allowlists to prevent transcript, audio URI, raw answer and score fields from entering lesson-attempt storage.
- Added repository regression tests and registered the suite in the Android foundation CI workflow.
- Status at documentation time: source implemented; CI and native Android persistence/restart verification pending. The learner-facing lesson preview remains disconnected from this repository.

## 2026-12-05 — FE-19 lesson-attempt persistence and player integration

- Connected the sample lesson player to a local SQLite-backed attempt service. New attempts start at the first activity; active/interrupted attempts resume at the current activity.
- Persisted only lesson/activity identifiers and lifecycle events. Sample response text and selected choices remain in memory and are excluded from the database field allowlists.
- Activity completion and final preview completion are recorded locally. This is navigation/preview state only, not assessed learning evidence or learner proficiency.
- Added repository and application integration regression suites and registered both in GitHub Actions.
- Automated CI validation and Android force-stop/relaunch acceptance are pending; see AND-06/AND-07.
- Hardened preview activity transitions: the application service validates the next activity against the saved lesson sequence and refuses premature final completion. Added regression cases for out-of-order transitions and recovery after a simulated process stop between activity commits.

## 2026-12-05 — FE-20 resumable lesson entry point

- Added a safe application query for the most recently active sample lesson, exposing only lesson/activity labels and completed/total counts.
- Added a Learn dashboard Continue sample lesson card that opens the existing player at its locally saved activity position.
- Added application and UI contract tests. Responses, choices, transcripts and audio remain outside the resume summary and local attempt persistence.
- Full CI workflow 47493791899 is in progress; Android force-stop/relaunch remains a device-only gate.

## 2026-12-05 — FE-21 explicit sample-attempt abandonment

- Added an application operation to end an active or interrupted sample-preview attempt through the existing lifecycle event model.
- Added a confirmation dialog and player action. Abandoned attempts are terminal and no longer resumable; reopening the lesson creates a fresh attempt.
- Added application regression tests and a UI contract assertion. Existing attempt history is retained; no sample responses are stored.
- Full CI for the current branch head is still required. Android SQLite force-stop/relaunch remains deferred.

## 2026-12-05 — FE-22 CI validation

- FE-22 source commit `5c79f22be75641ef3829e57b828499c7531180ab` is being validated by workflow `47497933446`.
- TypeScript, ESLint, history repository/application tests, UI contract tests, remaining regression suites, Android/web exports, Expo Prebuild and native module autolinking passed.
- Android Gradle debug APK assembly is the remaining gate at the time of this update; physical-device SQLite restart remains deferred.

## 2026-12-05 — FE-22 full CI verification

- Workflow `47497933446` passed TypeScript, ESLint, all configured regression suites including FE-22 repository/application/UI tests, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.
- Uploaded `speakbuddy-android-debug` artifact ID `15923658999` (58,903,660 bytes; archive digest `sha256:07eb59eeac557c8467e74347f7b6053c6c758b79b78475abda4d0a0f8f3829a1`; expires 12 December 2026).
- FE-19 through FE-22 are TESTED at source/automated-CI level. Android SQLite force-stop/relaunch, accessibility and physical capture remain device-only gates.


## 2026-12-05 — FE-23 Progress focus refresh verification

- Confirmed source commit `9e71b87397ca143f3046c8cf54ad5ff404e15f03` and Android foundation workflow `47501072448` completed successfully.
- Verified all configured test/build steps, Android debug APK assembly and artifact upload.
- Artifact: `speakbuddy-android-debug`, ID `15925176412`, 58,903,670 bytes; SHA-256 `d7bd6a72a3f3df92742439e3cc8c47b6bb80fe09d234878c4db2f6e9fd315`; expires 12 December 2026.
- FE-23 and BL-36 are TESTED at source/automated-CI level. Physical Android SQLite process-restart and accessibility checks remain deferred.

## 2026-12-05 — FE-24 persisted lesson-attempt validation selected

- Selected a focused hardening task for the existing local SQLite lesson-attempt repository. Stored JSON currently receives only shallow shape checking before a TypeScript cast.
- Scope: validate the existing snapshot contract at read boundaries and cover malformed/corrupt rows through deterministic tests.
- No schema change, deletion/reset behavior, cloud dependency, score, evidence or learner-facing functionality is included.


## 2026-12-05 — FE-24 persisted lesson-attempt snapshot validation

- Added src/domain/lessonAttemptSnapshotValidator.ts with exact snapshot-shape validation and replay of lifecycle receipt fingerprints through the existing reducer.
- All repository snapshot read paths now reject malformed state with a safe DATABASE_CORRUPT application error.
- Corrupt rows are preserved; FE-24 does not add destructive auto-reset or deletion behavior.
- Expanded the repository test suite with valid lifecycle states, malformed data, receipt integrity, safe errors and non-destructive read assertions.
- Workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47522196911: repository suite, TypeScript, ESLint, all configured regression gates, Android/web exports, Expo Prebuild and native autolinking passed. Gradle APK assembly and artifact upload are in progress.



## 2026-12-05 — FE-25 queued: corruption-aware async-resource recovery

- Recorded FE-25 after inspection found that `useAsyncResource` drops typed error details while Progress always presents Retry for history read errors.
- FE-25 is NOT STARTED and depends on closing FE-24 workflow 47522196911 first; no source change is included in this planning update.
- Scope is limited to validated safe ApplicationError propagation and truthful no-retry handling for terminal DATABASE_CORRUPT errors.


## 2026-12-05 — FE-24 automated verification closeout

- Workflow `47522196911` completed SUCCESS for source commit `d26ce80de6321c4c77e766cf8f62b2bcbdb3ab9e`.
- Confirmed TypeScript, ESLint, focused repository tests, all configured regression tests, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle debug APK assembly and artifact upload.
- Uploaded `speakbuddy-android-debug`, artifact ID `15934491435`, 58,903,660 bytes; SHA-256 `67d8fa9c9ba66f7dc3929fe6279807f90a617670b51c6ad2b51dfe8374d60313`; expires 12 December 2026.
- FE-24 is TESTED at source/automated-CI level. Physical Android SQLite corruption/restart remains deferred.

## 2026-12-05 — FE-25 safe async-resource errors and Progress recovery implemented

- Added immutable safe ApplicationError normalization for the async-resource boundary; arbitrary rejection data and raw Error instances are not retained.
- Progress now recognizes terminal DATABASE_CORRUPT failures and does not offer Retry. Unknown/transient and explicitly retryable application errors retain Retry; typed non-retryable errors do not.
- Added focused error-policy, hook-state and Progress UI contract tests and registered the suite in Android foundation CI.
- Source commit: `9468895baefedfd56e48ff67af6bf776549f070c`.
- Status: IMPLEMENTED — NOT VERIFIED; full workflow `47524747556` and debug APK artifact upload are pending.


- The initial FE-25 CI attempt 47524498183 failed in the focused test because the validator/test harness used strict cross-realm object prototype identity; no typecheck or lint failure was reported. The safe normalizer now accepts cross-realm plain records while rejecting Error/class instances, and the assertion normalizes nested test objects across VM realms. Corrected workflow 47524747556 is the active verification run.


## 2026-12-05 — FE-25 verified

- Workflow `47524747556` completed SUCCESS for source commit `286e889666473629862808b9c65a497b2bb50c25`.
- TypeScript, ESLint, focused async-resource tests, all configured regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload passed.
- Artifact `speakbuddy-android-debug`, ID `15935213691`, 58,903,664 bytes; SHA-256 `aaa0c7439d461b1dcc5c63ffafd33fe46ce074d9583f0ec689b76aefb7de9ea2`; expires 12 December 2026.
- FE-25 is TESTED at source/automated-CI level; physical-device validation remains deferred.


## FE-UX-10 — local daily practice reminder verification closeout (6 December 2026)

**Status:** TESTED — source and automated CI acceptance. Physical Android notification acceptance remains DEFERRED.

- [TESTED] Local reminder domain rules, strict SQLite row validation, non-destructive corrupt-row handling, enable/disable/time-update scheduling and rollback behaviour are implemented and covered by `scripts/test-local-reminders.mjs`.
- [TESTED] Protected `/reminders` route, Settings → Learning entry, default-off 7:00 PM setting, 15-minute adjustments, permission-on-enable, local repeating notifications and notification tap routing to Learn are present in source.
- [TESTED] Workflow [47547477986](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47547477986) completed SUCCESS on source commit `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`. All 65 numbered steps passed: dependency install, Expo configuration, TypeScript, ESLint, 49 focused/regression/contract checks, Android and web exports, Expo Prebuild, local native speech-module autolinking, Gradle debug APK assembly and artifact upload. Uploaded artifact `speakbuddy-android-debug`, ID `15945285473`, 59,667,020 bytes; archive SHA-256 `5154aea226523b703c6225ca68ad458a210fcb04e510eb780a3a028a2402c708`; expires 12 December 2026 at 17:43:13 UTC.
- [DEFERRED] Android notification permission prompts, actual wall-clock delivery/timezone behaviour, cancellation, restart/reboot/Doze, notification tap across foreground/background/cold launch, TalkBack and large-font acceptance remain AND-18a–AND-18g. APK compilation is not device acceptance.
- [NOT STARTED] Practice streak calculation and missed-day repair remain BL-23; reminders do not imply or award practice completion or streak credit.

### Active continuation boundary

FE-UX-10 is the last feature task recorded in this branch checklist. The repository does not currently name a subsequent source-development task. Do not invent or silently promote a backlog item. After this documentation closeout, select the next feature with the product owner. Keep working on `feat/android-frontend-foundation`; do not merge, deploy, delete or switch branches without approval.


## 2026-12-06 — FE-UX-11 local practice streak and weekly recovery (verification pending)

- Recorded ADR-003 to resolve the MVP streak/repair policy with a non-punitive local rule: completed required activity in an approved lesson version; one learner-claimed free recovery per ISO week.
- Added SQLite v4 activity/recovery ledgers with runtime validation, idempotent qualifying event capture in the existing attempt transaction and full local date history.
- Added local date/time-zone semantics, separate practice/recovery accounting, recovery eligibility and no-chaining invariants.
- Added the Progress consistency card and a dedicated `test:streaks` regression suite to Android foundation CI.
- Source implementation is committed on `feat/android-frontend-foundation`; full CI and Android artifact are not yet confirmed successful. Physical-device acceptance remains deferred under AND-19.
- Sample lessons currently use `preview-v1`; no streak is awarded from sample/demo activity.

## 2026-12-06 — FE-UX-12 local data controls and FE-UX-13 responsive shell (verification pending)

- Added a versioned, allowlisted local JSON export, count preview and Android native share-sheet flow. Internal event/attempt/notification identifiers, response content, audio and transcript fields are excluded.
- Added explicit destructive deletion with reminder cancellation first and a single SQLite transaction across the six learner-owned tables. App schema and separately managed packs remain installed.
- Added regression coverage for export completeness/allowlisting, 2 MB payload bound, deletion order, failure safety and confirmation UX.
- Added adaptive tab navigation: phone windows retain bottom tabs; 768dp+ windows use a left material rail. Shared screens are capped at 960dp with 20/32dp responsive gutters; orientation is no longer portrait-locked.
- Added breakpoint, window-size, content-width and orientation tests to Android foundation CI.
- Source commit: `7908cd71677efc01f4bb7dbb4d9b0921b8b56070`. Workflow `47624158725` is the current CI run; final conclusion is pending. Physical Android acceptance is tracked under AND-20 and AND-21.
- Master-detail content panels, hinge-aware dual-pane UI, pack deletion and physical tablet/foldable acceptance remain incomplete.

## 2026-12-06 — FE-UX-14 editable local learner preferences (verification pending)

- Added a dedicated five-step profile editor reachable from Profile and Settings → Learning.
- Added strict preference validation and a single-transaction SQLite update that preserves onboarding completion/timestamp and diagnostic status.
- Unsaved changes remain in the editor; cancel/back discards them and successful save returns to the originating route.
- Recorded ADR-005: saving preferences does not rerun diagnostic, infer proficiency or automatically rebuild the sample plan.
- Added profile transaction/rollback and UI contract suites to Android CI.
- CI and Android device acceptance remain pending; no plan recalculation is claimed.


## 2026-12-06 — FE-UX-15 responsive vocabulary master/detail (verification pending)

- Added a vocabulary list/detail workspace at 1024dp and wider while preserving the phone route-based detail flow.
- Added accessible selected state, safe filtered-selection fallback and a direct full word-detail action.
- Added a dedicated responsive breakpoint helper and regression coverage for 1023/1024dp.
- The screen remains sample vocabulary only; no learning history, pronunciation, spaced-review or mastery signal is introduced.
- Full CI and physical tablet/foldable acceptance remain pending under AND-21d–AND-21e.



## 2026-12-06 — Playwright browser smoke boundary

- Playwright remains scoped to DB-independent Welcome/Privacy interactions, accessible control names and responsive horizontal-overflow checks at phone/tablet/desktop sizes, with screenshot artifacts.
- An attempted web onboarding/profile E2E reached the app's local learner-data storage error when the web SQLite runtime opened the database. This runtime is not accepted as evidence for persisted profile editing.
- Profile editing remains covered by SQLite repository transaction/rollback and UI contract suites in Android CI. Full persisted onboarding/profile edit save/cancel and accessibility behavior remains an Android device/emulator gate under AND-22.


## 2026-12-06 — Profile language allowlist validation

- Tightened profile editing to accept only onboarding-supported built-in language codes; preserve localized and legacy English labels for existing learners.
- Added rejection coverage for unsupported codes and mismatched names, plus acceptance coverage for supported labels and Other-language input.


## 2026-12-06 — Combined frontend verification closeout

- FE-UX-11–FE-UX-15 passed the registered Android CI suites on branch head `6ef917367e80e6e62f4523f945af4458fa145bf1`.
- Android workflow [47629933249](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933249) passed all checks including TypeScript, ESLint, regression tests, Android/web exports, Expo Prebuild, native module autolinking, Gradle APK assembly and upload. Debug APK artifact ID `15979602894` (59,667,029 bytes).
- Browser workflow [47629933155](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933155) passed DB-independent Welcome/Privacy interactions, responsive overflow/runtime/accessibility checks and screenshot upload. Artifact ID `15979287647` (441,017 bytes).
- Physical Android acceptance remains deferred under AND-19–AND-22. Browser smoke does not validate web SQLite persistence; Playwright covers DB-independent screens only. Pixel-diff screenshot baselines are not yet implemented.
- No production AI inference, assessed curriculum, diagnostic placement, real pronunciation scoring, Phase 2 Debate/Group Discussion or iOS is claimed.

## 2026-12-06 — Automated WCAG 2.2 AA browser audit

- Added axe-core browser scans to the DB-independent Welcome and expanded Privacy journeys at phone, tablet and desktop viewport sizes.
- Corrected light-theme gold and tertiary text tokens after the browser audit found a contrast shortfall on the nested Privacy card surface.
- Added a focused theme regression for the observed nested card background and the actual gold/tertiary colours used by the Privacy screen.
- Browser workflow [47635194308](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47635194308) completed SUCCESS; artifact speakbuddy-web-ui-smoke ID 15980893471.
- Automated browser coverage does not replace Android TalkBack, 200% font scale, keyboard/focus or physical-device accessibility acceptance.
## 2026-12-06 — Shared accessibility contract expansion

- Extended shared accessibility regression coverage to the actual AppText, PrimaryButton, OptionCard, ProgressBar, StatePanel and Screen components, all five learner tab labels, and the shared 48dp button target contract.
- Expanded the Playwright axe/overflow scan to include the expanded Welcome explainer state at phone, tablet and desktop widths.
- Browser workflow 47637106329 passed. The new shared accessibility contract step passed in Android workflow 47637173411; the final Android APK gate was still running at this update.
- Native TalkBack, focus order, large text, keyboard and physical-device acceptance remain deferred.
## 2026-12-06 — FE-UX-17 NativeWind, SQLite startup and first-launch/profile continuity

- Configured NativeWind with class-based dark mode to prevent the web runtime error caused by a media dark-mode strategy.
- Corrected the SQLite v3 reminder-settings table constraint and added an executable in-memory SQLite schema regression test for the current tables and indexes.
- Changed Privacy → Onboarding and Onboarding → Diagnostic navigation to structured Expo Router pathname/params objects.
- Preserved the mounted Expo Router stack behind an opaque access-check overlay so first-launch navigation no longer resets to Welcome while the learner profile is checked.
- Refreshed the Profile summary when it regains focus after editing, so saved preference changes are reflected immediately on return.
- Browser workflow [47658076938](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47658076938) completed SUCCESS, including the first-launch journey, all five learner tabs, profile edit/save/cancel, responsive overflow and screenshot upload (artifact 15991590588).
- Android workflow 47658089787 passed the NativeWind and SQLite migration regressions, the registered regression suite, TypeScript/ESLint and Android/web JS exports; APK assembly was still in progress at this update.
- Physical Android migration/restart, TalkBack, 200% text scaling, notifications, share/delete and other AND-18–AND-22 device checks remain deferred.

## 2026-12-06 — FE-UX-18 local appearance preference

- Added a separate SQLite v5 app-preference row for System, Dark and Light; the value is independent of learner progress and learner-data deletion.
- Added the application facade and root provider to restore and apply the saved NativeWind color scheme.
- Added an accessible Settings → Appearance radio group and regression coverage for the v5 migration, enum validation, repository persistence and provider wiring.
- Browser workflow 47660590725 passed the learner journey, all three appearance choices, checked-state assertions, System reload persistence, axe accessibility and responsive overflow checks. Screenshot artifact 15992193885.
- The first browser axe run identified missing `aria-checked` on the three options; explicit checked-state exposure corrected the issue before the successful rerun.
- Android workflow 47660609731 is still at Gradle APK assembly; no full Android CI success or APK artifact is recorded yet.
- Native Android OS-theme, restart, TalkBack and large-font acceptance remains deferred under AND-23.

## 2026-12-06 — FE-UX-19 rendered route acceptance

- Added a route-level Playwright audit for existing learner pages not all covered by the first-launch/tab smoke. The matrix includes Learning Path/Plan, Lesson detail/player/summary, Free Talk/Role-play/session/summary, Grammar/Listening/Pronunciation, Word detail/Review, skill detail, Reminders, Pack Manager and six Settings sections.
- Each secondary route is checked after the browser learner profile is initialized, using the configured axe WCAG 2.2 A/AA scan and horizontal-overflow assertion at 390×844. Representative routes also run at 768×1024 and 1280×900.
- Per-route screenshots are emitted; failures include route, viewport, visible text and runtime/axe details.
- Web workflow 47661891053 and Android workflow 47661891043 are running/queued on source/test commit b7cee7175e4b4aa0a75784ef13e6e5a86bd094c0. No result has yet been inferred.
- FE-UX-18's rendered theme-surface checks passed in browser workflow 47661313286 (artifact 15993355811). Native Android build and AND-23 device validation remain separate gates.

## 2026-12-06 — Route audit findings and shared radio semantics

- The expanded browser audit found the Role-play TEXT PREVIEW light-violet label at 4.29:1 on a nested light card surface. Changed light-theme violet to #5F4CC8 (4.58:1 against the observed #DFDCD8 surface) and added the nested-surface case to the theme contrast unit test.
- The next run passed Role-play and found Grammar's answer choices missing the required aria-checked attribute. Updated shared OptionCard to expose aria-checked and accessibilityState.checked while preserving selected and disabled state.
- Strengthened the shared accessibility contract test so radio controls must expose both checked and selected state. This applies to onboarding, profile editing, Grammar and lesson-choice activities.
- Web workflow 47662487019 is re-running the expanded route matrix. Android workflow 47662490934 is running the full regression and native build on the current branch. Neither result is recorded as passed yet.

## 2026-12-06 — Daily Reminder switch semantics

- The route audit found the Daily Reminder switch lacked explicit `aria-checked`, despite exposing its native checked accessibility state. Added `aria-checked={active}` to the switch.
- Added a source accessibility regression requiring role=switch, aria-checked and the checked/disabled state. Android/web verification is pending.
- Latest browser workflow 47662899453 is running the reminder fix and remaining route matrix. The previous Android failure 47662490934 was a stale layout-contract assertion; `scripts/test-layout-contract.mjs` is now aligned with OptionCard's checked/selected state.

## 2026-12-06 — FE-UX-19 route matrix passed

- Browser workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) completed SUCCESS with 12/12 workflow steps on source commit `8e5dcb12806f8772744ebc1691c58f190b8236af`.
- The expanded rendered journey checked 23 secondary learner routes at 390×844 and six representative routes at 768×1024 and 1280×900. All configured axe WCAG 2.2 A/AA and horizontal-overflow checks passed.
- Corrected defects discovered by earlier runs: light-theme violet contrast, shared OptionCard radio checked state, Daily Reminder switch aria-checked and light-theme Pack Manager success-label contrast. Regression tests were added or updated; axe rules were not relaxed.
- Screenshot artifact `speakbuddy-web-ui-smoke` ID `15992952661`, 2,327,019 bytes, expires 13 December 2026 at 14:51:44 UTC.
- Android workflow [47663164954](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663164954) passed regression suite and bundle exports and is assembling the debug APK. APK artifact is not yet uploaded.

## 2026-12-06 — Grammar radio interaction acceptance

- Extended the Playwright UI smoke with a real Grammar answer interaction. It asserts all three radio options start unchecked, selecting the second answer exposes exactly one checked option, and the remaining options stay unchecked.
- The previous 23-route plus six wide-route browser matrix remains green in workflow 47663160930. The new current-head browser run is [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334); the current Android foundation run is [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305).
- The prior Android build run 47663164954 was cancelled by the newer push before APK upload, so no APK artifact was published by that run.

## 2026-12-06 — Grammar radio interaction passed

- Browser workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) completed SUCCESS with 12/12 steps on source/test commit `eaa2927443227e57978df932e56d412cf6d5406b`.
- The new Playwright interaction selected the second Grammar answer and verified all three states changed from `false / false / false` to `false / true / false`; exactly one option was checked.
- The full 23-route phone matrix and six wide-route checks still passed. Artifact `speakbuddy-web-ui-smoke` ID `15994166968`, 2,327,002 bytes.
- Current Android run 47664391305 remains in progress; the previous Gradle build run was cancelled before APK upload.


## 2026-12-06 — Phase 2 Debate and Group Discussion frontend previews

- Added Debate and Group Discussion cards to Practice and protected Expo Router screens for both experiences.
- Added a shared text-only session UI with overview, briefing, scripted turn sequence, pause/resume and a sample summary.
- Added a scripted Debate opponent and three distinct simulated Group Discussion roles. Topics are illustrative and marked content review pending.
- Added pure state-machine tests, route-access/registry tests, Android CI registration and Playwright end-to-end coverage.
- Browser workflow 47668615698 passed both prototype routes, accessibility and responsive checks. Android workflow 47668675021 passed TypeScript, ESLint, regression suite and JS exports; APK build gate remained pending at this changelog update.
- No production AI, microphone, audio, transcript, CEFR scoring, learning progress, network or persistence capability was added. Phase 2 remains subject to the separate approval register.

## 2026-12-06 — Frontend CI closeout

- Android foundation workflow 47668675021 completed SUCCESS (78 steps) on app/test commit 52a1351d516fd9136776598681da24a7f68c4824. It passed TypeScript, ESLint, all registered regression tests including the Debate/GD prototype state and navigation tests, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.
- Uploaded Android artifact speakbuddy-android-debug, ID 15996204278, 59,667,029 bytes, SHA-256 70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd.
- Browser workflow 47668615698 passed both Debate and Group Discussion end-to-end text-only preview flows, route-level axe WCAG 2.2 A/AA, runtime and overflow checks. Screenshot artifact 15995532854.
- Updated BL-47–BL-51 and FE-UX-16–FE-UX-20 as TESTED at automated browser/source/CI scope. Physical Android acceptance remains DEFERRED; production AI, diagnostic, reviewed curriculum and Phase 2 approval gates remain open.
## 2026-12-06 — Full responsive learner route matrix

- Extended the browser audit to all 25 learner routes at 360×800, 390×844, 768×1024 and 1280×900.
- Browser workflow 47673221408 passed 100 route/viewport combinations with unchanged axe WCAG 2.2 A/AA, runtime-error and horizontal-overflow checks (12/12 workflow steps).
- Screenshot artifact speakbuddy-web-ui-smoke ID 15997474099, 2,756,600 bytes.
- Android workflow 47673221449 had a transient Maven Central HTTP 429 for Gson 2.9.1 during Gradle dependency resolution; rerun attempt 2 started without changing app code.

## 2026-12-06 — Backend engineering kickoff and SQLite migration hardening

- Started the on-device backend workstream in line with the approved local-first architecture; no conventional remote learner API or cloud database was added.
- Added explicit CURRENT_SCHEMA_VERSION handling and safe rejection for invalid/newer SQLite schema versions.
- Expanded the SQLite migration test to cover schema version continuity, fresh install, upgrades from v0–v5, row preservation, foreign keys, migration idempotence, transactional rollback and future-schema rejection.
- Commit: 736a029c06fdc7d48fef2ec19dabded96b1202da. BE-01 remains IN PROGRESS pending full Android foundation CI.
- Added Docs/BACKEND_IMPLEMENTATION_PLAN.md with the ordered backend workstreams and the approval/evidence gates that must precede content, assessment, model runtime and static-pack release implementation.


## 2026-12-06 — BE-01 SQLite migration hardening verified

- Android workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) completed SUCCESS with all 74 steps passed, including the in-memory SQLite migration suite and Android debug APK artifact upload.
- Marked BE-01 TESTED in the backend implementation plan and roadmap backlog. Physical Android migration/restart validation remains a separate deferred device gate.
- Added the persistent six-page/50-task tracker at `Docs/tasks/50-task-backend-completion-tracker.md`; current progress is 1/50.


## 2026-12-06 — Backend Task 03 local repository audit

- Added `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md`, inventorying six local SQLite repositories and their contract, validation, privacy and transaction boundaries.
- Recorded six remediation findings (profile write validation, appearance error mapping, unbounded history reads, streak timestamp validation, notification/database reconciliation and database-handle cleanup) and assigned them to Tasks 04–07.
- Confirmed API/data contracts and engineering module map remain PROPOSED; no unapproved backend/API/cloud scope was introduced.
- Marked Task 03 TESTED as an audit deliverable. Six-page/50-task tracker now records **2/50** complete; Task 04 is next.


## 2026-12-06 — Backend Task 04 implementation and verification checkpoint

- Added shared strict runtime onboarding draft validation for partial drafts and completed onboarding; all learner profile write paths validate before opening SQLite.
- Tightened persisted learner language validation against supported language codes/labels while retaining valid legacy labels and custom `other` entries.
- Replaced generic appearance-setting validation/storage errors with the shared typed error envelope; malformed persisted settings are surfaced as `DATABASE_CORRUPT` without repair.
- Added regression coverage for invalid/partial/complete onboarding inputs, pre-database rejection, persisted language corruption, invalid appearance inputs, malformed appearance rows and non-destructive corruption handling.
- Workflow [47686545781](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47686545781) has passed all relevant tests, typecheck/lint, both platform bundle exports, Prebuild and autolinking. Android Gradle APK assembly is still pending; Task 04 remains IN PROGRESS and is not yet included in the 50-task completion count.


## 2026-12-07 — Android build diagnostics

- Added Gradle `--console=plain --stacktrace` to the Android foundation workflow to expose actionable build diagnostics.
- Replacement workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) is running after prior run 47686545781 stalled at APK assembly. No change to application behavior. Task 04 remains in progress pending successful APK artifact upload.


## 2026-12-07 — Task 04 verified; Task 05 started

- Task 04 closed as TESTED at application-data boundary scope. Learner-profile write validation is now consistent across draft save, onboarding completion and preference edits; partial draft semantics remain supported.
- Persisted learner language validation rejects unsupported codes and mismatched labels while retaining valid legacy language labels and custom `other` values.
- Appearance persistence now returns the shared typed validation/corruption errors and never silently overwrites an invalid stored setting.
- Focused CI [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842) passed all steps, including Expo Doctor, TypeScript, ESLint, all targeted profile/appearance/migration tests and local learner-data export/deletion tests.
- Tracker advanced from **2/50 to 3/50**. Task 05 now covers rollback and cross-system reminder/database reconciliation (audit finding R-05).
- The broad Android packaging workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) is separately stalled at Gradle APK assembly; no APK is claimed from that run.


## 2026-12-07 — Task 05 verified: transaction recovery and rollback

- Added reminder shutdown compensation: if cancellation is followed by a failed settings write, the old schedule is checked and a replacement is scheduled/persisted where possible; failed recovery emits a typed error and removes an unpersisted replacement schedule.
- Learner-data deletion now snapshots the prior reminder preference and restores an enabled reminder if OS cancellation or the subsequent SQLite deletion fails. Recovery failure is explicit and typed.
- Added injected failure tests for scheduler cancellation, reminder settings persistence and failed reminder restoration; added restoration tests after failed learner-data deletion.
- Added real in-memory SQLite rollback tests for six-table learner-data deletion and weekly rest-day claims after a post-insert failure.
- Existing onboarding/profile/lesson-attempt rollback suites remain part of the acceptance suite.
- Focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698) passed all 22 steps. Task 05 is TESTED; counter advanced to **4/50**.


## 2026-12-07 — Task 06 verified: SQLite initialization and handle lifecycle

- Centralized close-on-initialization-failure across DB open, PRAGMA configuration, schema-version inspection and migration transactions. If closing fails too, the original initialization error is preserved.
- Hardened rejected-promise cleanup so only the failed initializer can clear its cached promise; later requests can retry.
- Added explicit `closeDatabase()` and development-only `closeIsolatedDatabaseForTesting()`, plus wait-before-reopen behavior for concurrent opens.
- Added `scripts/test-database-lifecycle.mjs` and `npm run test:database-lifecycle` for concurrency, injected failures, close-error precedence, retry, close/reopen and isolated QA DB lifecycle.
- Focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500) passed all 23 steps, including TypeScript, ESLint, SQLite migration, lifecycle and all local-data regression tests.
- Task 06 is TESTED; R-06 resolved. Progress advanced to **5/50**.


## 2026-12-07 — Task 07 verified: bounded history, streaming export and strict timestamps

- Added explicit overflow-safe read limits for resumable lesson attempts (100), materialized all-attempt history (5,000), streak activity rows (20,000) and rest-day rows (5,200). Overflow is a typed storage-read failure, never silent truncation.
- Added complete iterateAllAttempts() streaming through Expo SQLite getEachAsync(). Local data export now processes the complete cursor incrementally within a 2,000,000-character output budget and fails without returning partial JSON if the limit or cursor read fails.
- Added strict ISO-8601-with-timezone validation for rest-day claims and persisted claim timestamps, including calendar/leap-year/time/offset validation. Input errors and corrupt-row errors use typed safe messages.
- Moved profile presentation mapping from the data folder into the application layer and added automated boundary checks that domain code remains platform/application/data independent.
- Updated progress and privacy screens to present storage-limit failures safely and avoid offering retries when a limit is not retryable.
- Focused workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) passed all 26 steps, including Expo Doctor, TypeScript, ESLint, history/export/timestamp/boundary and existing local data regressions.
- Task 07 is TESTED; R-03 and R-04 resolved. Progress advanced to 6/50.


## 2026-12-07 — Task 08 verified: schema dictionary and migration policy

- Published `Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md`, an implementation-derived schema v5 reference covering seven tables, all DDL columns, two named indexes, table/column constraints, repository ownership and current data lifecycle.
- Documented learner-data export/deletion coverage, appearance preference separation/preservation, notification scheduler boundary, WAL/FK pragmas and migration v1–v5 transaction/rollback/forward-version behaviour.
- Explicitly separated current implementation facts from unapproved retention, backup, encryption, multi-account and future-cloud decisions.
- Added `scripts/test-schema-data-dictionary.mjs` and CI command `npm run test:schema-data-dictionary` to check that the documentation remains aligned with actual migrations and repositories.
- Focused workflow [47691539897](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47691539897) completed SUCCESS, all 27 steps including TypeScript, ESLint, schema parity, migration/lifecycle and local-data regression coverage.
- Task 08 is TESTED; progress advanced to **7/50 (14%)**.


## 2026-12-07 — Task 09 requirements reconciliation draft

- Added `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md`, an implementation-aware traceability matrix across the parent product pack, curriculum, Learning System, diagnostic, content library, AI and personalization specifications, plus Phase 2 decision gates.
- Records source authority, 29 requirement IDs, current validator/test/demo coverage, unresolved conflicts, rights/review gates and exact dependencies for canonical schema approval.
- Explicitly does not approve a schema, CEFR word allocation, rubric threshold, model, licensing rule or content publishing policy.
- Added `scripts/test-content-requirements-reconciliation.mjs` and focused CI registration. Workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) has not yet returned final verification; Task09 remains IN PROGRESS and the 7/50 counter is unchanged.


## 2026-12-07 — Task 09 verified; Task 10 approval brief prepared

- Task09 requirements reconciliation passed: focused workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398), 28/28 steps. Broader Android foundation workflow [47692959375](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959375) passed 78/78, including debug APK assembly and upload.
- Closed Task09 as TESTED; tracker advanced from **7/50 to 8/50 (16%)**, Page 2 is **1/8**.
- Prepared `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` with 10 proposed decisions, source conflicts, MVP schema boundaries and required reviewer sign-off. Task10 remains BLOCKED; no canonical schema or editorial lifecycle has been approved or implemented.

## 2026-12-07 — Task 46 verified: consolidated backend regression acceptance

- Added `scripts/test-backend-regression.mjs` and `npm run test:backend-regression`, consolidating 38 deterministic suites across domain rules, structural content validators, repositories, SQLite migrations/lifecycle and application integration.
- The runner validates its suite registration (no missing or duplicate files), executes suites independently, records every failure and returns a failing process status if any suite fails.
- Added `.github/workflows/backend-regression-acceptance.yml` with Expo Doctor, TypeScript, ESLint and the full regression matrix.
- Workflow [47760988014](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47760988014) completed SUCCESS; all 38 registered suites passed.
- Coverage includes event idempotency, transaction rollback, injected failure/recovery paths, migration upgrade/rollback, bounded export/read behavior, corrupt-row handling and application error/boundary checks.
- The content validator tests remain implementation-contract tests only; no canonical schema, production curriculum, content rights or AI model was approved.
- Task 46 is TESTED. Tracker advanced to **9/50 (18%)**; Page 6 is **1/8**.

## 2026-12-07 — Task 42 verified: learner routes use application-service boundaries

- Audited learner-facing routes against the local-first architecture and documented the results in `Docs/LEARNER_ROUTE_APPLICATION_AUDIT.md`.
- Moved notification live/cold-start response orchestration behind `src/application/localNotificationNavigation.ts`; the data adapter remains the sole owner of Expo Notifications. Added allowlisted Learn routing, duplicate-response suppression, response clearing and unsubscribe handling.
- Moved reminder system-settings access behind the `openLocalReminderSettings()` application use case; the screen no longer calls React Native Linking directly.
- Added route-boundary, notification-navigation lifecycle and reminder settings use-case tests. Expanded `npm run test:backend-regression` to 40 suites.
- Backend workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) passed Expo Doctor, TypeScript, ESLint and 40/40 suites. Local data workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) also passed.
- Preview/sample content and unavailable speech/AI features remain unchanged. Task 42 is TESTED; progress advanced to **10/50 (20%)**, Page 5 **1/8**.


## 2026-12-07 — Task 25 verified: approved lesson activity in Progress

- Added `src/application/progressSummary.ts`, a read-only projection over the complete local lesson-attempt cursor. Only lessons accepted by the existing `approved:<version>` convention contribute; sample preview, demo, draft and unknown versions are excluded.
- Required-activity counts reuse the existing completion domain rule. The summary distinguishes approved attempt lifecycle states and assigned/completed/pending required activity instances; it does not produce competency scores, CEFR estimates, mastery or recommendations.
- Connected the Progress screen to the application service while keeping sample preview history separate and retaining loading, empty and safe error states.
- Added five focused summary regression cases and registered the suite in the backend acceptance matrix (41 suites total). Updated the Progress UI contract and demo-progress copy test.
- Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) passed Expo Doctor, TypeScript, ESLint and **41/41 suites**.
- Android workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract, Android/web bundle exports and native project generation. Gradle debug APK assembly was still running at the time of this entry.
- Task 25 is TESTED at source/CI scope; physical-device acceptance is not implied. Tracker advanced to **11/50 (22%)**, Page 3 **1/9**.


## 2026-12-07 — Product-owner content architecture decision closeout

- Recorded the product owner's standing direction to apply production-grade recommendations to all remaining content architecture decisions.
- Updated Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md to v0.2 and created Docs/DECISIONS/DECISION_LOG.md.
- Added ADR-008–ADR-014 for UUIDv7 immutable identity/revisions, CEFR/competency/prerequisite modeling, editorial workflow/release gates, provenance and asset rights, assessment metadata boundaries, BCP 47 localization/variants, and SemVer/JSON Schema pack compatibility.
- Resolved DEC-02's remaining Activity/Task hierarchy as ordered Activity instances under Lesson, with reusable task/exercise definitions referenced by those activities.
- Product-owner design direction is recorded for DEC-01–DEC-10. Curriculum/English editorial sign-off remains pending; Hindi language review, assessment calibration, per-asset legal/licensing and engineering/security manifest gates are not implied.
- Task 10 remains BLOCKED. No canonical schema, importer, publisher, pack installer, scoring policy or production AI capability was implemented. Backend completion remains 11/50 (22%).

## 2026-12-07 — Task 25 Android build and artifact closeout correction

- Verified Android workflow 47765528827 completed all 74 steps successfully, including debug APK assembly and artifact upload.
- Artifact speakbuddy-android-debug ID 16036327732, 59,667,017 bytes; SHA-256 fb995e441f8eb8cfdc5db5f3f2653858260557a7ea080adfb05b82ce63e2b1f7.
- Verified backend workflow 47765528865 completed Expo Doctor, TypeScript, ESLint and all 41/41 regression suites.
- This correction supersedes the earlier Task 25 note that APK assembly was still pending. Physical Android acceptance remains deferred.


## 2026-12-07 — Task 10 curriculum and English editorial review preparation

- Added Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md (SB-REV-CURRICULUM-001 v0.1).
- The packet contains eight review outcomes with source traceability, explicit reviewer questions, exclusions and a sign-off record.
- Documented the Module/Unit hierarchy discrepancy between the Curriculum, Learning System and Content Library specifications.
- Clarified that CEFR descriptors are a reference framework to adapt to SpeakBuddy's learner context, while the seven SpeakBuddy competencies remain a separate product taxonomy.
- Preserved the distinction between product-owner design approval and independent curriculum/English editorial review.
- Task 10 remains BLOCKED. Packet status is IMPLEMENTED — NOT VERIFIED; no specialist sign-off or application implementation is claimed.


## 2026-12-07 — BL-15 Android pack-transfer execution policy

- Added ADR-015 and a dedicated BL-15 checklist.
- Selected an API-aware native policy: UIDT for long user-initiated transfers on API 34+, WorkManager for short/interruptible tasks and the older-Android compatibility path.
- Approved learner-started downloads only, one active large transfer, unmetered-by-default networking, per-transfer metered-data confirmation, explicit pause/resume/cancel and bounded retry.
- Kept transfer metadata local and pack bytes in app-private storage; verification and atomic installation remain separate from download completion.
- No native scheduler, downloader, remote worker, learner backend or network upload capability was added. Native implementation remains gated by BL-12/13/14 and the final pack contract.
- BL-15 is IMPLEMENTED — NOT VERIFIED at policy/documentation scope; the 50-task counter remains 11/50 (22%).


## 2026-12-07 — Full MVP frontend-first programme established

- Reconciled the original MVP feature list against the current learner routes and frontend completion matrix.
- Added `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md` with ten frontend workstreams (FE-UX-23–FE-UX-32): first launch/diagnostic, Learn/planning, lesson player, AI Talk, grammar/listening/pronunciation, vocabulary/review, progress, Pack Manager, profile/settings/privacy/reminders and frontend-wide acceptance.
- Preserved the complete MVP scope. Backend development is paused as the active queue until the frontend handoff gate is passed and the product owner authorizes backend resumption.
- Established deterministic preview-fixture rules and explicit UI capability boundaries so simulated AI, speech, assessment and learner progress cannot be mistaken for production evidence.
- Frontend implementation progress starts at 0/10; no new learner feature is claimed complete by this planning update. Backend tracker remains 11/50 (22%).


## Full MVP frontend programme — FE-UX-23 active — 7 December 2026
- Active tracker: `tasks/FRONTEND_MVP_COMPLETION_TRACKER.md`; full original MVP scope retained and frontend-first order preserved.
- Current task FE-UX-23: first-launch and diagnostic frontend. Its development-only diagnostic preview and contract test are implemented; Android packaging is not yet complete.
- TypeScript, ESLint, the diagnostic UI contract test, route registry and Browser UI smoke workflow `47854585526` passed. Android workflow `47854841639` had reached Gradle APK assembly at last check.
- Frontend implementation progress remains **0/10 completed** until FE-UX-23 passes its remaining acceptance. Backend tracker remains 11/50 and paused as the active work queue.


## 2026-12-07 — FE-UX-24 Learn, Path, Plan and weekly review

- Added a weekly review entry to Today/Learn, interactive four-week navigation in Learning Path and Plan, daily-goal display/edit navigation, seven-day schedule preview, and missed-session/reschedule UI states.
- Added the evidence-aware Weekly Review screen with verified local progress/streak reads, no-evidence state and temporary reflection selection.
- Added route registry coverage and automated `test:learning-plan-ui` checks to Android CI.
- The schedule and reflection controls are preview-only and not persisted. No adaptive plan engine or backend work was added.
- Android workflow `47856736091` and browser workflow `47856691419` are awaiting verification. FE-UX-23 APK packaging is also still pending and will be covered by the combined Android build.


## 2026-12-07 — FE-UX-24 accessibility and E2E hardening


- Follow-up hardening: week selectors are grouped as accessible tablists, reflection choices as a radiogroup, and `/weekly-review` is included in the safe learner return-path allowlist.
- Browser E2E smoke now includes `/weekly-review` in the full learner route matrix and exercises week selection, schedule toggles, missed-session rescheduling and weekly reflection selection.
- Latest Android verification workflow `47857705633` is pending; latest browser smoke workflow `47857698012` is running. FE-UX-24 remains IN PROGRESS until both are checked. The earlier Android run `47856736091` exposed two TypeScript issues; both were corrected in subsequent commits.


## FE-UX-24 — CI failure fixes and latest rerun — 7 December 2026

- Previous Android workflow `47857705633` failed in the older `test:learning-experience-contract` assertions because they expected obsolete Path/Plan copy and implementation expressions. Updated those assertions to the current four-week tabbed Path and Plan UI; no product behavior was weakened.
- Previous browser workflow `47857698012` exposed missing required `aria-checked` on schedule-day checkbox semantics in React Native Web. Replaced those controls with clearly labelled toggle buttons that expose selected/not-selected state and accessible hints; browser E2E assertions now exercise the real toggle and reschedule behavior.
- Latest Android foundation workflow: `47858631787` (run #486, source `3c43d7c74dd3f2bdcd08be5c6709d47ade755681`) — IN PROGRESS at checkpoint.
- Latest browser UI smoke workflow: `47858631719` (run #124, same source) — IN PROGRESS at checkpoint.
- Do not close FE-UX-23 or FE-UX-24 until the latest Android and browser workflows pass. FE-UX-24 remains IN PROGRESS; frontend progress remains 0/10 completed. Backend implementation remains paused at 11/50.


## 2026-12-07 — FE-UX-23 and FE-UX-24 verified complete

- Android foundation workflow [47863002782](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002782) completed SUCCESS on commit `471fecb8084e9078bb55c1107f2f967070b2a55d`, including TypeScript, ESLint, frontend regression suites, native Android project generation, speech-module autolinking, Gradle debug APK assembly and artifact upload.
- Browser UI smoke/responsive workflow [47863002784](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002784) and backend regression acceptance [47863002987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002987) completed SUCCESS.
- Uploaded debug APK artifact: `speakbuddy-android-debug`, ID `16080743379`, 59,667,030 bytes; SHA-256 `5e2b536f333d574b612f1f6a7431cb5a3b3819178d120d5bb005a920d1ca00b9`; expires 14 December 2026 16:30:28 UTC.
- FE-UX-23 and FE-UX-24 are marked COMPLETE; frontend progress is now **2/10**. Next workstream: FE-UX-25, complete lesson player UI.
- Backend remains **11/50 (22%)** and paused. CI/debug APK success does not close physical Android device acceptance or authorize backend resumption.

## FE-UX-25 verification iteration — 7 December 2026

- Current FE-UX-25 implementation includes pause/resume and confirmed exit. It remains **IN PROGRESS**; frontend completion stays **2/10**.
- The browser smoke failure on run [47868206339](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47868206339) was traced to custom accessibility labels that overrode the visible button names. The screenshot showed the controls rendered; the smoke test could not resolve their accessible names. The overrides were removed so accessible names match visible labels.
- The Android debug build on run [47868206382](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47868206382) reached Gradle packaging but Maven Central returned HTTP 429 while resolving `com.google.code.gson:gson:2.9.1`. The Android workflow now retries the Gradle debug build up to three times with increasing waits for transient repository/network failures.
- No lesson-player feature or backend scope was removed. Re-run browser, Android and backend regression gates against the updated branch head before accepting FE-UX-25.
- The previous Android attempt did not upload an APK. The browser attempt uploaded diagnostic screenshots artifact `speakbuddy-web-ui-smoke` (artifact ID `16083165643`).


## 2026-12-07 — FE-UX-25 lesson activity UI prototype

- Added \`src/components/LessonActivityPanel.tsx\` with purpose-built Repeat, Read Aloud, Sentence Completion, Quick-fire Q&A, Listen-and-pick and Guided Dialogue surfaces.
- Added response entry, optional sample/hint disclosure, retry feedback, sentence-response reset, accessible live feedback and radio-choice interaction.
- Added read-only previous-activity review in the lesson player while preserving the active local attempt pointer.
- Preserved pause/resume, exit confirmation, local position recovery and a summary that explicitly does not claim learner performance.
- Expanded UI contracts, lesson-session state-machine assertions and browser E2E coverage for all six activities and their principal interactions.
- Source checkpoint: \`f67f7a4ba6ccff7561219544949f26ba2052fbe5\`.
- Backend regression workflow [47885826616](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826616) passed; Android workflow [47885826349](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826349) and browser workflow [47885826307](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826307) were still running at the last check.
- FE-UX-25 remains IN PROGRESS pending final Android/browser gates and remaining acceptance.
- No production AI, microphone, audio, cloud, assessment or backend functionality was introduced.


## 2026-12-07 — lesson player recovery verification

- Extended browser E2E to reload during Quick-fire Q&A and verify the current activity index is restored while the temporary text response is not persisted.
- Browser workflow [47887106772](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106772) passed learner journey, responsive and WCAG 2.2 AA checks; artifact \`16088464244\`.
- Backend regression workflow [47887106551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106551) passed.
- Android workflow [47887106576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106576) passed code-level checks and native generation/autolinking; Gradle APK assembly remained in progress.
- Source checkpoint: \`f279d9c491424fc5d8264936c1d815049f894f39\`. FE-UX-25 remains IN PROGRESS.

## 2026-12-08 — FE-UX-30 Pack Manager implementation checkpoint

- Added a separate UI-only offline state and explicit recovery action to the Pack Manager transfer walkthrough.
- Added a separate installed-pack removal confirmation/result preview. It uses a hypothetical fixture and makes clear that no pack is installed or removed; learner progress, lesson history and profile settings are preserved.
- Kept the actual pack catalogue source-backed. Production lesson packs remain not integrated; speech/model packs remain blocked by runtime, exact-artifact metadata and redistribution review.
- Expanded Pack Manager source-contract tests and browser E2E coverage for offline recovery, removal confirmation, cancel/keep, confirm and result states.
- No downloader, network request, storage inspection, file operation, installer, scheduler or learner-record write/delete was introduced.
- Source commit: `b659707f9ead46aa89a0731d57ef8a668127f8e9`, branch `feat/android-frontend-foundation`.
- [TESTED] Backend regression workflow [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822) completed SUCCESS.
- [TESTED] Browser UI smoke/responsive workflow [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085) completed SUCCESS; screenshot artifact `16169909575`.
- [IN PROGRESS] Android workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) passed source checks and reached Gradle debug APK assembly; APK assembly/upload had not completed at this checkpoint.
- FE-UX-30 remains IN PROGRESS and frontend completion remains 7/10. Backend remains 11/50 (22%), paused.

## 2026-12-08 — FE-UX-30 verified closeout

- Marked FE-UX-30 Pack Manager UI complete for automated CI acceptance after the same source revision passed browser UI/responsive, backend regression and Android foundation workflows.
- Android workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) completed SUCCESS with all 79 steps and uploaded `speakbuddy-android-debug` artifact ID `16170763511` (59,667,021 bytes).
- FE-UX-30 is closed in the 10-workstream frontend tracker. Frontend progress is **8/10**; FE-UX-31 is now active. Backend remains paused at 11/50.

## 2026-12-08 — FE-UX-31 profile and settings accessibility checkpoint

- Added explicit `aria-checked` and checked accessibility state to the five-step profile editor's radio options.
- Corrected the reduced-motion system preference failure state to say `Unavailable` rather than remain at `Checking system preference`.
- Extended the browser learner journey to include Settings home/categories, Learning settings, Accessibility settings, browser-disabled reminder controls, Storage-to-Pack-Manager navigation and the privacy-notice details/return journey.
- Extended profile editor and settings accessibility contracts. No new persistence or backend implementation was introduced.
- Source commit: `81127cf9506aa46a861cd730555e6fd68adc47f3`.
- Android [48117900502](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900502), browser [48117900532](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900532), backend regression [48117900658](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900658) and local-data boundary [48117900551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900551) are the verification runs for this checkpoint.

## 2026-12-08 — FE-UX-31 E2E harness corrections

- Added a route-render wait before checking the five-step profile editor radio controls.
- Updated the unsupported browser reminder assertion to target the single labelled native input; React Native Web also exposes a visible wrapper with the same switch role.
- No learner-facing behavior or underlying profile/reminder service was changed by these test corrections.
- Source commit: 09713526cd1b7786720cd3a5c4a8336ac8b9385e.
- Verification: Android [48120673000](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673000), browser [48120673293](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673293), backend [48120673127](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673127); results pending.


## 2026-12-09 — FE-UX-31 verified closeout; FE-UX-32 opened

- Closed FE-UX-31 for automated CI acceptance after browser, backend and Android foundation workflows passed on the same source revision `8a9576d41feef4961c45e0f7bcad53a1f001af6f`.
- Android foundation [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296): SUCCESS, 80/80; debug APK artifact `16197848785`, 59,667,011 bytes.
- Browser UI/responsive [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294): SUCCESS, 12/12; screenshot artifact `16197357612`.
- Backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327): SUCCESS, 11/11.
- Added profile reload persistence and explicit privacy-control review/confirmation contract coverage. No app data model or backend feature changed.
- Frontend counter moves to **9/10**; FE-UX-32 is now active. Backend remains paused at 11/50 (22%). Device-only acceptance remains separate.

## 2026-12-09 — FE-UX-32 accessibility and consistency checkpoint

- Added web dialog keyboard focus management (initial focus, focus trap, Escape dismissal and focus restoration) and extended browser coverage for modal semantics and keyboard behavior.
- Added explicit `:focus-visible` rings for light and dark themes.
- Corrected destructive-action text contrast with theme-specific tokens and corrected selected radio-indicator contrast using the theme background token.
- Extended source-level accessibility and theme-contrast assertions; accepted valid hex and RGBA theme tokens without weakening the color checks.
- Browser UI/responsive [48228349669](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228349669) passed 12/12; screenshot artifact `16249430683`.
- Backend regression [48228636013](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228636013) passed 11/11 on commit `939526d545bf5e3e9153dd9957fdb231f4b63728`.
- Android foundation [48228635979](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48228635979) passed 76/76 on the same commit and uploaded APK artifact `16249589104` (59,667,030 bytes; SHA-256 `37339787d13e51ad2a97f9807c70a378aa4bd1bad357dcf190ac45175c3e6f86`).
- Browser validation was on the immediately preceding app-source checkpoint; the later change corrected only the palette test matcher for valid RGBA tokens.
- FE-UX-32 remains IN PROGRESS. Frontend completion remains **9/10**; backend remains **11/50 (22%)**, paused. Physical Android device acceptance remains open.

## 2026-12-09 — Frontend automated acceptance closeout

- Added the Language Worlds preview to Learn: World 01 — Everyday English, with vocabulary, grammar in context, natural phrases and a speaking goal joined inside one mission.
- Connected the first mission to the lesson detail view and kept future missions explicitly planned/not authored.
- Added browser E2E coverage for Learn → world → first mission → Back, with world and mission screenshot baselines and accessibility/overflow assertions.
- Added `FRONTEND_BACKEND_INTEGRATION_HANDOFF.md` and `FRONTEND_ACCEPTANCE_REPORT.md`.
- Android foundation [48240235577](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235577) passed 80/80 and uploaded debug APK artifact `16254741331`.
- Browser UI/responsive [48240235576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235576) passed 12/12 and uploaded screenshot artifact `16252869979`.
- Backend regression [48240235603](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235603) passed 11/11.
- FE-UX-32 is complete for automated CI acceptance; frontend programme is now **10/10**. Physical-device acceptance remains open. Production curriculum/content, diagnostic, adaptive learning, Core-3000, speech/AI and pack-delivery integrations remain separate backend/content/native work.
