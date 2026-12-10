# SpeakBuddy Documentation Index

**Branch context:** `feat/android-frontend-foundation`  
**Last updated:** 9 December 2026

This index lists the product, architecture, engineering, QA and development-continuity documents currently used by the SpeakBuddy Android-first application.

## Current continuation checkpoint — 11 December 2026

- **Active development branch:** `feat/android-frontend-foundation`.
- **Latest app/test source checkpoint:** `f41590802418a0b58022e5dbd5864af104b3faaa` (focused TypeScript and regression-test repair for FE-UX-33).
- **Current frontend task:** [FE-UX-33 — Product experience completion across all learner tabs](tasks/FE-UX-33-product-experience-completion.md). First launch, Learn, Practice and Words/Grammar have source/test coverage; Progress/Profile/Settings route review is being verified. Physical-device checks remain separate.
- **Backend regression:** workflow [48610073400](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400) completed SUCCESS (11/11 workflow steps; 47/47 registered regression suites).
- **Android foundation:** workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330) completed SUCCESS (82/82). Debug APK artifact [16435259494](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330/artifacts/16435259494) uploaded (59,666,348 bytes; archive SHA-256 fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f; expires 17 December 2026 18:08:57 UTC). Physical installation, cold launch and accessibility checks remain open; use ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md.
- **Dependency security:** the latest locked-dependency install reported 30 advisories (23 moderate, 6 high, 1 critical). See [BL-54](ROADMAP_BACKLOG.md) and DEPENDENCY_SECURITY_AUDIT.md; no forced dependency upgrade is approved.
- **Backend delivery remains 11/50 (22%)**; curriculum/schema, production AI, pack rights, physical-device and Phase 2 gates remain as documented.

## Historical programme checkpoint — 9 December 2026

- Frontend automated acceptance is 10/10; physical Android acceptance remains open.
- Backend implementation remains 11/50 TESTED. The content-schema task remains BLOCKED pending qualified curriculum/English editorial review.
- The product owner has authorized continued backend and release engineering. Independent tasks are active; specialist, asset-rights and physical-device gates remain explicit.
- See ENGINEERING_DELIVERY_CHARTER.md for accountable roles, next workstreams and decision gates. Latest local learner-session/SQLite verification is tracked in GitHub Actions runs 48266436732, 48266436737 and 48266436796.

## Source of truth and product specifications

- [Product & Engineering Documentation Pack](Product%20%26%20Engineering%20Documentation%20Pack.md) — parent product and engineering requirements.
- [UI/UX Instructions](UI-UX-Instructions.md) — accepted visual direction and navigation.
- [Features and User Flows](FEATURES_AND_USER_FLOWS.md) — onboarding, learner flows and phase boundaries.
- [Educational Content Library Specification](Educational_Content_Library_Specification%20(1).md) — content record, editorial, source-rights and pack requirements. **Version 0.1; proposed for review and approval.**
- [Personalization and Progress Tracking Specification](Personalization_and_Progress_Tracking_Specification.md) — learner evidence, personalization and review policy boundaries.
- [Diagnostic Assessment and Learner Placement](Diagnostic_Assessment_and_Learner_Placement_Specification.md) — proposed diagnostic tasks and conservative placement boundaries.
- [Languages, Accessibility and Privacy](Languages_Accessibility_and_Privacy_Specification.md) — language, microphone, audio and accessibility rules.
- [Technical Architecture and Database](Technical_Architecture_and_Database_Specification.md) — local-first architecture and SQLite boundaries.
- [Routes and Navigation](ROUTES_AND_NAVIGATION.md) — route inventory and navigation rules.
- [Features and User Flows (engineering detail)](FEATURES_AND_USER_FLOWS.md) — interaction contracts.
- [Engineering Modules](ENGINEERING_MODULES.md) — module boundaries.
- [Security and Privacy](SECURITY_AND_PRIVACY.md) — data handling boundaries.
- [Error Handling and Recovery](ERROR_HANDLING_AND_RECOVERY.md) — recoverable failures and lifecycle handling.
- [API and Data Contracts](API_AND_DATA_CONTRACTS.md) — local/application data interfaces.
- [Frontend to Backend Integration Handoff](FRONTEND_BACKEND_INTEGRATION_HANDOFF.md) — screen-to-service mapping, Language Worlds integration boundary and backend implementation sequence.
- [Language Worlds Learning Architecture](LANGUAGE_WORLDS_LEARNING_ARCHITECTURE.md) — mission model, Words + Grammar in Use integration, routes, services and production gates.
- [Frontend Acceptance Report](FRONTEND_ACCEPTANCE_REPORT.md) — automated frontend closeout, CI evidence and remaining device gates.
- [Engineering Delivery Charter](ENGINEERING_DELIVERY_CHARTER.md) — end-to-end workstreams, accountable roles, execution sequence, external gates and definition of done.
- [Testing and Acceptance Criteria](TESTING_AND_ACCEPTANCE_CRITERIA.md) — verification approach and gates.

