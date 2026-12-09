# SpeakBuddy — Engineering Delivery Charter

**Updated:** 9 December 2026  
**Repository:** buddyforstudydev-art/SpeakBuddy-  
**Active branch:** feat/android-frontend-foundation  
**Mandate:** Complete the original Android-first, offline-first learner MVP, including application services, local persistence, approved learning content, speech/runtime integration, pack delivery, quality and release acceptance.

## 1. Current delivery baseline

| Workstream | Current status | Evidence / limitation |
|---|---|---|
| Frontend UX | **10/10 complete for automated CI acceptance** | FRONTEND_ACCEPTANCE_REPORT.md; 30 learner routes, four viewport sizes, WCAG 2.2 A/AA and Language Worlds journey |
| Backend programme | **11/50 tasks tested** | tasks/50-task-backend-completion-tracker.md is the canonical counter |
| Onboarding/local session | Implemented; real-SQLite integration tests added and CI verification pending at this checkpoint | Session remains device-local convenience state, not authenticated identity |
| Android build | Latest atomic-session source is being verified by backend, local-data and Android workflows | APK assembly must complete before claiming a new artifact |
| Physical Android QA | **Open** | No inference from CI APK: process restart, TalkBack, 200% font, notification delivery, keyboard/Back, offline, microphone and device-tier checks need real device evidence |
| Production content and curriculum | **Gated** | Content-schema brief is not approved; qualified curriculum/English review packet R1–R8 is awaiting independent review |
| Assessment and placement | **Gated** | Rubric, calibration data, confidence policy and validated speech input required |
| Speech/AI runtime | **Gated** | Approved artifact, rights, model/runtime benchmarks and target-device testing required |
| Pack installation | **Gated** | Canonical manifest, approved host/artifacts, integrity/signature and install/recovery design required |

**Important distinction:** frontend completion means that learner journeys and UI states exist and passed automated acceptance. It does not mean that sample curriculum, diagnosis, vocabulary review, AI Talk or pack downloading are production-connected.

## 2. Engineering principles and non-negotiable boundaries

1. Preserve Android-first and offline-first operation. SQLite remains the learner-state source of truth.
2. Build backend as local application/domain services, repositories, pack storage and typed Android-native adapters. Do not invent a conventional cloud learner backend.
3. No production score, CEFR placement, mastery, vocabulary retention or adaptive plan without approved content and validated evidence.
4. Never store or upload raw microphone audio, transcripts or typed answers as an incidental feature.
5. Treat pack manifests, downloaded files, content, model output and learner input as untrusted; validate at boundaries.
6. Keep samples and demo fixtures isolated from production repositories and clearly labelled.
7. Do not let a structural validator imply educational quality, assessment calibration, copyright permission or release approval.
8. A green CI build is not physical-device, legal, curriculum or production acceptance.
9. Keep task counts stable. Only tasks explicitly marked TESTED increase the 50-task counter.
10. When the plan conflicts with observed failures or architecture constraints, record the reason and correct the plan rather than blindly following it.

## 3. Delivery workstreams and required roles

| Role | Accountability | What can be completed in this repository |
|---|---|---|
| Product owner | Priorities, scope, business trade-offs, account model and final acceptance | User decisions and explicit approvals; engineering must not fabricate these |
| Product/UX designer | Learner journeys, interaction states, accessibility and usability | UI implementation and automated UX/accessibility acceptance are substantially complete; review new integration regressions |
| Mobile engineer | Expo/React Native app, Android lifecycle, navigation, platform integration | Implement application shell, native adapters, permission/lifecycle handling and device-ready flows |
| Application/backend engineer | Use cases, domain rules, repository interfaces, SQLite, transactions and offline data | Implement local application services, schemas, repositories, validation, migration and recovery |
| Content platform engineer | Versioned content model, validators, importer, pack builder, manifest and installer | Implement once canonical schema and release contract have required approvals |
| Curriculum/English specialist | Curriculum hierarchy, CEFR alignment, language quality and learning progression | Must independently review/sign off R1–R8; software tests cannot replace this role |
| Hindi/localization reviewer | Natural Hindi explanations and localized learner instructions | Review only where localized content is included; do not self-certify translations |
| Assessment/psychometrics specialist | Diagnostic rubric, evidence, confidence, placement and mastery calibration | Provide rubric/calibration approval before diagnostic scores or placement are enabled |
| Speech/ML engineer | VAD, STT, LLM, TTS, evaluation sets and model/runtime performance | Implement typed adapters, evaluate approved models and benchmark on supported devices |
| Legal/licensing reviewer | Commercial use, modification, redistribution, voice/model/content/data rights and privacy | Review each source/artifact and record auditable evidence; attribution alone is not a licence |
| QA automation engineer | Unit, integration, migration, regression, browser, accessibility and failure-path tests | Add deterministic tests and CI acceptance for each increment |
| Android device QA/performance engineer | Install/restart, TalkBack, font scaling, lifecycle, PCM capture, battery, thermal and RAM | Requires emulator/physical devices; record exact models, OS and observations in the runbook |
| Security/privacy engineer | Threat model, local data exposure, secrets, file trust, consent and data lifecycle | Review security boundaries and test fail-closed behavior; independent review is required for release |
| DevOps/release engineer | Build reproducibility, CI artifacts, signing, provenance, store release and rollback | Maintain CI/debug artifacts and later design signed release pipeline; no production release without keys and approvals |

