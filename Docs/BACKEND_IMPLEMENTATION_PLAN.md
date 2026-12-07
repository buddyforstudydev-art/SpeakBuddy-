# SpeakBuddy — Backend Implementation Plan

**Status:** Active engineering sequence; product, curriculum and licensing approvals remain explicit gates.  
**Branch:** feat/android-frontend-foundation  
**Architecture authority:** Product & Engineering Documentation Pack and the linked architecture / data-contract specifications.  
**Implementation baseline:** Android-first, offline-first, SQLite learner-data source of truth, on-device inference.

## 1. What “backend” means in this product

SpeakBuddy's approved MVP does not define a conventional remote learner backend. Its backend is primarily the device-local application and data layer:

- Application services orchestrate onboarding, lesson attempts, learning activity, vocabulary, progress and local reminders.
- Domain services contain deterministic learning, validation, scheduling and evidence rules.
- SQLite stores learner-owned state and local learning records.
- A separate private pack store holds approved model/content assets.
- Native Android adapters provide microphone capture, inference runtimes, audio playback, downloads and platform scheduling.
- Remote infrastructure is limited to static manifest and pack delivery over HTTPS.

There is currently no approved learner REST/GraphQL API, remote learner database, remote authentication, cloud sync, server-side AI, audio upload or transcript storage. Do not add one without a recorded product and architecture decision.

## 2. Current backend baseline

### Implemented in source

- SQLite database initialization with WAL and foreign-key enforcement.
- Schema migrations v1–v5 for learner profile, lesson attempts/events, local reminders, streak/recovery and app appearance preference.
- Transactional learner onboarding and preference updates, persisted-row validation and typed application results/errors.
- Lesson-attempt lifecycle repository, persisted activity checkpoints, interruption recovery and safe local history projection.
- Local reminder scheduling/repository, streak ledger/recovery policy and learner export/deletion.
- Pure validators for content structures, assessment definitions, speaking tasks, dialogue/scenarios, content sources/rights, pack manifests and pack-build preflight.
- Deterministic progress/evidence projections and vocabulary-review scheduling policy.
- Development-only Android PCM capture proof of concept; it is not a production speech recognizer.

### Still demo-backed

- Learn / Today / learning path / four-week plan currently use fixed demo content.
- Vocabulary search/detail/review currently reads a small sample catalogue.
- Free Talk / Role-play and Debate / Group Discussion are scripted UI previews.
- Diagnostic currently offers briefing/deferral; it does not run a speech test or assign placement.
- No production adaptive plan, approved 3,000-word corpus or on-device AI inference is connected.

Demo repositories and preview data must remain clearly labelled until a validated production content/runtime source replaces them.

## 3. Backend workstream and gates

| ID | Work item | Status | Prerequisite / exit evidence |
|---|---|---|---|
| BE-01 | Harden SQLite schema-version handling and migration acceptance | TESTED | Commit 736a029c06fdc7d48fef2ec19dabded96b1202da; Android workflow 47676326590 passed all 74 steps, including the migration suite, TypeScript, ESLint, regression tests, Android/web exports, Prebuild, native autolinking, APK assembly and artifact upload. Physical-device migration/restart acceptance is tracked separately as Task 02 in the 50-task tracker. |
| BE-02 | Approve canonical content schema, editorial states and required metadata | BLOCKED | Product-owner design baselines DEC-01–DEC-10 are recorded in CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2 and DECISIONS/DECISION_LOG.md. Curriculum/English editorial sign-off is pending; applicable language, assessment, legal/licensing and engineering/security reviews remain separate gates. |
| BE-03 | Build a deterministic content import, validation and pack-build pipeline | BLOCKED | BE-02 plus reviewed content records, source provenance and redistribution rights |
| BE-04 | Implement local content repositories and connect Learn / lesson / Grammar / Practice views to approved pack data | BLOCKED | BE-02/BE-03 and a reviewed initial content corpus; no empty or placeholder catalogue presented as real content |
| BE-05 | Implement diagnostic evidence collection and placement evaluator | BLOCKED | Approved assessment rubric, confidence/evidence policy, teacher calibration data and validated on-device speech recognition |
| BE-06 | Implement explainable four-week plan generation and adaptive replanning | BLOCKED | Approved curriculum/competency mapping, placement evidence and accepted deterministic adaptation rules |
| BE-07 | Populate the Core-3000 vocabulary catalogue and persist review/retention state | BLOCKED | Curated word/sense corpus, editorial review, licensing/provenance and approved review scheduling policy |
| BE-08 | Integrate production VAD, STT, on-device tutor LLM and TTS adapters | BLOCKED | Exact pinned model/runtime artifacts, redistribution review, device benchmarks and speech evaluation evidence |
| BE-09 | Implement static manifest retrieval, resumable downloads, SHA-256 verification and atomic pack installation | BLOCKED | Final approved manifest contract, real asset metadata, allowed HTTPS origin, rights and install/recovery decisions |
| BE-10 | Production Debate / Group Discussion AI and assessment | DEFERRED | Separate Phase 2 decision-register approvals, curriculum/safety/assessment and runtime gates |

