# SpeakBuddy — 6-page / 50-task completion tracker

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Programme:** Approved MVP backend and integration completion  
**Last reconciled:** 7 December 2026  
**Source of truth:** This file is the canonical 50-task counter. The detailed sequencing and approval gates remain in `Docs/BACKEND_IMPLEMENTATION_PLAN.md`.

## Progress snapshot

- **Overall:** 11/50 tasks completed (22%)
- **Page 1 — Local data foundation:** 7/8 completed
- **Page 2 — Content model and pipeline:** 1/8 completed
- **Page 3 — Learning domain services:** 1/9 completed
- **Page 4 — Speech, assessment and AI:** 0/9 completed
- **Page 5 — Pack delivery and application integration:** 1/8 completed
- **Page 6 — Verification and release acceptance:** 1/8 completed
- **Last completed task:** Task 25 — integrate approved lesson activity into local progress summaries
- **Current task:** Task 10 — approve the canonical content schema and editorial lifecycle (BLOCKED pending curriculum/English editorial sign-off). Product-owner design direction for DEC-01–DEC-10 is recorded in the approval brief and decision log. Reviewer package: Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md (R1–R8); curriculum/English editorial response remains outstanding. No unapproved content, assessment, speech or AI runtime may be wired as production while this gate is open.
- **Deferred device gate:** Task 02 — Android SQLite migration/persistence acceptance

Only tasks explicitly marked **TESTED** count as completed. `IMPLEMENTED — NOT VERIFIED`, `IN PROGRESS`, `BLOCKED`, and `DEFERRED` do not increase the completed count. A task may be closed only when its acceptance evidence and documentation are recorded.

## Page 1 of 6 — Local data foundation (Tasks 01–08)

