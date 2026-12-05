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

## Current continuation task
- `tasks/feat-android-frontend-foundation.md` — FE-UX-06 is TESTED (workflow 47528920172; APK artifact 15937061430). FE-UX-07 first-launch, FE-UX-08 Android Back and FE-UX-09 protected-route/deep-link access are IMPLEMENTED — NOT VERIFIED pending the combined Android foundation workflow and APK artifact upload.

## Engineering status and decisions
- IMPLEMENTATION_STATUS.md — current milestone state and verification checklist.
- AI_HANDOFF.md — instructions and verified next task for the next development session.
- DECISIONS/ADR-001-android-app-foundation.md — accepted Android framework, navigation and scope decision.
- DECISIONS/ADR-002-android-speech-capture-spike.md — development-only Android AudioRecord feasibility spike; production speech runtime remains open.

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
- tasks/feat-android-frontend-foundation.md — FE-UX-07 first-launch journey, FE-UX-08 Android Back/pause navigation and FE-UX-09 protected-route/deep-link access are implemented; complete the combined CI/APK gate. Then continue with the remaining learner journeys and cross-route QA.