A status of BLOCKED is a dependency, not a claim that code is broken. Do not bypass a gate by inventing schemas, scores, content, model files or licensing evidence.

## 4. Execution order

1. Complete BE-01 and keep every existing SQLite schema upgrade non-destructive.
2. Reconcile BE-02 requirements against the Learning System, Curriculum, Diagnostic, Content Library and API/Data Contracts documents. Record unresolved choices; obtain approval before treating proposed content fields as canonical.
3. Build BE-03 as an offline/CI content pipeline: parse → validate schema → validate provenance/rights → run editorial checks → generate deterministic manifest/pack metadata → produce build-readiness report. Publishing remains a separate release decision.
4. Implement BE-04 local repositories over installed, versioned and validated packs. Replace one demo source at a time and retain truthful unavailable states until approved content is present.
5. Add BE-05 and BE-06 only after assessment and curriculum decisions are approved. Keep placement and plan generation deterministic, explainable and testable.
6. Deliver BE-07 vocabulary content and durable review history only when the approved corpus and policy exist.
7. Integrate BE-08 native inference behind typed interfaces with safe fallbacks. Measure accuracy, latency, memory, thermal and lifecycle behavior before enabling learner-facing speech.
8. Complete BE-09 static delivery and install recovery with real, hash-verified artifacts. No learner data is sent to the origin.
9. Revisit Phase 2 only through BE-10's separate authorization gates.

## 5. Engineering invariants

- SQLite remains the source of truth for learner state; do not add remote sync as an incidental implementation detail.
- Keep domain rules independent of React Native, SQLite and specific model providers.
- UI must call application use cases; it must not issue SQL directly.
- Keep model binaries and large media outside SQLite in a controlled pack store.
- Treat content manifests, downloaded content, learner utterances and model output as untrusted inputs.
- Validate content structure, provenance, rights and integrity before content is made available.
- Never infer CEFR, competency mastery, numeric scores or progress from demo interactions.
- Do not store or upload raw audio/transcripts. The parent architecture requires audio to remain on-device.
- Every runtime-dependent feature needs typed failures, lifecycle cleanup and an honest scripted/unavailable fallback.
- Keep product decisions and device/runtime test gates separate from source/CI status.

## 6. Definition of backend completion

A backend slice is complete only when its source contracts, migrations (where applicable), error/recovery behavior, automated tests, CI evidence and documentation agree. For content and AI capabilities, include approved input assets and the relevant provenance, license, evaluation and device evidence. A compiling APK does not prove speech accuracy, offline runtime performance or physical-device acceptance.

## 7. Current next task

**BE-01 is TESTED.** Commit `736a029c06fdc7d48fef2ec19dabded96b1202da` adds `CURRENT_SCHEMA_VERSION = 5`, rejects invalid/negative and newer-than-supported database versions, and expands the in-memory SQLite migration suite across schema v0–v5, preservation, constraints, idempotence, rollback and forward-schema rejection. Android workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) passed all 74 steps, including migration tests and APK upload.