| # | Task | Status | Completion evidence / gate |
|---:|---|---|---|
| 01 | Harden SQLite schema versioning and migration acceptance (BE-01) | **TESTED** | Commit `736a029c06fdc7d48fef2ec19dabded96b1202da`; Android workflow [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590) passed all 74 steps, including migration tests and APK upload |
| 02 | Validate SQLite migration, persistence and process-restart behaviour on Android | **DEFERRED** | Install current development build; test fresh install, upgrade paths, force-stop/relaunch and retained learner data on emulator/physical device |
| 03 | Audit every local repository against current documented data contracts and record approval gaps | **TESTED** | `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md` inventories six local repositories, their persisted tables, validation, transaction/privacy boundaries, existing CI coverage and six remediation findings. The API/data contract document remains PROPOSED, not approved. |
| 04 | Complete safe handling for corrupt, unreadable and unsupported local databases | **TESTED** | Source commit `99fca3b521a8620b8d2f9da194d63ab2370c71ff`: shared strict runtime guards for partial/completed onboarding and preference updates; allowlisted persisted language pairs; typed `VALIDATION_FAILED`/`DATABASE_CORRUPT` appearance errors; invalid inputs rejected before DB access; corrupt settings are not rewritten. Focused CI workflow [47687460842](https://github.com/buddyforstudydev-art/actions/runs/47687460842) completed SUCCESS, including Expo Doctor, TypeScript, ESLint, onboarding and profile transaction/editing/UI tests, persisted-profile boundary tests, SQLite migrations, appearance corruption/persistence and learner-data export/deletion regressions. The separate full Android packaging workflow [47687129273](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687129273) remains stuck at Gradle APK assembly; that is not a Task 04 data-boundary test failure and no APK artifact is claimed. |
| 05 | Verify transaction atomicity and rollback for learner-owned write workflows | **TESTED** | Failure injection covers onboarding completion rollback, preference-edit rollback, lesson-attempt event/snapshot rollback, streak-claim rollback against real in-memory SQLite, transactional learner-data deletion rollback against real in-memory SQLite, reminder cancellation/save compensation, and restoration of a previously enabled reminder after deletion failure. Focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698) completed SUCCESS (22/22 job steps). Reminder and SQLite side effects are reconciled with explicit typed recovery errors; no cross-system atomicity is claimed. R-05 resolved. Additional session lifecycle coverage: commit `d6421225691bbedfcec4a37ee862c2fea34361ca` and follow-up `11117b474e0121dd3b1569928f1dec9188b7922b` add real in-memory SQLite verification that onboarding commits the completed profile and active session together, trigger-injected session activation failure rolls both back, sign-out/resume preserve the learner profile, and corrupt session markers block both sign-out and resume without repair. Backend workflow [48266436732](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48266436732) and local-data workflow [48266436737](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48266436737) passed; latest Android packaging [48266436796](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48266436796) is still in progress. |
| 06 | Verify database initialization, concurrent callers and close/reopen lifecycle | **TESTED** | `src/data/database.ts` now centralizes cleanup for all initialization failures after a handle is acquired; close failures do not mask the original initialization error. Rejected initialization clears only its own cached promise, allowing retry. Concurrent callers share one promise; explicit `closeDatabase()` and `closeIsolatedDatabaseForTesting()` close/clear only their respective cache, and concurrent opens wait for close completion. Added `scripts/test-database-lifecycle.mjs` for concurrent initialization, PRAGMA/version/migration failures, cleanup-error precedence, retry, close/reopen, in-flight close and isolated QA DB lifecycle. Focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500) completed SUCCESS (23/23 steps), including TypeScript, ESLint, migrations and lifecycle tests. R-06 resolved. |
| 07 | Audit application/domain/data dependency boundaries and storage error mapping | **TESTED** | R-03 resolved: resumable history limit 100 and materialized all-history limit 5,000 fail closed with typed DATABASE_READ_FAILED; complete export iterates SQLite getEachAsync() and builds a bounded JSON buffer up to 2,000,000 characters, returning no partial export on overflow/cursor failure; streak reads fail closed above 20,000 activity/5,200 rest-day rows. R-04 resolved: shared strict timezone-aware ISO timestamp guard checks calendar/time/offset values for incoming and persisted rest-day claims; invalid input is typed VALIDATION_FAILED, corrupt stored rows DATABASE_CORRUPT. Profile presentation moved from data into application; domain import-boundary and typed error/retry tests added. Focused workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) completed SUCCESS (26/26 job steps), including Expo Doctor, TypeScript, ESLint and all local-data/architecture regression suites. |
| 08 | Publish the current SQLite schema/data dictionary and migration policy | **TESTED** | Added `Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md`, implementation-derived from `src/data/database.ts` schema v5 and current repository/application paths. Documents all seven tables and every column definition, both named indexes, PK/FK/UNIQUE/CHECK constraints, row ownership, export/deletion lifecycle, reminder scheduler boundary, app-only appearance retention, WAL/FK pragmas, v1–v5 migration sequence, transactions, rollback, invalid/future-version rejection and explicitly open policy decisions. Added `scripts/test-schema-data-dictionary.mjs` and `npm run test:schema-data-dictionary` to assert source/DDL/document parity. Focused workflow [47691539897](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47691539897) completed SUCCESS, 27/27 steps, including Expo Doctor, TypeScript, ESLint, migration/lifecycle and complete local-data regression suites. |

## Page 2 of 6 — Content model and import pipeline (Tasks 09–16)

| # | Task | Status | Completion evidence / gate |
|---:|---|---|---|
| 09 | Reconcile content requirements across curriculum, learning-system and content-library specifications | **TESTED** | `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` (SB-TRACE-001 v0.1): eight source-authority entries, 29 requirement rows, 10 conflicts, implementation/validator/demo-vs-production evidence and approval gates. Traceability suite `scripts/test-content-requirements-reconciliation.mjs` passed. Focused workflow [47692959398](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959398) SUCCESS, 28/28 steps; broader Android workflow [47692959375](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47692959375) SUCCESS, 78/78 steps, including Android debug APK assembly and upload (`speakbuddy-android-debug`). No proposal was elevated into approved product policy. |
| 10 | Approve the canonical content schema and editorial lifecycle (BE-02) | **BLOCKED** | The content approval brief v0.2 and decision log record product-owner acceptance of the recommended baselines for DEC-01–DEC-10. DEC-02 now resolves the hierarchy through ordered Activity instances under Lesson. ADR-008–ADR-014 document immutable UUIDv7 identity/revisions, CEFR/competency/prerequisite metadata, auditable editorial lifecycle, W3C PROV-style provenance/rights, assessment metadata boundaries, BCP 47 localization/variants and SemVer/JSON Schema pack compatibility. Task 10 remains BLOCKED pending curriculum/English editorial sign-off; Hindi review, assessment calibration, legal rights per asset and engineering/security implementation details remain separate gates. No canonical schema is implemented or approved for production. Reviewer packet Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md is prepared; reviewer name, qualifications, R1–R8 outcomes and traceable approval remain PENDING. |
| 11 | Approve content identity, versioning, CEFR/competency mapping and prerequisite rules | **BLOCKED** | Curriculum decision and stable identifiers; no invented CEFR mapping |
| 12 | Define source provenance, attribution, redistribution rights and review metadata | **BLOCKED** | Legal/editorial approval and source-level evidence |
| 13 | Align existing validators with the approved canonical schema | **BLOCKED** | Depends on Tasks 10–12; preserve fail-closed validation |
| 14 | Build deterministic content import and normalization (BE-03) | **BLOCKED** | Depends on approved schema and real source records |
| 15 | Add editorial, provenance, rights and structural validation to import | **BLOCKED** | Invalid/unreviewed content must fail the pipeline with actionable diagnostics |
| 16 | Generate deterministic content-pack manifests and build-readiness reports | **BLOCKED** | Depends on approved schema, reviewed content and rights; readiness is not publishing approval |