## Project tracking

- [Implementation Status](IMPLEMENTATION_STATUS.md) — current milestone and verified progress.
- [Roadmap Backlog](ROADMAP_BACKLOG.md) — future work, dependencies and deferred decisions.
- [Change History](CHANGELOG.md) — meaningful source and documentation updates.
- [Full MVP Frontend Completion Tracker](tasks/FRONTEND_MVP_COMPLETION_TRACKER.md) — authoritative FE-UX-23–FE-UX-32 execution sequence and frontend completion count.
- [Current Branch Checklist](tasks/feat-android-frontend-foundation.md) — active branch work items and acceptance criteria.
- [Android Studio and Device Deferred Work](ANDROID_STUDIO_DEFERRED_WORK.md) — tasks requiring Android Studio, SDK, emulator or physical hardware.
- [Android Device Acceptance Runbook](ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md) — execution procedure for deferred device gates.
- [AI Handoff](AI_HANDOFF.md) — exact new-chat continuation state.
- Latest automated frontend closeout: FE-UX-16 through FE-UX-20 and BL-47 through BL-51 are TESTED at browser/source/Android CI scope. Browser workflow [47668615698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698) passed the Debate and Group Discussion journeys with accessibility/runtime/overflow checks (artifact 15995532854). Android workflow [47668675021](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021) completed SUCCESS (78 steps) and uploaded APK artifact 15996204278. Physical Android acceptance remains separate under AND-01–AND-23; production speech AI, curriculum, assessment and Phase 2 approvals remain open.

## Architecture decisions

- [Architecture Decision Records](DECISIONS/) — accepted architecture decisions, including Android app foundation and native speech-capture feasibility.
- [Decision Log](DECISIONS/DECISION_LOG.md) — product-owner decisions DEC-01–DEC-10 and outstanding specialist-review gates.
- [Curriculum and English Editorial Review Packet](CURRICULUM_EDITORIAL_REVIEW_PACKET.md) — R1–R8 reviewer sign-off package for Task 10; specialist response pending.
- ADR-008–ADR-015 — immutable content identity/revisions, CEFR/competencies/prerequisites, editorial lifecycle, provenance/rights, assessment metadata, BCP 47 localization, pack compatibility and Android pack-transfer policy.
- [BL-15 Pack-transfer checklist](tasks/bl-15-pack-transfer-execution-policy.md) — scheduler selection, metered-data consent, pause/resume/cancel and verification gates.

## Development boundaries

- Android-first React Native + Expo + TypeScript remains the approved application foundation.
- SQLite remains the local source of truth. No mandatory account, cloud synchronization, server-side AI or audio upload is introduced by the current MVP.
- Demo repositories and simulated learning experiences remain separate from production contracts.
- Content validators and pack preflight provide structural/build readiness only. They do not author, approve, publish, download or install production content.
- Android device, visual, accessibility and hardware validation must be supported by observed device evidence; CI compilation alone is not device acceptance.
- Preserve [SOURCE], [APPROVED], [PROPOSED], [OPEN], [IMPLEMENTED], [TESTED], [M], [2] and [3] labels in specifications and tracking documents.

