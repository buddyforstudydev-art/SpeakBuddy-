# SpeakBuddy Documentation Index

## Product and architecture authority
- Product & Engineering Documentation Pack.md — authoritative product requirements, system architecture, model evaluation, vocabulary, adaptation, data, testing and privacy.
- UI-UX-Instructions.md — page-by-page learner UI, shared design system, interactions and navigation.
- ROUTES_AND_NAVIGATION.md — proposed logical routes and navigation guards; reconcile with accepted ADR-001 before adding routes.
- FEATURES_AND_USER_FLOWS.md — MVP journeys and phase boundaries.
- USER_AND_ADMIN_EXPERIENCE_SPECIFICATION.md — learner experience and open product decisions.
- TESTING_AND_ACCEPTANCE_CRITERIA.md — test strategy and acceptance gates.
- ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md — exact physical Android installation, visual, TalkBack, persistence and privacy acceptance steps.
- ANDROID_STUDIO_DEFERRED_WORK.md — separate list of Android Studio, SDK, emulator and physical-device tasks deferred while source development continues.
- SPEECH_RUNTIME_FEASIBILITY_SPIKE.md — Android native PCM input proof of concept, candidate speech runtimes and device validation plan.
- ERROR_HANDLING_AND_RECOVERY.md — failure and recovery behaviour.

- FRONTEND_COMPLETION_MATRIX.md — screen-by-screen MVP implementation status, integration boundaries, test evidence and remaining production/device gates.

## Phase 2 planning
- PHASE_2_DEBATE_AND_GROUP_DISCUSSION_PRODUCT_BRIEF.md — planning brief for Phase 2 AI Debate and simulated AI Group Discussion; proposed flows, defaults, architecture, safety, dependencies and open decisions.
- PHASE_2_DEBATE_AND_GROUP_DISCUSSION_UX_FLOW_INVENTORY.md — proposed screen inventory, learner flows, session states, accessibility and recovery requirements for Phase 2.

## Phase 2 planning
- PHASE_2_DECISION_REGISTER.md — source-vs-proposal decision log, unresolved product/curriculum/assessment/privacy decisions and implementation gates for Phase 2.
- PHASE_2_CURRICULUM_AND_CONTENT_REVIEW_WORKSHEET.md — proposed topic candidates, review template, qualitative evidence dimensions and curriculum/safety sign-off worksheet.

## Current continuation task — 11 December 2026

- `tasks/FE-UX-33-product-experience-completion.md` — active frontend workstream across all learner tabs. FE-UX-33A–33D are closed at source/automated-test scope; FE-UX-33E route review and FE-UX-33F release evidence are being verified. Physical Android acceptance remains separately open.
- Current code/test checkpoint: `f41590802418a0b58022e5dbd5864af104b3faaa`.
- Backend regression workflow [48610073400](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400) completed SUCCESS (47/47 suites). Android workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330) completed SUCCESS (82/82) and uploaded debug APK artifact [16435259494](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330/artifacts/16435259494). The immediate next gate is manual Android installation and device acceptance using ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md; FE-UX-33 device checks are tracked as AND-24.
- The committed dependency tree has a newly observed npm audit summary of 30 advisories (23 moderate, 6 high, 1 critical); follow BL-54 and DEPENDENCY_SECURITY_AUDIT.md. No forced upgrades/overrides are approved.

## Current continuation task
- `tasks/feat-android-frontend-foundation.md` — FE-UX-06 through FE-UX-09 are TESTED at source/automated-CI level; FE-UX-07/08/09 closeout evidence is workflow 47543376464 and APK artifact 15943411074. Physical-device acceptance remains deferred.

## Security and release readiness
- DEPENDENCY_SECURITY_AUDIT.md — current npm audit findings, failed candidate remediation evidence and SDK-compatible fix/verification procedure.
- SECURITY_AND_PRIVACY.md — learner-data, runtime, network and privacy security boundaries.

## Engineering status and decisions
- IMPLEMENTATION_STATUS.md — current milestone state and verification checklist.
- VERIFIED_PROGRESS_SUMMARY.md — versioned local read model for approved lesson activity completion, explicit preview separation and non-proficiency interpretation.
- AI_HANDOFF.md — instructions and verified next task for the next development session.
- DECISIONS/ADR-001-android-app-foundation.md — accepted Android framework, navigation and scope decision.
- DECISIONS/ADR-002-android-speech-capture-spike.md — development-only Android AudioRecord feasibility spike; production speech runtime remains open.
- DECISIONS/ADR-003-local-practice-streak-and-rest-day-policy.md — local practice-day qualification, time-zone semantics and non-monetized weekly recovery decision.
- DECISIONS/ADR-004-local-learner-data-export-and-deletion.md — JSON export allowlist, native share-sheet handoff and learner-owned SQLite deletion boundary.
- DECISIONS/ADR-005-learner-preference-editing.md — validated, transactional local preference changes without diagnostic or automatic plan recalculation.
- DECISIONS/ADR-006-responsive-vocabulary-master-detail.md — tablet-width vocabulary list/detail layout, phone route fallback and accessibility boundary.
- DECISIONS/ADR-007-device-local-appearance-preference.md — System/Dark/Light app appearance selection, SQLite v5 persistence and NativeWind integration.