## Page 3 of 6 — Learning domain services (Tasks 17–25)

| # | Task | Status | Completion evidence / gate |
|---:|---|---|---|
| 17 | Implement versioned local content repositories over validated installed packs (BE-04) | **BLOCKED** | Depends on approved content pack and initial reviewed corpus |
| 18 | Connect Learn/Today and Path to real local curriculum data | **BLOCKED** | Replace fixed demo data only when approved content is installed |
| 19 | Connect lesson detail and activity definitions to validated content | **BLOCKED** | Real versioned lesson definitions; preserve attempt compatibility |
| 20 | Connect Grammar, Listening and Practice libraries to reviewed content | **BLOCKED** | Reviewed content/audio and rights; keep unavailable states honest |
| 21 | Complete production lesson activity adapters and completion semantics | **BLOCKED** | Depends on approved activity/content definitions and evidence contracts (Tasks 10–13, 19 and 28). Current `lessonAttempt.ts` and `lessonPreviewSession.ts` are explicitly preview/demo adapters; do not promote sample answer checks into production or infer mastery. Existing generic lifecycle idempotency is already tested. |
| 22 | Implement approved diagnostic evidence collection and placement evaluation (BE-05) | **BLOCKED** | Requires approved rubric, confidence policy, calibration evidence and validated speech recognition |
| 23 | Implement explainable four-week plan generation (BE-06) | **BLOCKED** | Requires approved curriculum mapping and valid placement evidence |
| 24 | Implement deterministic, evidence-based plan adaptation and replanning | **BLOCKED** | Requires approved adaptation rules, safeguards and regression fixtures |
| 25 | Integrate approved learning evidence into progress summaries | **TESTED** | `src/application/progressSummary.ts` reads the complete local attempt cursor, includes only `approved:<version>` lessons and counts required activities using the existing domain completion rule. Preview/demo/draft attempts are excluded; competency status remains `not_measured`. Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) passed 41/41 suites, Expo Doctor, TypeScript and ESLint. Android workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) completed SUCCESS (74/74 workflow steps), including the Progress UI contract, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and upload. Artifact speakbuddy-android-debug ID 16036327732, 59,667,017 bytes, SHA-256 fb995e441f8eb8cfdc5db5f3f2653858260557a7ea080adfb05b82ce63e2b1f7. |

## Page 4 of 6 — Speech, assessment and AI runtime (Tasks 26–34)