Task 03 is complete. `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md` inventories six local repositories and records findings R-01–R-06. Note: `Docs/API_AND_DATA_CONTRACTS.md` and `Docs/ENGINEERING_MODULES.md` are PROPOSED, not formally approved; the audit records that approval gap instead of treating proposals as approved requirements. The next source-side task is Task 04: strict runtime validation for all learner-profile write paths and typed safe errors for malformed appearance preferences. Tasks 05–07 own the remaining transaction, database-lifecycle and bounded-history findings. Physical Android migration/restart validation remains a separate deferred device gate (Task 02); do not mark it complete from CI.


## 8. Superseding Task 04 checkpoint — 7 December 2026

Task 04 implementation and targeted regression suites are complete at source commit `99fca3b521a8620b8d2f9da194d63ab2370c71ff`. Workflow 47686545781 passed TypeScript, ESLint, related regression tests, migrations, Android/web exports, Prebuild and autolinking, but Gradle APK assembly did not finish. The Gradle command now emits plain console and stacktrace output (CI-only commit `ce5d776214003fb80865bd8c36403a67bd046a01`); replacement workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) is running. Do not close Task 04 or begin Task 05 until this run is resolved and the tracker is reconciled.


## 9. Task 04 verified; Task 05 active — 7 December 2026

Task 04 is TESTED at the local data-boundary scope. Source commit `99fca3b521a8620b8d2f9da194d63ab2370c71ff` adds strict shared learner-profile input validation, supported persisted language-pair validation, and typed/non-destructive appearance-setting validation. Focused workflow [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842) completed SUCCESS with Expo Doctor, TypeScript, ESLint, onboarding/profile regression suites, SQLite migration tests, appearance corruption/persistence tests and learner-data export/deletion tests all passing.

**Current next task: Task 05 — transaction atomicity and rollback verification.** Existing onboarding, profile-editing, lesson-attempt, reminder and deletion suites are to be checked for injected failure and no-partial-write coverage. Specifically close audit finding R-05: when an OS notification has been cancelled but reminder persistence or the subsequent learner-data deletion fails, verify the system restores/reconciles reminder state safely. Do not claim a SQLite transaction can make OS scheduler operations atomic.

The broad Android packaging workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) remains stuck at Gradle APK assembly; this is recorded separately from Task 04's successful focused acceptance run. No artifact is claimed.


## 10. Task 05 verified; Task 06 active — 7 December 2026

Task 05 is TESTED. Learner-data writes have rollback/failure-path evidence for onboarding, profile preference updates, lesson attempts, weekly rest-day claims and multi-table deletion. The reminder scheduler/SQLite boundary is explicitly reconciled: a failed reminder-settings write after OS cancellation attempts to restore a replacement notification and persist its new identifier; a failed learner-data deletion restores the prior enabled reminder. Unsuccessful restoration is surfaced through a typed recovery error. The design does not claim that an OS scheduler operation and a SQLite transaction can commit atomically.

Focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698) completed SUCCESS with all 22 job steps, including Expo Doctor, TypeScript, ESLint, profile/onboarding rollback tests, reminder reconciliation, streak/lesson-attempt regression and SQLite deletion rollback. Audit finding R-05 is resolved.

**Next: Task 06 — database initialization/concurrency/close lifecycle.** Inspect `src/data/database.ts` and the migration tests for concurrent initialization, failure at each PRAGMA/migration stage, handle cleanup on rejection, resetting the cached initialization promise and a subsequent successful retry. Preserve the original failure if closing the handle also fails; ensure close/reopen does not reuse a stale connection.


## 11. Task 06 verified; Task 07 active — 7 December 2026

Task 06 is TESTED. Database initialization now closes every acquired handle on any initialization failure (open-stage failures have no handle to close); close errors do not mask the original initialization exception. The cache reset is identity-checked to avoid stale rejected promises clearing a newer retry. Concurrent `getDatabase()` callers share a single initialization promise. Explicit close/reopen functions are provided for the learner DB and isolated dev QA DB, and new open requests wait while close is in progress.