## Project tracking
- IMPLEMENTATION_STATUS.md — milestone status and verification evidence.
- AI_HANDOFF.md — latest verified continuation point.
- tasks/feat-android-frontend-foundation.md — branch-specific frontend completion checklist.
- ROADMAP_BACKLOG.md — future work and external gates.

## Change history
- ../CHANGELOG.md — implementation changes by version.

## Documentation rules
- The parent Product & Engineering Documentation Pack remains authoritative.
- Labels such as PROPOSED, ASSUMED and OPEN retain their meaning; do not silently promote them to approved requirements.
- Verify all implementation claims against the active branch code.
- Update implementation status, changelog, relevant decision records and AI_HANDOFF.md at the end of every development session.


## Current active frontend task
- tasks/feat-android-frontend-foundation.md — FE-UX-10 local reminders are TESTED by workflow 47547477986. FE-UX-11 local practice streak and weekly recovery is implemented on the active branch; full CI verification is pending. Physical-device acceptance remains separately tracked.


## Current active tasks
- `tasks/feat-android-frontend-foundation.md` — FE-UX-11 streak and weekly recovery, FE-UX-12 local data export/deletion, FE-UX-13 responsive tablet/foldable navigation. The combined source checkpoint is pending full CI and device acceptance.


## Additional acceptance runbook
- `ANDROID_STUDIO_DEFERRED_WORK.md` — AND-20 local export/deletion and AND-21 responsive tablet/foldable acceptance remain DEFERRED until physical Android evidence is recorded.


## Current active frontend task
- `tasks/feat-android-frontend-foundation.md` — FE-UX-14 editable device-local learner preferences; full CI and physical Android acceptance pending.


## Latest CI evidence — 6 December 2026
- Android workflow `47629933249` passed on branch head `6ef917367e80e6e62f4523f945af4458fa145bf1`; debug APK artifact `15979602894`.
- Browser workflow `47629933155` passed; responsive UI screenshot artifact `15979287647`.
- FE-UX-11–FE-UX-15 and BL-23–BL-26 are TESTED at automated CI scope. Physical Android acceptance remains deferred under AND-19–AND-22.


## Current accessibility continuation
- `tasks/feat-android-frontend-foundation.md` — FE-UX-16 shared accessibility contracts and expanded Welcome/Privacy browser audit. Browser workflow 47637106329 passed; Android workflow 47637173411 has passed the focused accessibility step and is awaiting final APK assembly/upload.

## Latest frontend continuation — 6 December 2026
- `tasks/feat-android-frontend-foundation.md` — FE-UX-18 local System/Dark/Light appearance preference. Browser workflow 47660590725 passed the learner journey, axe, checked-state and reload-persistence tests; Android workflow 47660609731 is at the Gradle APK assembly gate. Device acceptance remains AND-23.
- `FRONTEND_COMPLETION_MATRIX.md` — current verification boundaries, browser E2E evidence and device acceptance status.

## Latest FE-UX-18 verification — 6 December 2026

- Browser workflow [47660590725](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47660590725) completed SUCCESS on app source commit `9958290cfc33c045c99d84b82069ae3dece891c8`; screenshot artifact `15992193885`.
- Android workflow [47660609731](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47660609731) is on source commit `aed45408145c43a1796b295ea80d238a8b193352`; all steps through local speech autolinking and the appearance regression have passed, while Gradle APK assembly/upload remains in progress.
- FE-UX-18 / BL-49 remains IN PROGRESS until Android workflow completion. Native theme lifecycle, restart and TalkBack checks remain deferred under AND-23.


## Latest frontend status — FE-UX-18 / FE-UX-19 (6 December 2026)
- Device-local System/Dark/Light appearance preference is implemented and browser-tested; see ADR-007 and BL-49. Browser workflow 47661313286 passed actual rendered theme-surface checks plus selection, persistence, axe and overflow (artifact 15993355811).
- FE-UX-19 / BL-50 now adds route-level axe and overflow checks for the remaining learner screens. Browser workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) passed 23 secondary routes at 390×844 plus six routes at 768×1024 and 1280×900 (12/12 steps, artifact 15992952661). Role-play contrast, OptionCard radio state, Daily Reminder switch state and Pack Manager success contrast fixes are included. Added a Grammar radio interaction check for initial unchecked state and single-choice selection. Browser workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) passed the Grammar radio interaction and full route matrix (12/12 steps, artifact 15994166968). Current Android workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is validating the native build.
- AND-23 OS theme, restart, TalkBack and large-font device acceptance remains deferred.

