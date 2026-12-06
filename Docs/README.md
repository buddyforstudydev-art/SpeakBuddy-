# SpeakBuddy Documentation Index

**Branch context:** `feat/android-frontend-foundation`  
**Last updated:** 6 December 2026

This index lists the product, architecture, engineering, QA and development-continuity documents currently used by the SpeakBuddy Android-first application.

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
- [Testing and Acceptance Criteria](TESTING_AND_ACCEPTANCE_CRITERIA.md) — verification approach and gates.

## Project tracking

- [Implementation Status](IMPLEMENTATION_STATUS.md) — current milestone and verified progress.
- [Roadmap Backlog](ROADMAP_BACKLOG.md) — future work, dependencies and deferred decisions.
- [Change History](CHANGELOG.md) — meaningful source and documentation updates.
- [Current Branch Checklist](tasks/feat-android-frontend-foundation.md) — active branch work items and acceptance criteria.
- [Android Studio and Device Deferred Work](ANDROID_STUDIO_DEFERRED_WORK.md) — tasks requiring Android Studio, SDK, emulator or physical hardware.
- [Android Device Acceptance Runbook](ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md) — execution procedure for deferred device gates.
- [AI Handoff](AI_HANDOFF.md) — exact new-chat continuation state.
- Current appearance evidence: FE-UX-18 browser workflow [47661313286](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47661313286) passed actual theme-surface, radio-state, reload, axe and overflow checks (artifact 15993355811). Active frontend task: FE-UX-19 / BL-50, rendered accessibility and responsive acceptance across the remaining learner routes; browser workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) is SUCCESS (23 phone routes plus six wide-route checks; artifact 15992952661). Android workflow [47663164954](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663164954) is at Gradle debug APK assembly. Android device acceptance remains separate under AND-01–AND-23.

## Architecture decisions

- [Architecture Decision Records](DECISIONS/) — accepted architecture decisions, including Android app foundation and native speech-capture feasibility.

## Development boundaries

- Android-first React Native + Expo + TypeScript remains the approved application foundation.
- SQLite remains the local source of truth. No mandatory account, cloud synchronization, server-side AI or audio upload is introduced by the current MVP.
- Demo repositories and simulated learning experiences remain separate from production contracts.
- Content validators and pack preflight provide structural/build readiness only. They do not author, approve, publish, download or install production content.
- Android device, visual, accessibility and hardware validation must be supported by observed device evidence; CI compilation alone is not device acceptance.
- Preserve [SOURCE], [APPROVED], [PROPOSED], [OPEN], [IMPLEMENTED], [TESTED], [M], [2] and [3] labels in specifications and tracking documents.
