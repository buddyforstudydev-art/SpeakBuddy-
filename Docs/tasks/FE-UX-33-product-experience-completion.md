# FE-UX-33 — Product experience completion across all learner tabs

**Status:** IN PROGRESS  
**Branch:** `feat/android-frontend-foundation`  
**Planning date:** 9 December 2026  
**Parent scope:** Android-first SpeakBuddy learner application  
**Architecture guardrail:** Preserve offline-first, device-local learner data, existing five-tab navigation and preview/production boundaries.

## Objective

Turn the existing frontend foundation into a coherent, discoverable and testable learner experience. Work from the repository's approved product specifications and current source; do not restart completed frontend work or replace the existing architecture.

The workstream covers first-launch discoverability, the Learn dashboard, all five tabs, nested learner routes, real interaction paths, empty/loading/error/unavailable states and quality verification. Implement available local functionality. Keep unavailable production services explicitly gated rather than simulating them.

## Execution order and checklist

### FE-UX-33A — First-launch journey and safe preview access

- [x] [IMPLEMENTED] Provide a development-only entry from Me to inspect Welcome → Privacy → five-question Onboarding → Diagnostic even when a completed local profile exists.
- [x] [IMPLEMENTED] Preview onboarding does not save draft answers or complete/replace the existing learner profile; preview diagnostic does not defer or change saved diagnostic state.
- [x] [IMPLEMENTED] Normal production route guards remain unchanged; preview access is development-only and requires an existing active local learner session.
- [x] [TEST ADDED] Add focused route/onboarding regression assertions for preview mode and data-isolation guards.
- [x] [IMPLEMENTED] Preview diagnostic returns to the existing learner space (or a validated internal return route) without changing local learner data.
- [ ] [DEVICE CHECK PENDING] Confirm the above on a physical Android device using the runbook; CI source checks do not replace device verification.

### FE-UX-33B — Learn dashboard and learning-path experience

- [x] [IMPLEMENTED] Improve visual hierarchy and primary-action clarity using existing theme tokens and reusable components on Learn and Path.
- [x] [IMPLEMENTED] Make learning entry points discoverable: resume lesson, today's sample, Language Worlds, mission, contextual Grammar in Use, Practice, Words, sample review, Progress, Path, Plan and Weekly Review. Me now also includes direct Plan, mission and contextual Grammar entries.
- [x] [PRESERVED] Keep sample path and mission content explicitly labelled; do not imply an assessed or personalized plan.

### FE-UX-33C — Practice tab and speaking routes

- [x] [ROUTE CONTRACTS ADDED] Practice hub exposes Free Talk, Role-play, Grammar, Listening, Pronunciation, Debate and Group Discussion at their intended routes.
- [x] [SOURCE/ROUTE CONTRACTS TESTED] Verify Practice card destinations and route recovery paths for Free Talk, Role-play, Grammar, Listening, Pronunciation, Debate and Group Discussion.
- [x] [PREVIEW BOUNDARIES TESTED] Keep Free Talk and Role-play scripted previews clearly separated from live AI/audio capability.
- [x] [AVAILABILITY STATES TESTED] Keep Listening, Pronunciation, Debate and Group Discussion in truthful preview/Phase 2 states until dependencies are approved and implemented.
- [ ] [DEVICE CHECK PENDING] Confirm every Practice route and recovery path on a physical Android device; verify touch, keyboard and screen-reader usability.

### FE-UX-33D — Words and contextual grammar

- [x] [TESTED] Verify vocabulary search, combined part-of-speech/topic filters, word detail, mission-linked word routes and sample review navigation through focused source-contract assertions.
- [x] [PRESERVED] Sample vocabulary and the temporary review queue remain separate from the approved Core-3000 catalogue, retained-word evidence and persistent spaced repetition.
- [x] [IMPLEMENTED] Connect the first Language World mission as a navigable learning loop: Words → Grammar in Use → Natural phrases → Guided sentence practice → Speaking brief → Retrieval, with routes back to the mission and truthful preview boundaries.
- [ ] [DEVICE CHECK PENDING] Verify the connected mission loop on a physical Android device and confirm all controls remain usable with keyboard and screen reader.

### FE-UX-33E — Progress and learner profile

- [ ] [DEVICE CHECK PENDING] Complete physical-device verification of verified activity, sample history, skill details, weekly review and empty/error recovery paths.
- [x] [SOURCE CONTRACTS ADDED] Cover Progress evidence/sample separation, skill-detail evidence requirements, Weekly Review loading/error/empty states, retry, temporary focus selection and return navigation.
- [x] [ROUTE CONTRACTS ADDED] Me exposes profile view/edit, progress, reminders, review, packs, privacy/data and settings quick links; all feature routes have directory coverage.
- [x] [TESTED — SOURCE/CI] Reviewed all seven Settings sections, Settings landing navigation, reminder permission/scheduling/recovery states, local-only Privacy & Data export/deletion boundaries, and Pack Manager filter/search/visual-only transfer/removal boundaries. Focused learner-evidence/settings contracts passed in Android workflow 48610073330. Physical Android interaction remains separate.
- [x] [PRESERVED] Do not manufacture scores, CEFR placement, learning minutes, vocabulary coverage, mastery or AI feedback.