## Latest frontend continuation — 6 December 2026

- FE-UX-21 / BL-52 passed browser accessibility and responsive verification for all 25 learner routes at four viewports (100 combinations); workflow 47673221408, artifact 15997474099.
- The current app source is represented by Android APK artifact 15996204278 from successful workflow 47668675021. Branch tip bd2dfd4386aa246606cd4dfca7bac2013edd9284 contains only the expanded browser test script.
- Physical Android acceptance remains open under AND-01–AND-23. Start with ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md; CI and browser checks do not close native device gates.
- No new production AI, curriculum or Phase 2 work is authorized by the UI prototypes. Follow ROADMAP_BACKLOG.md and PHASE_2_DECISION_REGISTER.md for gated work.

## Backend implementation

- BACKEND_IMPLEMENTATION_PLAN.md — local-first backend scope, current implementation baseline, backend workstream sequencing and the explicit curriculum/content/licensing/AI gates.
- LEARNER_ROUTE_APPLICATION_AUDIT.md — Task 42 route-to-application-service audit, native/data boundary corrections and CI acceptance evidence.
- API_AND_DATA_CONTRACTS.md and Technical_Architecture_and_Database_Specification.md remain authoritative for the no-conventional-MVP-backend boundary.


## Persistent backend completion tracker — 6 December 2026

- `tasks/50-task-backend-completion-tracker.md` — canonical six-page, 50-task progress counter. Read this first when resuming backend work in a new chat. Current verified progress: 2/50; Task 03 audit is complete and Task 04 is next. Task 02 remains a deferred physical Android SQLite acceptance gate.


## Local repository audit — 6 December 2026

- `LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md` — source-level inventory and audit of the six current local learner repositories, existing CI coverage, approval gaps and remediation findings R-01–R-06. Task 03 is complete; next executable task is Task 04.


## Backend task tracker — 7 December 2026
- `tasks/50-task-backend-completion-tracker.md` is the authoritative six-page/50-task counter. **3/50 (6%)** completed; Page 1 is **3/8**.
- Task 04 is TESTED by focused data-boundary workflow [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842). Tasks 01, 03 and 04 are closed.
- Task 05 is the active task: transaction rollback/failure-injection and OS notification/database reconciliation (audit R-05). Task 02 physical Android persistence remains DEFERRED.


## Backend task tracker — Task 05 complete — 7 December 2026
- Canonical tracker `tasks/50-task-backend-completion-tracker.md`: **4/50 (8%)**, Page 1 **4/8**.
- Task 05 transaction rollback and reminder/SQLite reconciliation passed focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698), 22/22 steps.
- Task 06 is next: database initialization concurrency, failed-open cleanup and close/reopen lifecycle. Task 02 physical Android restart remains deferred.


## Backend task tracker — Task 06 complete — 7 December 2026
- Canonical six-page tracker: **5/50 (10%)**, Page 1 **5/8**.
- Task 06 database initialization/close-reopen lifecycle tests passed focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500), 23/23 steps.
- Task 07 is active: audit application/domain/data boundaries and storage error mapping, including bounded learner history/export (R-03) and strict streak timestamps (R-04).


## Backend task tracker — Task 07 complete — 7 December 2026
- Canonical six-page tracker: 6/50 (12%), Page 1 6/8.
- Task 07 application/domain/data boundary, bounded history/export and strict streak timestamp tests passed focused workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388), 26/26 steps.
- Task 08 is next: publish the implementation-derived SQLite schema/data dictionary and migration policy. Physical Android restart acceptance (Task 02) remains deferred.


## SQLite schema reference — 7 December 2026
- `SQLITE_SCHEMA_DATA_DICTIONARY.md` — implementation-derived schema v5 data dictionary, table/column constraints, repository ownership, data lifecycle, export/deletion boundaries, and v1–v5 migration behaviour.
- Source parity is verified by `scripts/test-schema-data-dictionary.mjs`; focused workflow [47691539897](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47691539897) passed all 27 steps.
- Canonical backend tracker is now **7/50 (14%)**, Page 1 **7/8**. Task 09 is active; Task 02 physical Android persistence remains deferred.