| # | Task | Status | Completion evidence / gate |
|---:|---|---|---|
| 26 | Approve and curate the Core-3000 vocabulary corpus and sense-level metadata | **BLOCKED** | Editorial review, provenance, licensing and curriculum approval |
| 27 | Implement persistent vocabulary review history and the approved scheduler (BE-07) | **BLOCKED** | Depends on approved corpus and review policy |
| 28 | Finalize speech-task evidence, confidence and assessment contracts | **BLOCKED** | Assessment rubric and calibration approval; self-reported comfort is not placement evidence |
| 29 | Validate native capture lifecycle and audio adapter contracts on target Android tiers | **DEFERRED** | Tier L/Tier M physical-device capture, permission denial, background stop and privacy checks |
| 30 | Evaluate and integrate on-device VAD (BE-08) | **BLOCKED** | Approved runtime/artifact, labeled evaluation clips and device benchmarks |
| 31 | Evaluate and integrate offline STT with word timestamps/confidence | **BLOCKED** | Approved pinned model, licence, WER/recall/latency evidence and Tier L/Tier M measurements |
| 32 | Integrate the approved on-device tutor LLM behind a typed adapter | **BLOCKED** | Model/license approval, prompt safety, memory/latency and offline tests |
| 33 | Integrate approved on-device TTS and audio playback lifecycle | **BLOCKED** | Approved voice artifact, licence, playback interruption and resource-cleanup tests |
| 34 | Implement pronunciation feedback and diagnostic scoring only from validated evidence | **BLOCKED** | Depends on Tasks 22, 28–33; no fabricated score, CEFR level or unsupported correction |

## Page 5 of 6 — Pack delivery and application integration (Tasks 35–42)

| # | Task | Status | Completion evidence / gate |
|---:|---|---|---|
| 35 | Approve exact model/content artifacts, versions, sizes, hashes and source URLs | **BLOCKED** | Per-artifact provenance, licence and redistribution approval |
| 36 | Finalize static pack manifest contract and compatibility rules (BE-09) | **BLOCKED** | Approved schema, allowlisted HTTPS origin and compatibility policy |
| 37 | Implement safe static manifest retrieval and validation | **BLOCKED** | Reject malformed, stale, incompatible or untrusted manifests |
| 38 | Implement resumable foreground downloads with bounded retries | **DEFERRED** | Requires approved real host/artifacts; validate HTTP Range, redirects and process restart |
| 39 | Verify SHA-256 integrity and atomic pack installation/recovery | **BLOCKED** | No asset becomes available before complete verification and atomic install |
| 40 | Implement pack storage quotas, cleanup and safe uninstall semantics | **BLOCKED** | Depends on the pack manifest, verified installation and storage model (Tasks 36–39). No production pack installation/storage lifecycle exists to apply quota or uninstall rules against yet; learner progress must remain separate from removable assets. |
| 41 | Replace demo repositories one approved content source at a time | **BLOCKED** | Requires validated installed packs; preserve truthful preview/unavailable labels until then |
| 42 | Integrate production local services into learner routes without direct SQL/native access | **TESTED** | Learner route audit `Docs/LEARNER_ROUTE_APPLICATION_AUDIT.md`; root notification response handling and reminder system-settings access moved behind application use cases; recursive learner-route boundary scan; notification lifecycle tests. Backend acceptance workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) passed Expo Doctor, TypeScript, ESLint and 40/40 suites; local-data workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) SUCCESS. |

## Page 6 of 6 — Verification, privacy and release acceptance (Tasks 43–50)

| # | Task | Status | Completion evidence / gate |
|---:|---|---|---|
| 43 | Complete Android database migration, restart and recovery acceptance | **DEFERRED** | Emulator/physical-device evidence; separate from CI migration tests |
| 44 | Complete Android microphone, permission, interruption and audio privacy acceptance | **DEFERRED** | Tier L/Tier M device results; verify no raw audio/transcript upload or persistence |
| 45 | Run full local-first offline and low-storage acceptance | **BLOCKED** | Depends on installable content packs and approved on-device runtime assets (Tasks 30–39). CI-only or demo-preview checks cannot establish real offline/low-storage acceptance. |
| 46 | Run domain, repository, migration and application integration regression suites | **TESTED** | Added `scripts/test-backend-regression.mjs` and `npm run test:backend-regression`; 38 deterministic suites passed. Workflow [47760988014](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47760988014) SUCCESS, including Expo Doctor, TypeScript, ESLint and all regression suites. Coverage includes event idempotency, transactional rollback, injected failure/recovery paths, bounded/corrupt-data handling, migration upgrade/rollback and application-boundary integration. |
| 47 | Benchmark VAD/STT/LLM/TTS latency, memory, thermal and battery on target tiers | **BLOCKED** | Depends on approved runtime artifacts and representative hardware |
| 48 | Complete TalkBack, 200% font, keyboard, Back and responsive Android acceptance | **DEFERRED** | Physical-device/emulator acceptance; browser/CI checks do not substitute |
| 49 | Complete security, privacy, content-rights and model-license release review | **BLOCKED** | Product/legal sign-off and auditable evidence |
| 50 | Produce release-readiness report and cross-chat handoff with all gates reconciled | **NOT STARTED** | No unresolved status ambiguity; no merge/deployment without explicit approval |