### FE-UX-33F — Cross-tab quality and release evidence

- [x] [SOURCE CONTRACTS PASSED] Focused Practice, vocabulary, learner-evidence, profile/settings and Weekly Review contracts passed in the Android foundation workflow.
- [x] [BROWSER CHECKS PASSED] Browser route/viewport/accessibility smoke workflow completed successfully for the current UI source baseline.
- [x] [BROWSER CHECKS PASSED] Browser UI smoke/responsive workflow 48598499987 completed successfully on source checkpoint `d0636fd9ccefaa75bceed8e1e02b3de4a0c28023`.
- [x] [ISOLATED RUNTIME LAB PASSED] Runtime Lab workflow 48600947524 passed on source checkpoint `64fec787b76370b0842ce4aa529caa1c2dbf0325`; this does not verify the learner app's Android package.
- [x] [TYPECHECK AND LINT PASSED] On the first repair commit, Android workflow 48608488513 and backend workflow 48608488914 both passed TypeScript and ESLint.
- [x] [STREAK REGRESSION TESTS PASSED] On test commit `f251db370537a4ccb523c7ac695ff9a410107f3a`, the Android foundation workflow reached and passed the streak/rest-day regression suite after the VM-backed assertions were corrected.
- [x] [LOCAL DATA CONCURRENCY TESTS PASSED] On commit `aa7c737b8c2defa452b695b7002331b1eccda807`, the local learner-data export/deletion suite passed, including concurrent delete sharing and serialized exclusive snapshots.
- [x] [SETTINGS/REMINDER/PRIVACY/PACK CONTRACTS TESTED] Android workflow 48610073330 passed the route/settings contract after matching the all-caps visual-only label. The session mutation test now uses an explicit transaction-start signal; async-resource contract tests now verify the current guarded `setSnapshot` flow.
- [x] [ANDROID PACKAGE TESTED] Android workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330) completed SUCCESS, 82/82 steps, on app/test checkpoint `f41590802418a0b58022e5dbd5864af104b3faaa`. Uploaded `speakbuddy-android-debug` artifact ID `16435259494` (59,666,348 bytes; archive SHA-256 `fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f`; expires 17 December 2026 18:08:57 UTC). This is a CI debug APK, not a signed release.
- [ ] [DEVICE ACCEPTANCE PENDING] Install artifact `16435259494`, cold-launch and complete the device checks in `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`. CI/browser success is not device acceptance.
- [x] [DOCS CLOSEOUT — CI CHECKPOINT] Synchronized implementation status, frontend completion matrix, changelog, AI handoff, README, INDEX, roadmap, dependency audit, Android Studio deferred-work log and this checklist with the verified APK evidence. Physical-device results remain open.

#### FE-UX-33F.1 — Restore the TypeScript CI gate

**Status:** COMPLETE — automated source/regression and Android package acceptance

**Ordered subtasks**
1. [TESTED] Narrowed the validated `wallDurationMs` field before comparison; native speech diagnostics regression tests passed in Android workflow 48610073330.
2. [TESTED] Preserved the `RestDayClaimResult` literal-union return type inside the coalesced asynchronous claim operation; TypeScript and streak regression tests passed in Android workflow 48610073330.
3. [TESTED] Correct the VM-backed streak regression assertions to verify shared-promise identity and both returned status values without requiring distinct result objects or cross-realm prototype equality; streak regression suite passed in Android workflow 48608903842.
4. [TESTED] Replace one-microtask timing assumptions in local learner-data concurrency tests with explicit signals for delete-operation start and first exclusive transaction start; both affected learner-data assertions passed in Android/local-data workflows on `aa7c737`.
5. [TESTED] Corrected the Pack Manager label matcher, replaced session-queue timing assumptions with an explicit transaction-start signal, and aligned async-resource assertions with the guarded `setSnapshot` implementation. Android workflow 48610073330 passed all three suites.
6. [TESTED] Re-fetched the active feature branch before each edit and limited changes to the two compiler-narrowing fixes and regression-test expectations/synchronization; no product behavior or schema changed.
7. [TESTED — SOURCE/REGRESSION] Android workflow 48610073330 passed TypeScript, ESLint and all registered regression/contract steps. Backend workflow 48610073400 passed all 47/47 suites (11/11 workflow steps). Android APK packaging is tracked separately below.
8. [TESTED] Android workflow 48610073330 completed SUCCESS (82/82); APK artifact 16435259494 uploaded. Implementation status, frontend matrix, changelog, handoff, indexes, security backlog and device runbook are synchronized. Preserve physical-device checks as a separate gate; do not count a Runtime Lab workflow as learner-app acceptance.