- Latest browser responsive acceptance: FE-UX-21 / BL-52 passed workflow [47673221408](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47673221408), covering all 25 learner routes at 360×800, 390×844, 768×1024 and 1280×900 (100 route/viewport combinations; axe WCAG 2.2 A/AA, runtime and overflow). Artifact 15997474099. The Android retry for the test-only commit is still assembling APK; the previous APK remains valid for unchanged application source.

## Content schema decision closeout — 7 December 2026

The product owner has accepted the recommended design direction for DEC-01–DEC-10. This does not close Task 10: curriculum/English editorial sign-off remains pending, as do applicable Hindi language, assessment-calibration, per-asset legal/licensing and engineering/security reviews. No canonical content schema or production pack pipeline is implemented by the decision records alone. See CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2 and DECISIONS/DECISION_LOG.md.


## Task 10 review preparation — 7 December 2026

The curriculum/English editorial review packet is prepared from existing product, learning-system, curriculum, diagnostic and content-library documents. It identifies the Unit/Module hierarchy conflict, CEFR descriptor mapping questions, competency and prerequisite questions, MVP entity scope, editorial-state review and explicit exclusions. Reviewer identity and sign-off remain pending. Task 10 remains BLOCKED.


## Current frontend implementation checkpoint — 7 December 2026

Active branch \`feat/android-frontend-foundation\`; source checkpoint \`f67f7a4ba6ccff7561219544949f26ba2052fbe5\`. FE-UX-25 is IN PROGRESS (2/10 frontend workstreams complete). The lesson player now has activity-specific UI for all six authored patterns and read-only previous-step review. Current verification: backend [47885826616](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826616) passed; Android [47885826349](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826349) and browser [47885826307](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826307) were running at the last check. Verify final results before treating the task as tested or closed.


## FE-UX-25 verification update — 7 December 2026

Latest lesson-player source checkpoint: \`f279d9c491424fc5d8264936c1d815049f894f39\`. Browser journey/recovery and backend regressions passed in [47887106772](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106772) and [47887106551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106551). Android source checks and native project generation passed in [47887106576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106576); APK assembly was pending at the last check. FE-UX-25 is still IN PROGRESS; overall frontend completion remains 2/10.

## Current frontend checkpoint — 8 December 2026

Branch `feat/android-frontend-foundation`, source commit `b659707f9ead46aa89a0731d57ef8a668127f8e9`. Frontend completion remains 7/10 while FE-UX-30 awaits Android debug APK packaging. Browser workflow [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085) and backend regression workflow [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822) completed SUCCESS. Android workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) had passed source checks, TypeScript, ESLint, regression suites, bundles and native generation; Gradle APK assembly was pending. See AI_HANDOFF.md for the exact next action.

## Frontend programme update — 8 December 2026

FE-UX-30 is complete for automated CI acceptance: Android workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820) passed all 79 steps and uploaded APK artifact `16170763511`; browser [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085) and backend regression [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822) passed. Frontend progress is now 8/10. FE-UX-31 is active on source commit `81127cf9506aa46a861cd730555e6fd68adc47f3`; its Android, browser, backend-regression and local-data workflows are running. See `AI_HANDOFF.md` for exact verification and continuation details.

## FE-UX-31 test-harness correction checkpoint — 8 December 2026

Source revision 09713526cd1b7786720cd3a5c4a8336ac8b9385e includes the profile-editor render wait and a unique labelled-input selector for the unsupported web reminder control. Android [48120673000](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673000), browser [48120673293](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673293) and backend [48120673127](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673127) workflows are verifying this revision. FE-UX-31 remains in progress.


## Frontend programme checkpoint — 9 December 2026

FE-UX-31 (Profile, Settings, Privacy and Reminders) is complete for automated CI acceptance on `8a9576d41feef4961c45e0f7bcad53a1f001af6f`. Android [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296) passed 80/80 and uploaded APK artifact `16197848785`; browser [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294) passed 12/12 with screenshot artifact `16197357612`; backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327) passed 11/11. Frontend progress is **9/10** and FE-UX-32 is active. Physical Android acceptance remains separate; backend implementation remains paused at 11/50 (22%). See `AI_HANDOFF.md` and `tasks/FRONTEND_MVP_COMPLETION_TRACKER.md`.