### Role coverage

I can act as the engineering implementation partner for architecture, mobile/application/backend code, code review, automated QA, threat-model review, technical documentation and delivery coordination. I cannot honestly substitute for an independent curriculum reviewer, licensed legal reviewer, assessment calibrator or a person running SpeakBuddy on the required physical Android devices. Those roles require named human reviewers, source artifacts or hardware evidence.

## 4. Execution order

### Track A — close current engineering verification
- Verify the real-SQLite onboarding/session atomicity tests and complete Android APK workflow.
- Reconcile the frontend tracker, backend tracker, implementation status and handoff so every document reports the same baseline.
- Maintain a clean branch history and never mark an unverified task TESTED.

### Track B — independent backend engineering
Continue work that does not require unapproved curriculum or licensed assets: local session and profile lifecycle, data integrity, transactional guarantees, migration resilience, export/deletion, safe application boundaries, offline state handling, typed failures, observability that respects privacy, dependency and supply-chain checks, performance budgets and release automation.

Do not create a new task-count denominator for routine hardening. Attach changes to an existing task where the acceptance criteria fit, or label them as non-counted hardening with their own evidence.

### Track C — content approval and content platform
- Task 10 / BE-02 stays BLOCKED until a qualified curriculum/English reviewer responds to R1–R8.
- After approval, close identity/revision, CEFR/competency/prerequisite, source-rights, assessment-metadata, localization and pack-compatibility decisions before implementing the canonical schema.
- Then complete Tasks 13–16: align validators, deterministic import/normalization, rights/editorial checks, reproducible pack build and readiness report.
- Build one reviewed Language World and first mission before scaling the full corpus.

### Track D — learner service integration
- Connect Learn, Path and lessons to versioned, approved local content and typed application use cases.
- Integrate grammar, listening and vocabulary using licensed, reviewed content.
- Build diagnostic and adaptive plans only after approved rubric, calibration and evidence contracts.
- Implement persistent vocabulary review only after the Core-3000 corpus and review policy are accepted.
- Replace demo adapters one vertical slice at a time, preserving explicit unavailable states until a validated pack is installed.

### Track E — speech, AI and pack delivery
- Pin each selected runtime/model/voice artifact with exact version, source URL, size, checksum and licence.
- Evaluate VAD/STT/LLM/TTS separately; benchmark accuracy, latency, memory, thermal and battery on approved Tier L/Tier M targets.
- Implement static manifest retrieval, bounded resumable download, SHA-256 verification and atomic installation only after manifest, origin and artifact rights are approved.
- Never claim working offline AI before end-to-end airplane-mode tests prove it.

### Track F — release and field acceptance
- Complete physical Android migration/restart, accessibility, notification, microphone privacy, offline/low-storage and device performance gates.
- Complete security/privacy and asset rights reviews.
- Produce one reconciled release-readiness report with tested, blocked, deferred and accepted risks separated.
- A debug APK is not a signed production release.

## 5. Decision gates — ask only when necessary

1. **Account model:** current MVP is intentionally account-free with a device-local profile and local resume/sign-out. Recommendation: retain this for the first offline-first release. Remote login should be added only when a defined value (cross-device sync, restore, multi-device progress or team/family accounts) justifies cloud identity, backend storage, privacy, recovery and support obligations. If remote accounts are required, stop before implementing credentials and agree identity provider, data ownership, backend, sync and recovery design first.
2. **Curriculum review:** obtain reviewer name/qualifications and signed R1–R8 outcome before Task 10 can close.
3. **Assessment calibration:** obtain qualified rubric/teacher calibration before scores or CEFR placement.
4. **Asset rights:** approve each content/audio/model/voice/dataset artefact before shipping.
5. **Android device matrix:** supply access to representative emulator/physical devices, especially target low- and mid-tier devices, for tasks 02, 29 and release acceptance.

No decision gate authorizes hiding a limitation or claiming a feature is complete before evidence exists. Continue independent work while a gate is pending.

## 6. Definition of done

A deliverable is complete only when source behavior, typed contracts, validation, persistence/migration and rollback (where applicable), loading/empty/error/offline behavior, privacy/security boundaries, focused tests, full regression, TypeScript, ESLint, relevant Android/browser CI, documentation and task status agree.

Features with external dependencies additionally require the relevant specialist approval, real content/model assets and device evidence. The definition of done is not met by mock UI, a green web build or a debug APK alone.

## 7. Current engineering checkpoint — 9 December 2026

- Frontend automated acceptance: **10/10**.
- Backend canonical task tracker: **11/50 TESTED**.
- Latest source commit before this document: d6421225691bbedfcec4a37ee862c2fea34361ca.
- New source slice adds real in-memory SQLite integration tests for completed-profile/session atomicity and injected session activation failure rollback. CI is pending for this source revision.
- Previous local-session source checkpoint eb963d523ef6d0bbeb512d0fedbc5b797a96b0e8 passed backend regression [48261520160], local-data boundary [48261520202], and Android foundation [48261520225]. Android debug APK was uploaded as artifact speakbuddy-android-debug; the latest source's new SQLite integration tests still require their own CI run.
- Current content-schema Task 10 gate and physical Android/device gates remain open as stated above.