Regression suite `scripts/test-database-lifecycle.mjs` covers concurrent initialization, PRAGMA/version/migration failure cleanup, cleanup error precedence, retry after failed initialization, explicit close/reopen, in-flight close and QA DB separation. Focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500) completed SUCCESS (23/23 steps) with TypeScript, ESLint, migration tests and all local-data regressions. Audit finding R-06 is resolved.

**Next: Task 07 — application/domain/data dependency boundaries and storage error mapping.** Audit all UI → application → domain/data dependencies and safe error mapping. Specifically address R-03 bounded history/export semantics without silent truncation and R-04 strict ISO timestamp validation for streak claims/rows. Retain the offline-first local architecture.


## 12. Task 07 verified; Task 08 active — 7 December 2026

Task 07 is TESTED. History materialization is bounded (100 resumable attempts and 5,000 general-history array entries) and over-limit reads fail with typed errors. Full export uses iterateAllAttempts() over Expo SQLite getEachAsync() and builds the complete JSON incrementally in a bounded 2,000,000-character buffer; if the limit is exceeded or the cursor fails, no partial export is returned. Streak reads are bounded at 20,000 activity and 5,200 rest-day rows and fail closed on overflow. R-03 is resolved without silent truncation.

Rest-day claim timestamps now use a shared strict ISO-8601-with-timezone validator that verifies real calendar days, time fields and bounded offsets for both incoming claims and persisted rows. Input validation and corrupt persisted data map to different typed errors. R-04 is resolved.

Presentation profile mapping now resides in the application layer rather than the data layer. Regression tests enforce presentation/data separation, domain independence from platform/application/data modules, safe storage-error normalization and non-retryable history-limit UI handling.

Focused workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) completed SUCCESS, 26/26 steps, including Expo Doctor, TypeScript, ESLint, database migration/lifecycle, transaction/reminder/streak/lesson/export, profile mapper and architecture boundary tests.

**Next: Task 08 — publish the current SQLite schema/data dictionary and migration policy.** Inspect actual migrations and repositories, document tables, indexes, constraints, foreign keys, ownership, learner-data deletion/export coverage, appearance preference retention, versioning and rollback policy. Keep the document implementation-derived; clearly label any proposed policy decisions that do not yet have product approval.


## 13. Task 08 verified; Task 09 active — 7 December 2026

Task 08 is TESTED. The implementation-derived schema/data dictionary is `Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md`. It records schema v5's seven tables, all source column definitions, both named indexes, PK/FK/UNIQUE/CHECK constraints, repository ownership, export/deletion lifecycle, appearance preference separation, reminder scheduler boundary and actual migration behaviour.

The reference documents WAL and FK pragmas; contiguous migrations v1–v5; one transactional versioned block per schema version; preservation/rollback/idempotence/future-version tests; and initialization cleanup/retry behaviour. The reference explicitly separates facts from unresolved retention, encryption, backup, multi-account and cloud policy decisions. Proposed API/data specifications remain proposed.

Parity is automated by `scripts/test-schema-data-dictionary.mjs` / `npm run test:schema-data-dictionary`, which reads the source migrations and checks every table/column and named index against the document. Focused workflow [47691539897](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47691539897) completed SUCCESS (27/27 steps), including Expo Doctor, TypeScript, ESLint, schema parity, migration/lifecycle and existing local-data suites.

**Next: Task 09 — reconcile requirements across the Product & Engineering Pack, curriculum, learning-system, diagnostic and content-library specifications.** Produce a traceable matrix of source requirement, implementation/validator, conflict/gap, and approval status. Do not elevate a proposed content schema into a canonical contract; Task 10 remains an explicit product/curriculum/editorial approval gate.


## 14. Historical checkpoint — superseded by Section 15 — 7 December 2026

Drafted `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` with eight source-authority records and 29 requirement rows across the parent product, curriculum, Learning System, diagnostic, content library, AI, personalization and Phase 2 decision register. The matrix maps each requirement to affected content/capabilities, actual repository/validator/test evidence, gaps/conflicts and approval status. It distinguishes structural validators from approved production content and demo previews from live services.