**Acceptance criteria**
- `npm run typecheck` passes without suppressions or broad casts.
- The PCM diagnostics validator still rejects non-numeric and invalid measurements.
- The weekly rest-day claim still returns only the declared status literals and coalesces concurrent claims.
- Backend and Android workflows pass; Android APK artifact is uploaded.
- No SQLite schema, learner data, production AI, cloud service, or product behavior is changed.

## Acceptance criteria

1. A developer can inspect the real first-launch screens from the Me tab without deleting or altering existing learner data.
2. Normal production routing is unchanged.
3. Every visible primary action in all five tabs leads to a valid route or a clearly explained, truthful unavailable state.
4. Every implemented local preview is interactive and recoverable; no preview is represented as production AI, assessment or approved curriculum.
5. Existing navigation, database schema, offline-first guarantees, privacy boundaries and automated accessibility assertions are preserved.
6. Implementation and test status are reported separately using the project task-state vocabulary.

## Current checkpoint

- [SOURCE] Existing automated frontend programme: 10/10 workstreams completed for CI acceptance.
- [SOURCE] Active code branch: `feat/android-frontend-foundation`.
- [SOURCE] Latest branch head at task creation: `efadb7a609e7172ae04c8e6f3b93908365b3af45`.
- [SOURCE] Existing frontend already contains Welcome, Privacy, five-question Onboarding, Diagnostic briefing, five tabs, Language Worlds, lesson player, Words, Practice, Progress, Me, Settings and Pack Manager routes.
- [CLOSED IN SOURCE] A development-only first-launch preview is available from Me. It uses temporary onboarding state and bypasses persistence/defer writes; root route access requires an existing active local learner profile. Physical-device confirmation remains open.
- [OPEN] Production diagnostic, approved curriculum/content, adaptive plan generation, Core-3000 review integration, production speech/AI and pack installation remain gated in the backend/content handoff.

## Change log

| Date | Change |
|---|---|
| 9 December 2026 | Created workstream after product-owner request to complete the experience across all learner tabs. FE-UX-33A selected first. |
| 10 December 2026 | Closed FE-UX-33A at source scope: Me development entry, temporary onboarding preview state, no draft/profile/diagnostic writes, active-session route guard and return to existing Learn session. Added focused source-contract regression coverage. Physical-device verification remains pending. |
| 10 December 2026 | Expanded Me feature directory with direct Plan & schedule, Meet someone new mission and contextual Grammar routes. Marked FE-UX-33B source scope implemented; added route-return assertions for Free Talk, Role-play, Grammar and Phase 2 speaking routes. |
| 10 December 2026 | Added Me quick-link regression coverage for profile editing, Progress, reminders, review, Pack Manager, Privacy & Data and Settings. Completed source review for all Settings sections, reminder lifecycle, local Privacy & Data controls and Pack Manager’s no-network/no-file preview boundary; FE-UX-33E source/CI verification passed in Android workflow 48610073330. |
| 10 December 2026 | Connected the first Language World mission into an explicit Words → Grammar → Phrases → Guided Practice → Speaking → Retrieval navigation loop. Added UI contract assertions for each transition; all interactions remain temporary previews and do not create progress or mastery records. |
| 10 December 2026 | Added explicit regression coverage for vocabulary search, both composable filter dimensions, accessible radio state, empty-result reset, word detail, mission-linked grammar and sample review routing. Closed FE-UX-33D at source/test scope; physical-device verification remains pending. |
| 10 December 2026 | Added Weekly Review source-contract coverage for loading, error/retry, no-approved-evidence, preview separation, accessible temporary focus selection and route recovery. FE-UX-33E source verification expanded; physical-device checks remain open. |
| 10 December 2026 | Closed FE-UX-33C at source/route-contract scope: Practice destinations, route recovery and preview/Phase 2 boundaries are covered by regression tests. Physical Android interaction and accessibility checks remain pending. Updated FE-UX-33F to distinguish passed browser/source checks from pending APK packaging and device acceptance. |
| 11 December 2026 | Closed FE-UX-33F.1 after Android workflow 48610073330 passed 82/82 steps and uploaded debug APK artifact 16435259494 (59,666,348 bytes; archive SHA-256 fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f). Backend regression 48610073400 passed 47/47 suites. APK is available for manual device acceptance; physical installation, cold launch, TalkBack, 200% font scale, SQLite restart and notification/device checks remain open. |