## Rules for every task and every new chat

1. Work only on `feat/android-frontend-foundation` unless the user explicitly approves a branch change.
2. Before starting a task, inspect its source, acceptance criteria, dependencies and existing tests. Do not repeat completed work.
3. Complete one task at a time. Implement, test, inspect failures, fix them and rerun relevant checks.
4. Mark **TESTED** only when the task's stated automated acceptance evidence passes. Keep physical-device, legal, curriculum and licensing gates separate.
5. After each task, update this file's status and progress snapshot, plus the relevant implementation status, changelog, backend plan and `Docs/AI_HANDOFF.md`.
6. At the end of every task, report the overall count (X/50), each page count, current task, evidence, remaining blockers and next task.
7. In a new chat, read this file and `Docs/AI_HANDOFF.md` first; resume from the first incomplete, unblocked task. Never reset the count.
8. Never add a conventional remote learner backend, cloud AI, cloud sync, audio upload, unapproved curriculum, model or content licensing assumption.

## Task completion record

| Date | Task | Result | Evidence |
|---|---|---|---|
| 2026-12-06 | 01 — BE-01 SQLite schema-version and migration hardening | TESTED | Commit `736a029c06fdc7d48fef2ec19dabded96b1202da`; workflow `47676326590` passed all 74 steps, including the in-memory SQLite migration suite and Android debug APK artifact upload |
| 2026-12-06 | 03 — Local repository and data-contract audit | TESTED | Audit `Docs/LOCAL_REPOSITORY_DATA_CONTRACT_AUDIT.md`; six repository modules inspected; relevant existing repository, validation, privacy, transaction and migration test steps passed in workflow `47676326590`; findings R-01–R-06 assigned to Tasks 04–07 |
| 2026-12-07 | 04 — Safe profile write and appearance data validation | TESTED | Source commit `99fca3b521a8620b8d2f9da194d63ab2370c71ff`; focused Local data boundary acceptance workflow `47687460842` completed SUCCESS with all 18 job steps passed, including Expo Doctor, TypeScript, ESLint, targeted repository regressions, SQLite migrations and appearance corruption tests |
| 2026-12-07 | 05 — Transaction rollback and reminder/database reconciliation | TESTED | Commits `a0b9911bb519fd24df505bb4bd16dbe2cfa58b7f`, `05cc139a4911ba196ed3facc02f7bcb2a9a34a11`, `bb2edd0356755155bc9de1865e04c19ea894a866`; focused workflow `47688294698` passed all 22 job steps, including failure injection across profile, attempt, streak, reminder and learner-data deletion flows |
| 2026-12-07 | 06 — Database initialization and close/reopen lifecycle | TESTED | Source commit `5ad239d0049cd341380856a0cbd56b5638989d08`; test suite `scripts/test-database-lifecycle.mjs`; focused workflow `47688840500` completed SUCCESS, 23/23 job steps, including Expo Doctor, TypeScript, ESLint, database migrations, database lifecycle tests and the complete existing local-data regression suite |
| 2026-12-07 | 07 — Application/domain/data boundaries and storage error mapping | TESTED | Source/test checkpoint `a5687eccd26358f9e98f707bf717428a62d02a9e`; focused workflow `47690362388` completed SUCCESS, 26/26 job steps. Includes bounded history reads, streamed complete export/limit failure, strict streak timestamp fixtures, presentation/application/domain boundary checks and typed safe error/retry handling |
| 2026-12-07 | 08 — SQLite schema/data dictionary and migration policy | TESTED | `Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md`; parity suite `scripts/test-schema-data-dictionary.mjs`; focused workflow `47691539897` completed SUCCESS, 27/27 steps including Expo Doctor, TypeScript, ESLint, migration/lifecycle and all local-data regression suites |
| 2026-12-07 | 09 — Content requirements reconciliation | TESTED | `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md`; traceability test `scripts/test-content-requirements-reconciliation.mjs`; focused workflow `47692959398` SUCCESS, 28/28 steps; broader Android workflow `47692959375` SUCCESS, 78/78 including debug APK assembly/upload |
| 2026-12-07 | 46 — Domain, repository, migration and application integration regression matrix | TESTED | `scripts/test-backend-regression.mjs` / `npm run test:backend-regression`; 38/38 registered suites passed in workflow [47760988014](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47760988014), including Expo Doctor, TypeScript and ESLint |
| 2026-12-07 | 42 — Learner-route application-service integration and native boundary enforcement | TESTED | `Docs/LEARNER_ROUTE_APPLICATION_AUDIT.md`; route-boundary and notification-navigation regression suites; workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) SUCCESS, 40/40 suites with Expo Doctor, TypeScript and ESLint; local-data workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) SUCCESS |