Current unresolved conflicts include the proposed 3,000-word CEFR allocation, full Pre-A1–C2 curriculum vs A1–B2 MVP placement, lesson completion vs mastery, rubric/confidence/CEFR aggregation, the authority of proposed MUST/SHOULD content fields, JSON/pack format, model rights/performance and Phase 2 Debate/GD gates. No canonical schema or policy is approved by this reconciliation.

At this historical checkpoint, the traceability test still awaited its final parser fix. The later Section 15 supersedes this status: workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) passed 28/28, Task09 is TESTED and the tracker is 8/50. Task10 remains BLOCKED pending product-owner/curriculum/editorial approval.


## 15. Task 09 verified; Task 10 approval gate — 7 December 2026

Task09 is TESTED. `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` records eight source authorities, 29 requirement rows and 10 conflicts across parent product, curriculum, Learning System, diagnostic, content library, AI, personalization and Phase 2. Its automated source inventory/traceability/authority test passed in [workflow 47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398), SUCCESS (28/28). The broad Android checks also passed in [workflow 47692959375](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959375), SUCCESS (78/78), including Android debug APK assembly/upload. This does not substitute for physical Android acceptance.

**Task10 remains BLOCKED pending explicit approval.** The approval package is `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` (SB-DEC-CONTENT-001 v0.1). It presents 10 proposed decisions: JSON interchange, curriculum hierarchy, MVP entity scope, stable identity/revision, CEFR/competency mapping, editorial lifecycle, provenance/rights, assessment metadata boundary, localization/accepted variants, and pack compatibility. It also identifies source conflicts, recommended schema boundaries and out-of-scope policy decisions.

Do not create or call a canonical schema until the product owner and curriculum/editorial lead explicitly accept or revise the proposed baseline. Legal/licensing approval remains resource-specific. Once approved, Task11 can finalize identity/versioning/CEFR mappings and prerequisites; Task12 finalizes provenance/rights requirements; only then should Tasks13–16 align validators and build deterministic import/pack generation.

## 16. Superseding execution checkpoint — Task 46 TESTED; Task 42 next to audit — 7 December 2026

Task 46 is TESTED. Added `scripts/test-backend-regression.mjs` with `npm run test:backend-regression`, consolidating 38 deterministic domain, validator, repository/persistence, migration/lifecycle and application-integration suites. Added `.github/workflows/backend-regression-acceptance.yml`; workflow [47760988014](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47760988014) passed Expo Doctor, TypeScript, ESLint and all 38 suites (all eight workflow steps succeeded).

The matrix confirms existing regression behavior including idempotent event replay, transactional rollback, failure injection/recovery, bounded history/export, safe handling of corrupted rows and migration idempotence/rollback. Structural content-validator tests do not mean the canonical content schema, editorial policy, curriculum, corpus, licence or AI runtime is approved.

The tracker is now **9/50 (18%)**: Page 1 7/8, Page 2 1/8, Page 3 0/9, Page 4 0/9, Page 5 0/8 and Page 6 1/8. Task 10 remains BLOCKED pending product-owner and curriculum/editorial approval; physical-device gates remain separate.

**Next independent task to audit: Task 42 — integrate already implemented local services into learner routes through typed application use cases, with no direct SQL/native access.** Audit route imports and service coverage before implementation. Do not replace demo content, speech, assessment or AI features with unapproved production services. Continue only on `feat/android-frontend-foundation`; no merge or deployment without explicit approval.

## 17. Superseding execution checkpoint — Task 42 TESTED; Task 10 approval gate — 7 December 2026

Task 42 is TESTED. `Docs/LEARNER_ROUTE_APPLICATION_AUDIT.md` records the route audit and service boundaries. Root notification response routing now uses the application use case `src/application/localNotificationNavigation.ts`; the Expo Notifications data adapter owns native response listeners and cold-start retrieval. The reminder screen now opens app settings through the `openLocalReminderSettings()` application use case instead of calling React Native Linking directly.

The recursive learner-route boundary test checks every non-developer `app/` route for direct data repository, SQLite, Expo Notifications and app-settings access. Dedicated notification-navigation tests cover allowlisted live taps, cold-start response, duplicate delivery, unmount cleanup and failure handling. Reminder tests cover supported and unsupported system settings. The backend acceptance workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) completed SUCCESS with Expo Doctor, TypeScript, ESLint and **40/40 regression suites**; local-data workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) also completed SUCCESS.