## Content requirements and schema approvals — 7 December 2026
- `CONTENT_REQUIREMENTS_RECONCILIATION.md` — SB-TRACE-001 v0.1; 29 requirement rows, eight source authorities and 10 conflict/approval entries. Task09 passed focused workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398), 28/28.
- `CONTENT_SCHEMA_APPROVAL_BRIEF.md` — SB-DEC-CONTENT-001 v0.1; 10 proposed schema/editorial decisions prepared for product-owner and curriculum/editorial review. It is NOT an approval record.
- Tracker: **8/50 (16%)**, Page 1 **7/8**, Page 2 **1/8**. Task10 remains BLOCKED pending explicit sign-off. Broad Android workflow [47692959375](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959375) passed 78/78 including APK assembly/upload; physical-device acceptance is still separate.


## Backend progress summary — 7 December 2026
- `VERIFIED_PROGRESS_SUMMARY.md` documents the Task 25 read model and its evidence/approval boundary.
- Task 25 is TESTED. Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) passed 41/41 suites; Android workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract and bundle exports, with APK assembly still in progress when recorded.
- Canonical tracker: **11/50 (22%)**; Page 3 **1/9**. Task 10 remains BLOCKED pending explicit product-owner and curriculum/editorial sign-off. Physical Android acceptance remains separate.


## Full MVP frontend-first completion programme — 7 December 2026
- `tasks/FRONTEND_MVP_COMPLETION_TRACKER.md` is the active learner-frontend completion plan for FE-UX-23 through FE-UX-32.
- The product owner directed that the full original MVP UI/UX and frontend be completed before resuming remaining backend implementation. No MVP feature scope is removed.
- Frontend implementation progress starts at **0/10**. Existing route/browser matrix evidence is a baseline, not proof that every MVP flow is finished.
- Backend tracker remains **11/50 (22%)** and is preserved, but is paused as the active implementation queue.


---

# Superseding handoff — FE-UX-23 diagnostic UI implementation in progress — 7 December 2026

## Active frontend programme
- Continue only on `feat/android-frontend-foundation`.
- Full original MVP UI/UX and frontend must be completed before remaining backend implementation resumes.
- Frontend tracker: `Docs/tasks/FRONTEND_MVP_COMPLETION_TRACKER.md` (FE-UX-23 through FE-UX-32; progress 0/10 completed).
- Backend tracker remains 11/50 (22%) and is paused as the active implementation queue.

## FE-UX-23 current source changes
- Development-only route: `app/dev/diagnostic-preview.tsx`.
- Development-only entry from `app/diagnostic.tsx`; normal learner behavior still clearly states that the speaking assessment is inactive and offers continue-without-assessment.
- Preview includes intro, microphone-permission explanation/granted/denied, five diagnostic task screens, simulated recording, low-confidence retry, insufficient-evidence and illustrative-result states.
- All preview state is local UI-only. No microphone permission, AudioRecord/PCM, real audio, STT, scoring, CEFR placement, learner data persistence or network requests are used. The page redirects to Welcome outside development builds.
- New automated command: `npm run test:diagnostic-ui-preview`; registered in `.github/workflows/android-foundation.yml` and `scripts/test-route-registry.mjs`.

## Verification
- Commit `340f1d5b43363838805f3d56d35bc795dea11fe8` contains the current diagnostic UI preview and test assertion fix.
- In Android workflow `47854841639`, Expo configuration, TypeScript, ESLint, first-launch UI contracts, diagnostic UI preview contracts, route registry and the other completed regression steps passed. Android JS/web exports, native project generation and speech-module autolinking passed; Gradle APK assembly was still in progress at the last check.
- Browser UI smoke workflow `47854585526` completed SUCCESS, including existing responsive/accessibility route checks. It ran against app-source commit `b0f2b662df6b38fea1ee99b9292a2d8394e7c74a`; no app source changed after that commit before the current test-only commit.
- Backend regression workflow `47854841771` completed SUCCESS; it is verification only, not backend feature work.

## Exact status and next action
- FE-UX-23 remains IN PROGRESS until Android packaging is verified; do not increase frontend progress from 0/10 yet.
- Next: verify the conclusion and artifact for Android workflow `47854841639`. Fix any reproducible packaging/test issue, then close FE-UX-23 with synchronized tracker/status/changelog/matrix evidence. Only then start FE-UX-24 (Learn, Path, Plan and weekly review UI).
- Do not begin backend development until FE-UX-32 and the frontend handoff gate are complete and the product owner explicitly authorizes the backend phase.


## Active frontend task — FE-UX-24
- Current implementation workstream: Learn dashboard, learning path, personalized plan and weekly review UI.
- Tracker: `tasks/FRONTEND_MVP_COMPLETION_TRACKER.md`.
- New route: `/weekly-review`; automated command: `npm run test:learning-plan-ui`.
- No backend implementation is authorized until all FE-UX-23–FE-UX-32 tasks and the frontend handoff gate are complete.