## Latest completion record — Task 25 — 7 December 2026

- Task 25 is **TESTED**. The versioned local progress summary is documented in `Docs/VERIFIED_PROGRESS_SUMMARY.md`.
- Backend workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) passed Expo Doctor, TypeScript, ESLint and **41/41 regression suites**.
- Android foundation workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract and Android/web JavaScript bundle exports. APK assembly was still running when this record was written; no APK artifact or physical-device result is claimed.
- Overall progress is **11/50 (22%)**; Page 3 is **1/9**. Task 10 remains BLOCKED pending product-owner and curriculum/editorial approval. Task 02 remains DEFERRED pending Android device migration/restart validation.


## Dependency-gate reconciliation — 7 December 2026

- Task 21 is BLOCKED: existing lesson-attempt lifecycle idempotency and generic completion conditions are already tested, but production activity adapters require approved activity definitions and evidence contracts. Current `lessonAttempt.ts` and `lessonPreviewSession.ts` are preview-specific and must not be relabelled as production.
- Task 40 is BLOCKED until pack manifest, verified installation and storage lifecycle work (Tasks 36–39) exists. Quota/uninstall behavior cannot be safely validated against a non-existent production pack store.
- Task 45 is BLOCKED until approved runtime assets and installable packs exist (Tasks 30–39). CI/demo previews cannot prove device-level offline and low-storage behavior.
- These status changes do not increase completion count. Overall remains 11/50 (22%). Task 10 remains the upstream product-owner and curriculum/editorial approval gate.


## Task 10 product-owner decision closeout — 7 December 2026 (task remains BLOCKED)

- The product owner directed that the recommended production-grade baseline be used for all remaining decisions.
- DEC-01–DEC-10 design direction is recorded in Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2 and Docs/DECISIONS/DECISION_LOG.md; DEC-02 Activity/Task placement is resolved.
- Added ADR-008 through ADR-014. Recommendations reference RFC 9562 UUIDv7, the Council of Europe CEFR descriptor framework, W3C PROV-DM, BCP 47, SPDX, Creative Commons license conditions, SemVer 2.0.0, JSON Schema 2020-12 and RFC 3339.
- Product-owner decision is not curriculum/editorial, language, assessment-calibration, legal/licensing or engineering/security sign-off. Those reviewers remain pending as listed in the brief.
- No canonical schema code, production importer, publishing workflow, pack installer or scoring policy was introduced. Task 10 remains BLOCKED; Tasks 11–16 remain dependency-gated. Overall completion remains 11/50 (22%).


## Task 10 reviewer packet preparation — 7 December 2026

- Added Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md (SB-REV-CURRICULUM-001 v0.1).
- The packet defines R1–R8 for hierarchy/Activity-Task boundary, CEFR descriptor mapping, seven competencies, prerequisites, MVP entity scope, editorial lifecycle, target-learner suitability and explicit exclusions.
- It traces relevant sections of the existing Product & Engineering Pack, Learning System, Curriculum, Diagnostic and Educational Content Library specifications.
- It records the Module/Unit source conflict and preserves the warning that the proposed 3,000-word distribution is not a CEFR standard.
- Packet status: IMPLEMENTED — NOT VERIFIED; review itself remains pending.
- Task 10 remains BLOCKED. Overall remains 11/50 (22%); no task completion count changes.