The tracker is now **10/50 (20%)**: Page 1 7/8, Page 2 1/8, Page 3 0/9, Page 4 0/9, Page 5 1/8 and Page 6 1/8. Sample learning/vocabulary/practice routes remain previews; speech, assessment, production curriculum, installed content and AI remain gated. Physical device acceptance is still separate.

**Next gate: Task 10 — canonical content schema/editorial lifecycle approval.** Obtain explicit product-owner and curriculum/editorial approval or revisions using `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` before implementation. Continue only on `feat/android-frontend-foundation`; no merge or deployment without explicit approval.


## 18. Superseding execution checkpoint — Task 25 TESTED; Task 10 remains approval-gated — 7 December 2026

Task 25 is TESTED at source/CI scope. Added `src/application/progressSummary.ts` to derive a read-only progress summary from the complete local lesson-attempt iterator. It accepts only lesson versions recognised by the existing `isApprovedLessonVersion()` predicate and applies the existing `summarizeLessonActivityCompletion()` rule to required activities. Preview/demo/draft/unknown records do not contribute. Each attempt's required activity instances are counted independently; the metric is not unique content coverage.

The Progress route now displays the approved-activity summary separately from sample preview history. The read model reports attempt lifecycle counts and required activity completion counts/rate; it does not assign skill scores, CEFR levels or mastery. Competency status remains not measured because assessment-quality evidence persistence and approved calibration rules are not yet connected. The projection stores no derived rows and sends no learner data over a network.

Focused suite: `scripts/test-verified-progress-summary.mjs`, registered as `npm run test:verified-progress-summary` and included in the 41-suite consolidated matrix. Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) completed SUCCESS with Expo Doctor, TypeScript, ESLint and **41/41 suites**. Android foundation workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract, Android/web bundle exports and native project generation; debug APK assembly was still in progress when the checkpoint was written.

The tracker is now **11/50 (22%)**: Page 1 7/8, Page 2 1/8, Page 3 1/9, Page 4 0/9, Page 5 1/8 and Page 6 1/8. Physical Android validation remains separate. Task 10 remains BLOCKED pending explicit product-owner and curriculum/editorial sign-off; the user's direction to prefer established industry standards is implementation guidance, not an acceptance record for the ten proposed content-schema decisions.

No branch switch, merge or deployment without explicit approval.


## Dependency audit — 7 December 2026

The Task 21, 40 and 45 rows have been changed from NOT STARTED to BLOCKED after source inspection. Task 21's existing generic lifecycle/idempotency behavior is tested, but its remaining production adapters depend on approved activity definitions and evidence contracts. The current lesson application/session adapters remain sample-preview only. Task 40 depends on a real pack installation/storage lifecycle (Tasks 36–39); Task 45 depends on approved runtime assets and installable packs (Tasks 30–39). These are dependency reconciliations, not task completions. Overall tracker remains 11/50 (22%).


## 19. Superseding Task 10 product-owner decision checkpoint — 7 December 2026

The product owner has given standing direction to apply the recommended production-grade baseline across the remaining content decisions. DEC-01–DEC-10 are now recorded as product-owner accepted design direction in Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2 and Docs/DECISIONS/DECISION_LOG.md. DEC-02 is fully resolved as Learning Path → CEFR Level → Unit → optional Module → Lesson → ordered Activity instances; reusable task/exercise definitions are referenced by activities.

ADR-008–ADR-014 record UUIDv7 immutable record IDs and append-only revisions, CEFR/competency/prerequisite metadata, editorial release controls, W3C PROV-style provenance and asset rights, assessment metadata boundaries, BCP 47 localization and SemVer/JSON Schema/signed-pack compatibility.

**BE-02 / Task 10 remains BLOCKED** until the curriculum/English editorial lead signs off. Hindi language review, assessment/teacher calibration, legal/licensing per external asset, and engineering/security manifest/signature design remain separate gates. No canonical content schema or production importer/publisher/installer is implemented by this checkpoint.
