# SpeakBuddy — Android frontend completion checklist

**Branch:** `feat/android-frontend-foundation`  
**Baseline:** `a53ddc8e83622789e0883c609ac86be26e1cb76a`  
**Scope:** Complete the Android-first learner UI/UX and frontend, preserving the approved local-first architecture.  
**Owner:** Product owner + development assistant  
**Updated:** 2026-12-07

## Scope and guardrails

- [SOURCE] The parent product/engineering pack and current approved ADRs remain authoritative.
- [APPROVED] React Native + Expo SDK 54 + TypeScript + Expo Router; Android-first.
- [APPROVED] Five learner tabs remain Learn, Practice, Words, Progress and Me.
- [APPROVED] SQLite is the local source of truth; no mandatory account, cloud sync, cloud AI, speech upload or backend is introduced.
- [APPROVED] Existing Android native capture and AI Runtime Lab work remains separate from production learner inference.
- [SOURCE] Keep deterministic demo repositories separate from production interfaces; label simulated outputs and avoid claims of validated AI or assessment.
- [OPEN] Exact placement scoring, inference, model artifact/licence selection and under-18 policy remain gated by their source specifications and approval.
- No main-branch merge, deployment or branch deletion without approval.

> **Current tracking note — 6 December 2026:** FE-UX-10 is the latest feature task and is TESTED at source/automated-CI level. Earlier “Active task” headings have been relabelled as historical records; they are not the current queue. No subsequent source feature is specified. Physical Android acceptance remains deferred in the device runbook.


## Current verified continuation — 5 December 2026

**Last verified frontend slice:** FE-UX-06 — Grammar, Listening, Pronunciation and Pack Manager visual completion. [TESTED] Workflow `47528920172` completed successfully, including the focused route contracts, TypeScript, ESLint, configured regressions, Android/web exports, Expo Prebuild, native-module autolinking, Gradle APK assembly and artifact upload. Artifact `speakbuddy-android-debug`, ID `15937061430`, 58,903,664 bytes; SHA-256 `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`; expires 12 December 2026.

**Current verified frontend continuation:** FE-UX-07 (Welcome, Privacy, five-step Onboarding and Diagnostic), FE-UX-08 (Android hardware-Back and lesson pause/exit), and FE-UX-09 (protected learner routes and safe deep-link continuation) are **TESTED** at source/automated-CI level. Workflow `47543376464` completed SUCCESS on commit `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`, including TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload. Artifact `speakbuddy-android-debug`, ID `15943411074`, 58,903,660 bytes; archive SHA-256 `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`; expires 12 December 2026 at 16:53:51 UTC. Physical Android visual, TalkBack, large-font, Back and deep-link acceptance remains deferred.

### Closed task record — FE-24 local lesson-attempt persisted-state validation

**Status:** TESTED — source and automated CI acceptance; physical-device QA remains deferred.

#### Ordered subtasks
1. [TESTED] Inspect existing attempt lifecycle types, snapshot/event reducers, schema v2 repository, current tests and error/recovery specification.
2. [IN PROGRESS] Define a strict runtime parser for the persisted lesson-attempt snapshot shape produced by `startLessonAttempt` and `applyLessonAttemptEvent`; reject unknown/missing fields, invalid IDs/status/timestamps/activity ordering and malformed nested records.
3. [NOT STARTED] Integrate the validator into every snapshot read in `lessonAttemptRepository.ts`; return a safe typed storage-corruption error without exposing raw JSON or learner content.
4. [NOT STARTED] Add regression tests for valid lifecycle snapshots, malformed JSON, missing/extra fields, invalid status, invalid event order, inconsistent current activity, corrupt rows in list queries and no accidental persistence writes on read.
5. [NOT STARTED] Run focused tests, full configured regression suite, TypeScript, ESLint and Android foundation CI including APK upload.
6. [NOT STARTED] Synchronize implementation status, changelog, backlog, frontend matrix, handoff and documentation index with exact verification evidence.

#### Acceptance criteria
- Valid snapshots created by all existing lifecycle transitions continue to parse unchanged.
- Malformed JSON or invalid stored shapes are rejected before application/UI use.
- Read validation performs no database mutation and never silently resets/deletes a corrupt attempt.
- Error messages contain no snapshot JSON, answer text, transcript, audio URI or personal learner data.
- Event ordering/current-activity invariants agree with `lessonAttemptLifecycle.ts`; no new learning/scoring policy is introduced.
- Existing schema v2 and event idempotency semantics remain unchanged.

## Overall frontend work plan

| ID | Workstream | Status | Notes |
|---|---|---|---|
| FE-00 | Reconstruct branch baseline and reconcile docs | TESTED | Source tree and latest CI audited; see project handoff |
| FE-01 | Complete shared UI system and learner navigation shell | IMPLEMENTED — NOT VERIFIED | Existing primitives are minimal; inspect and complete accessibility, screen states and tab behaviour |
| FE-02 | Complete Today dashboard, learning path and plan overview | IMPLEMENTED — NOT VERIFIED | Deterministic local demo data only until real curriculum/plan engine exists |
| FE-03 | Lesson detail, player, six activity types and summary | IMPLEMENTED — NOT VERIFIED | Repeat, read aloud, sentence completion, quick-fire Q&A, listen-and-pick, guided dialogue |
| FE-04 | Practice hub, Free Talk and Role-play entry/session/summary UI | IMPLEMENTED — NOT VERIFIED | Simulated conversation only; no fake speech inference; microphone path stays gated |
| FE-05 | Vocabulary home, word detail and spaced-review UI | IMPLEMENTED — NOT VERIFIED | Demo vocabulary and clearly labelled demo scheduling |
| FE-06 | Progress overview and skill detail | IMPLEMENTED — NOT VERIFIED | Metrics must be evidence-backed or explicitly sample/demo data |
| FE-07 | Profile and Settings | IMPLEMENTED — NOT VERIFIED | Learning, audio, accessibility, privacy/data, storage and about |
| FE-08 | Pack manager and local storage experience | IMPLEMENTED — NOT VERIFIED | Reflect the actual Runtime Lab / approved native interfaces; no fake downloads |
| FE-09 | First-launch, diagnostic, placement and onboarding UX completion | IMPLEMENTED — NOT VERIFIED | Existing onboarding preserved; placement cannot be fabricated |
| FE-10 | Cross-cutting accessibility, offline, empty/error/loading/permission/recovery states | IMPLEMENTED — NOT VERIFIED | TalkBack, large fonts, touch targets, focus, reduced motion |
| FE-11 | Frontend regression, integration tests and Android release-readiness handoff | IMPLEMENTED — NOT VERIFIED | CI and APK pass; device acceptance is deferred in Docs/ANDROID_STUDIO_DEFERRED_WORK.md |
| FE-UX-01 | Design-system maturity and reusable visual primitives | IMPLEMENTED — NOT VERIFIED | Automated design-system contracts pass; Android visual/TalkBack gates remain blocked pending device availability |
| FE-UX-02 | Navigation shell and shared screen-layout refinement | IMPLEMENTED — NOT VERIFIED | Standardize tab-root headers and refine the existing five-tab shell without route changes |
| FE-UX-03 | Today, Path and Lesson visual experience | IMPLEMENTED — NOT VERIFIED | Depends on shared design-system and shell foundations |
| FE-UX-04 | Practice, conversation previews and Buddy identity | IMPLEMENTED — NOT VERIFIED | Keep scripted flows distinct from production speech functionality |
| FE-UX-05 | Vocabulary, Progress, Profile and Settings visual experience | IMPLEMENTED — NOT VERIFIED | Preserve sample/evidence boundaries |
| FE-UX-06 | Practice skill routes and Pack Manager visual/interaction completion | TESTED | Workflow 47528920172 completed with Android APK upload; physical visual/accessibility QA remains deferred |
| FE-UX-07 | Welcome, Privacy, five-step Onboarding and Diagnostic learner journey | TESTED | Workflow 47543376464 SUCCESS; local-first privacy, exact five-answer onboarding and diagnostic deferral retained; device acceptance deferred |
| FE-UX-08 | Android hardware-Back and lesson pause/exit navigation | TESTED | Workflow 47543376464 SUCCESS; Back decisions and lesson pause/exit contracts passed automated CI; physical-device Back acceptance deferred |
| FE-UX-09 | Protected learner routes and safe deep-link continuation | TESTED | Workflow 47543376464 SUCCESS; local-profile gating and allowlisted same-app deep-link continuation passed automated CI; device cold-start checks deferred |

## Historical task record — FE-01 shared UI system and navigation shell

**Status:** IMPLEMENTED — NOT VERIFIED

### Ordered subtasks

1. [TESTED] Inspect current branch structure, app routes, UI primitives, token/theme layer and approved UI/navigation specifications.
2. [IMPLEMENTED — NOT VERIFIED] Added SectionHeader, OptionCard, ProgressBar and StatePanel; enhanced PrimaryButton variants/loading/accessibility; updated AppText scaling; refined Screen keyboard/safe-area behaviour.
3. [IMPLEMENTED — NOT VERIFIED] Applied 200% text scaling support, labelled roles/states, 48dp minimum primary controls and tab accessibility labels; device/TalkBack checks remain open.
4. [IMPLEMENTED — NOT VERIFIED] Preserved five approved tabs, added icon pill active state, explicit labels and keyboard hide behaviour; onboarding guards retained.
5. [TESTED] The combined Android foundation workflow 47345313357 passed Expo Doctor, TypeScript, ESLint, all root regression suites, all FE-UX-01–05 contracts, Android/web exports, Expo Prebuild and native audio autolinking; Gradle APK assembly remains active.
6. [IMPLEMENTED — NOT VERIFIED] Documentation, runbook and handoff synchronized to the current feature-branch state.

### Acceptance criteria

- No feature placeholder is presented as a finished experience.
- Shared components use existing tokens and theme; no ad hoc design-system fork.
- Primary controls expose accessible role/name/state and have practical touch targets.
- Long content scrolls safely with system font scaling and safe-area insets.
- Loading, empty and recoverable error patterns have consistent layouts and recovery actions.
- Existing first-launch/onboarding guards and tab order remain intact.
- Dark and light theme colours retain readable contrast; status is never conveyed by colour alone.
- No new remote dependency or account gate is introduced.

### Required tests

- Existing onboarding domain tests.
- Existing route-guard tests.
- Root typecheck and ESLint.
- Focused tests for any new pure presentation/domain helper introduced.
- Android visual/TalkBack/large-font validation remains a separate device gate.

## Workstream acceptance details

### FE-02 Today, path and plan
- Today has a useful next action, plan progress, review reminder and a Buddy practice entry.
- Path is ordered and explains why each lesson is suggested.
- Plan overview groups the four-week plan and supports safe navigation.
- Empty and unavailable-content states point to the next valid action.
- Demo records are injected through a repository interface and carry an explicit demo data marker.

### FE-03 Lesson journey
- Lesson detail explains objective, time estimate where supplied, prerequisites/content availability and start/resume action.
- Player supports six activity interaction patterns with validation and clear feedback.
- Activity completion is local and idempotent in demo mode; incomplete activities are never counted as completed.
- Summary distinguishes demonstration feedback from validated assessment.
- Exit/re-entry preserves demo checkpoints without claiming production learner progress.

### FE-04 Practice / Talk
- Free Talk and Role-play are separate, understandable entry choices.
- Scenario availability and local runtime availability are explicit.
- Simulated scripted conversation is visually labelled as a preview/demo.
- No microphone opens without explicit user action and native permission.
- No UI implies an LLM/STT/TTS pipeline is connected when it is not.

### FE-05 Vocabulary
- Vocabulary coverage and due count are marked demo until backed by approved local learning data.
- Word detail includes meaning, example and optional audio only when installed content exists.
- Review controls give deterministic demo outcomes and do not claim validated spaced-repetition behaviour.

### FE-06 Progress
- Overview differentiates actual records from sample/demo metrics.
- Skill detail explains available evidence and sample limitations.
- No pseudo-precise proficiency or CEFR scoring is fabricated.

### FE-07 Profile/settings
- Local learner preferences are correctly described as device-local, not an account.
- Audio settings do not advertise unavailable voices.
- Accessibility controls either affect app behaviour or are clearly deferred; no inert toggles.
- Privacy choices are separate and truthful.
- Destructive data deletion has impact explanation and confirmation.
- About/licenses reports the implemented artifact state accurately.

### FE-08 Pack manager
- Uses approved local interfaces or an explicitly read-only demonstration when a production catalogue is unavailable.
- Installation controls only appear when exact artifact metadata, licensing and native runtime gates pass.
- Progress, pause/resume, retry and delete states are only shown when supported by actual implementation.
- Pack deletion explains that learner progress is separate.

### FE-09 Onboarding/diagnostic
- Preserve current five-question onboarding answers, SQLite draft persistence and route guards.
- Diagnostic briefing explains limitations; no assessment score/CEFR is shown without validated evidence.
- Insufficient evidence has a neutral retry/continue fallback consistent with the approved diagnostic specification.

### FE-10 Accessibility and resilience
- All screens handle applicable loading, empty, error, offline, permission-denied and low-resource states.
- TalkBack labels/state announcements, 200% text scaling, contrast, reduced motion and target sizes are checked.
- Audio lifecycle cleanup is verified before any production speech feature is exposed.

## Future work / external gates

- [BLOCKED] Android Tier L and Tier M physical-device capture and storage validation; product owner deferred Android Studio/device execution.
- [BLOCKED] Exact VAD/STT/LLM/TTS distributable artifact versions, file hashes, hosting URLs and redistribution approval.
- [BLOCKED] Production diagnostic scoring/evidence model and speech inference integration.
- [OPEN] Final supported Android device/version matrix and age/privacy policy.
- [DEFERRED] Admin console, remote accounts, cloud sync, real-person rooms, iOS parity and Phase 2/3 features.

## Change log

- 2026-12-04 — Created this branch-specific checklist after repository audit; frontend completion work begins with FE-01.


## Historical task record — FE-02 Today, learning path and plan preview

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Inspect learner journey, route specification, learning-system and curriculum specifications, and current onboarding/profile repository contracts.
2. [IN PROGRESS] Create a typed deterministic demo learning repository, isolated from the production SQLite interfaces.
3. [NOT STARTED] Turn the Learn tab into a useful Today dashboard with a clearly labelled preview next step and working navigation.
4. [NOT STARTED] Implement the Path and four-week plan overview screens with rationale, week grouping and empty/unavailable states.
5. [NOT STARTED] Implement lesson detail and the six activity-type preview player plus summary; clearly separate text/demo interactions from actual speech inference.
6. [NOT STARTED] Add focused tests for pure demo repository and progress/route rules; run root TypeScript, lint, onboarding and route-guard CI.
7. [NOT STARTED] Update feature specs, implementation status, changelog, documentation index and AI handoff.

### Acceptance criteria

- Demo learning content is deterministic, typed and injected through a demo repository, not mixed with the production learner profile repository.
- Every demo item and simulated outcome is visibly labelled as a preview; no progress or proficiency is represented as validated learner evidence.
- Today, Path, Plan, Lesson detail, Lesson player and Summary have working navigation and safe back behaviour.
- Every lesson card explains why it is suggested; no fabricated adaptive/AI recommendation is presented as live.
- The player demonstrates all six activity patterns; microphone capture is not invoked by demo controls.
- No cloud/API/auth/backend dependency is introduced.
- Existing onboarding and tab guards are preserved.


## FE-01 verification record — 2026-12-04

- [IMPLEMENTED] Shared section/option/progress/state UI primitives and accessible button/text foundations.
- [IMPLEMENTED] Five-tab navigation refinements and keyboard-aware, safe-area screen layout.
- [TESTED] Expo Doctor, TypeScript, ESLint, onboarding regression tests, route-guard regression tests, demo-learning regression tests and Android/web JS exports passed in CI run 47305020597.
- [TESTED] Android Prebuild and existing SpeakBuddyAudio module autolinking passed in CI run 47305020597.
- [OPEN] Android Gradle APK assembly remained in progress at handoff preparation; verify the final Actions result before claiming native packaging passed.
- [OPEN] No emulator, physical Android, TalkBack or 200% font-scale run was performed.

## FE-02 / FE-03 implementation record — 2026-12-04

- [IMPLEMENTED] Today dashboard reads the saved local daily-minute preference and includes a deterministic sample next action.
- [IMPLEMENTED] Four-week sample learning path and plan overview with recommendation rationale and content-availability states.
- [IMPLEMENTED] Lesson details, all six activity previews and a transparent non-persistent summary.
- [IMPLEMENTED] Typed demo learning repository is independent from production learner-profile persistence.
- [TESTED] Demo-learning tests verify goal clamping, week ordering, availability, all six activity types and exact sample answer checking.
- [TESTED] TypeScript, ESLint, existing onboarding/navigation suites and Android/web JS exports passed in CI run 47305020597.
- [OPEN] Full Android APK build/device behaviour and visual QA remain separate gates.

## Historical task record — FE-04 Practice hub and scripted conversation preview

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Inspect current Practice route, conversation UX specification, speech pipeline and privacy constraints.
2. [IMPLEMENTED — NOT VERIFIED] Added a deterministic scripted-preview repository with stable scenario IDs; it is separate from speech/runtime and learner-progress repositories.
3. [IMPLEMENTED — NOT VERIFIED] Practice hub now provides distinct accessible Free Talk and Role-play entry cards and explicit runtime availability messaging.
4. [IMPLEMENTED — NOT VERIFIED] Added Free Talk prompt, Role-play scenario list and a shared text-only session screen.
5. [IMPLEMENTED — NOT VERIFIED] Added a transparent non-persistent summary; session has no microphone access, LLM output, saved transcript or learner score.
6. [IMPLEMENTED — NOT VERIFIED] Added deterministic scenario tests, package script and Android foundation CI step.
7. [NOT STARTED] Update implementation status, feature/UI flow documentation, root changelog and AI handoff.

### Acceptance criteria

- Practice root has meaningful navigation and no generic feature-placeholder card.
- Free Talk and Role-play are distinct entry modes.
- Every prompt and Buddy response in this slice is authored, deterministic demonstration content.
- User text remains temporary in memory; it is not stored, uploaded or used as a learner assessment.
- No microphone permission is requested and no native audio module is invoked.
- UI clearly states AI Talk is not connected in this build.
- Loading/error/empty/unavailable routes provide safe navigation.
- No authentication, cloud API or new dependency is added.

### Required tests

- Scenario IDs are unique and known modes only are accepted.
- Every scripted scenario has a non-empty prompt, fixed response and explicit demo marker.
- Unknown scenario IDs return an unavailable result rather than fabricated content.
- Root TypeScript, ESLint, onboarding, navigation, demo-learning and demo-practice tests remain green.


## FE-05 implementation record — Vocabulary and review UI

**Status:** IMPLEMENTED — NOT VERIFIED

- [TESTED] Read the vocabulary and learning-system specifications. The catalogue is defined as 3,000 words, but this repository slice is only a small visual sample; the source does not authorize arbitrary review intervals.
- [IMPLEMENTED — NOT VERIFIED] Added a separate deterministic sample vocabulary repository with stable IDs, meanings, examples and learning hints.
- [IMPLEMENTED — NOT VERIFIED] Added searchable Words home, word detail route and a truthful review-unavailable state.
- [IMPLEMENTED — NOT VERIFIED] All content is labelled sample; no 3,000-word coverage figure, mastery state, audio playback or due-review count is presented.
- [NOT STARTED] Add vocabulary repository regression tests and CI run.
- [NOT STARTED] Complete visual, accessibility and Android device validation.

### FE-05 acceptance criteria

- Search filters only the sample catalogue and empty results have a clear recovery.
- Unknown word IDs show an unavailable state, not fabricated content.
- Definitions and examples are authored deterministic strings.
- Review screen does not invent due dates, intervals or completion states.
- No learner progress is persisted by the demo catalogue.

## FE-06 implementation record — Progress and skill details

**Status:** IMPLEMENTED — NOT VERIFIED

- [IMPLEMENTED — NOT VERIFIED] Added a deterministic skill registry with six skill areas and a no-evidence state.
- [IMPLEMENTED — NOT VERIFIED] Progress overview shows that evidence is not yet measured and explains the evidence requirement.
- [IMPLEMENTED — NOT VERIFIED] Skill detail uses an evidence-empty state and does not display invented scores, percentages, streaks or CEFR levels.
- [NOT STARTED] Add progress repository regression tests and CI run.
- [NOT STARTED] Complete visual, accessibility and Android device validation.

### FE-06 acceptance criteria

- No completed learner attempts means no progress metrics or skill mastery values.
- Unknown skill IDs show a recoverable unavailable state.
- Skill descriptions are explanatory only; they are not claims of measured learner performance.
- No demo preview interaction is counted as a completed lesson.

## Next exact task — FE-07 Profile and Settings

**Status:** NOT STARTED

### Ordered subtasks

1. Inspect the existing learner-profile repository and onboarding label registries.
2. Build the Me screen from actual locally persisted onboarding preferences and diagnostic-deferral status.
3. Add Profile detail without adding a remote identity/account or unsupported editing semantics.
4. Add Settings home with grouped routes for Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage and About.
5. Implement only controls backed by actual system/app behaviour; make unavailable voice, reminder, telemetry or download features read-only and explicit.
6. Add tests for pure profile label/status mapping, then run root TypeScript, ESLint and all regression suites.
7. Update implementation status, specifications, changelog and AI handoff.

### FE-07 acceptance criteria

- Local profile data is read through the existing SQLite repository; do not duplicate or mutate persistence contracts without approval.
- Profile is described as device-local, not a cloud account.
- Settings do not contain inert toggles or claim unavailable audio/pack/notification features.
- Accessibility page reflects system settings where the API provides a value; no fake in-app toggle.
- Privacy text reflects current build behaviour, including development-only microphone feasibility tools.
- Destructive deletion is not added without an approved data inventory and safe deletion contract.


## Historical task record — FE-07 Profile and Settings

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Inspect learner-profile SQLite repository, onboarding value registries and approved privacy/accessibility requirements.
2. [IMPLEMENTED — NOT VERIFIED] Added a typed profile presentation mapper sourced from the existing SQLite learner-profile repository and onboarding label registries.
3. [IMPLEMENTED — NOT VERIFIED] Replaced Me placeholder with saved local profile summary, Profile details route and Settings entry point; developer-only QA tools preserved.
4. [IMPLEMENTED — NOT VERIFIED] Added Settings home with grouped Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage and About sections.
5. [NOT STARTED] Implement truthful read-only detail pages; show real system font scale/reduced-motion preference where APIs permit, and clearly identify unavailable audio, reminders and production pack management.
6. [NOT STARTED] Add tests for profile value mapping and route-safe empty/error handling; run all root regression, type, lint, Android/web export checks.
7. [NOT STARTED] Update implementation status, profile/settings specifications, root changelog and AI handoff.

### Acceptance criteria

- Profile values come from the existing local SQLite learner-profile repository.
- Goal, deadline, daily minutes, native language and speaking comfort are display-only; no unsupported editing/replanning side effects are introduced.
- Diagnostic status is shown from the stored state; it is not converted into a placement score.
- Profile is explicitly described as device-local, not a cloud account.
- Settings groups cover Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage and About.
- Accessibility readouts reflect Android/system settings where the supported API provides them; no inert toggle is presented.
- Unavailable voice, reminder, telemetry, pack download and model settings are described as unavailable, not simulated.
- Current privacy wording distinguishes normal learner flows from development-only microphone feasibility tools.
- No remote identity, sync, API, storage permission or new dependency is introduced.
- Existing developer-only native storage and speech capture entries remain accessible in development builds.


## FE-07 implementation notes — 2026-12-04

- Profile is read-only and maps only persisted onboarding values plus the stored diagnostic deferral state.
- Settings are grouped into six areas. Audio, reminders, downloads, model installation and account controls are informational/unavailable rather than inert toggles.
- Accessibility page reads the current system fontScale and reduced-motion preference; it does not override Android accessibility settings.
- Privacy wording distinguishes normal learner screens from the development-only microphone capture feasibility route.
- No destructive profile deletion/export UI was introduced because a safe deletion contract is not yet approved.


## Historical task record — FE-08 Pack Manager and local storage experience

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Inspect Runtime Lab manifest/installer boundaries and learner app storage architecture.
2. [IMPLEMENTED — NOT VERIFIED] Added a typed learner-facing pack availability registry that distinguishes embedded preview content, production lesson packs and speech-model packs.
3. [IMPLEMENTED — NOT VERIFIED] Added the Pack Manager route and linked it from Settings → Downloads & Storage.
4. [IMPLEMENTED — NOT VERIFIED] Added explicit bundled-preview, not-integrated and blocked states; no invented download/install progress or actions.
5. [IMPLEMENTED — NOT VERIFIED] Added regression tests to ensure the learner-facing pack inventory cannot expose install/remove actions before production integration and exact model/licence gates.
6. [TESTED] Root TypeScript, ESLint, pack-availability contract, regression tests, Android/web exports and native Prebuild/autolinking passed in workflow 47345313357; APK assembly and artifact upload also passed.
7. [IMPLEMENTED — NOT VERIFIED] Updated feature/architecture docs, implementation status, changelog and AI handoff. Native Runtime Lab checks remain deferred.

### Acceptance criteria

- The learner app does not read or import the isolated Runtime Lab database or native installer.
- No model artifact is shown as installed or downloadable when exact pinned metadata and redistribution approval are absent.
- The screen distinguishes demonstration content bundled in the app from independently downloadable content packs.
- No fake progress bars, pause/resume, delete or retry controls are displayed.
- Pack deletion impact on learner progress is documented before destructive controls are ever exposed.
- All offline and empty states explain the next useful action without implying network is required for embedded content.


## Historical task record — FE-09 First-launch and onboarding UX finalization

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Audit existing Welcome, Privacy, five-question onboarding, route guards and Diagnostic screen against the approved source and implementation status.
2. [IMPLEMENTED — NOT VERIFIED] Added an explicit loading state, retryable local profile read failure and screen-reader announcement for save errors without changing the five-question schema.
3. [IMPLEMENTED — NOT VERIFIED] Added five radio groups with selected semantics, progressbar value announcement, larger back target and empty language-search guidance.
4. [IMPLEMENTED — NOT VERIFIED] Corrected footer copy so it does not promise profile editing.
5. [TESTED] Existing Diagnostic screen remains a transparent briefing/deferral; no microphone, speech scoring or CEFR result is added by this task.
6. [TESTED] TypeScript, ESLint, onboarding/route guards, learner UX contracts, all root regression tests and Android/web exports passed in workflow 47345313357.
7. [IMPLEMENTED — NOT VERIFIED] Synchronized onboarding, implementation status and handoff records.

### Acceptance criteria

- Preserve the approved five onboarding answers and existing SQLite persistence schema.
- Retry is available after a local profile read failure; do not force the learner to abandon saved answers.
- Saving state is communicated accessibly and duplicate submissions remain prevented.
- Option selections expose radio semantics and selected state to TalkBack.
- Progress exposes its current value and total through an accessible progressbar.
- Save failure explains that previously stored answers are unchanged and provides a retry action.
- No microphone request, speech recording, inference, diagnostic score or CEFR level is added.
- Copy must not promise profile editing or other features absent from the current build.


## FE-09 implementation record — 2026-12-04

- [IMPLEMENTED] Profile-read loading now uses a shared loading state panel.
- [IMPLEMENTED] Local learner-profile read failure offers retry and back-to-Welcome actions without treating a storage read failure as a blank profile.
- [IMPLEMENTED] Save button uses the shared busy/disabled state to prevent duplicate submissions.
- [IMPLEMENTED] Save errors use an assertive accessibility announcement and continue to state that earlier saved answers remain unchanged.
- [IMPLEMENTED] Every question's choices are grouped as radio options with selected state; the progress control announces current step out of five.
- [IMPLEMENTED] Added a 44dp back-action hit target and language-search no-result guidance.
- [IMPLEMENTED] Corrected the footer copy to avoid promising profile editing.
- [IMPLEMENTED] The approved five onboarding answers and SQLite persistence contract are unchanged.


## Historical task record — FE-10 Cross-cutting accessibility and resilience

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Audit shared text, button, choice, progress, screen and state components plus learner route controls.
2. [IMPLEMENTED — NOT VERIFIED] Added default heading semantics to display/H1/H2/H3 typography and centralized busy/live-region accessibility metadata for StatePanel.
3. [IMPLEMENTED — NOT VERIFIED] Expanded the vocabulary search-clear target and retained explicit accessible labels for icon-only actions in touched flows.
4. [IMPLEMENTED — NOT VERIFIED] Added radio-group semantics to onboarding choices and the listen-and-pick lesson sample.
5. [IMPLEMENTED — NOT VERIFIED] Added light/dark semantic contrast targets across base, raised and composited glass surfaces; primary button surface colour is separate from text/icon accent colours.
6. [IMPLEMENTED — NOT VERIFIED] Added pure regression tests for heading role defaults/overrides and loading/error announcement semantics.
7. [TESTED] Workflow 47345313357 passed route-registry, theme-contrast, accessibility/layout/design-system contracts, TypeScript, ESLint, root regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
8. [DEFERRED] TalkBack, large-font, real-device contrast, focus and reduced-motion checks are recorded in Docs/ANDROID_STUDIO_DEFERRED_WORK.md.

### Acceptance criteria

- H1/H2/H3/display content is exposed as heading semantics by default while explicit roles can override it.
- Loading panels announce busy state politely; errors announce assertively; no repeated noisy announcements are introduced.
- Every icon-only control has a clear accessibility label and at least a practical 44dp touch target or equivalent hitSlop.
- Selection groups use radioGroup semantics and each option exposes selected/disabled state.
- Progress controls expose min/max/current values.
- System text scaling up to 200%, reduced motion preference, safe-area and keyboard behaviour remain intact.
- Selected/error/success states are not conveyed only by colour.
- Do not claim TalkBack or physical-device validation from CI or source inspection alone.


## FE-11 — Frontend integration, route audit and release readiness

**Status:** IN PROGRESS

### Ordered subtasks

1. [TESTED] Enumerate the current app route tree and audit route destinations from all five learner tabs and shared navigation controls.
2. [IMPLEMENTED — NOT VERIFIED] Add automated route-file and root-stack registration checks for onboarding, all learner tabs, lesson/practice/vocabulary/progress/profile/settings/pack and developer QA routes.
3. [IMPLEMENTED — NOT VERIFIED] Fix learner-tab local-profile access failure so a SQLite read error displays retry instead of redirecting to Welcome.
4. [IMPLEMENTED — NOT VERIFIED] Add saving, duplicate-submit protection and recoverable error state to diagnostic deferral.
5. [IMPLEMENTED — NOT VERIFIED] Correct light-theme semantic text contrast and split gold text/icon accent from primary-button gold surface.
6. [IMPLEMENTED — NOT VERIFIED] Add automated WCAG AA contrast tests for light/dark semantic text colours and primary button label contrast.
7. [TESTED] Workflow 47345313357 completed successfully, including source/regression checks, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and upload of speakbuddy-android-debug (58,903,665 bytes).
8. [DEFERRED] Route/theme/keyboard/font-scale visual QA is tracked in Docs/ANDROID_STUDIO_DEFERRED_WORK.md and the execution procedure is Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md.
9. [DEFERRED] Physical Android, TalkBack, 200% font scale, SQLite process restart and Tier L/Tier M capture checks are separate device acceptance gates; do not infer them from CI.
10. [IMPLEMENTED — NOT VERIFIED] Synchronize implementation status, README, changelog, UI/navigation documentation, Android acceptance runbook, deferred-work log and AI handoff with current CI evidence.

### FE-11 acceptance criteria

- Every navigation destination resolves to a real route or a truthful unavailable state.
- A profile database read error must never be interpreted as a missing profile or send a learner through onboarding.
- Diagnostic deferral has visible busy and recoverable error states and cannot be submitted twice.
- Light/dark semantic text colours used for small text meet WCAG AA 4.5:1 against the screen background.
- Primary button label contrast meets 4.5:1 in both themes.
- Every learner route remains accessible from the approved five-tab navigation or a clear return action.
- No route introduces remote auth, cloud AI, audio upload or a new backend.
- CI success does not imply Android device or TalkBack validation.


### FE-11 final source polish — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Root index loading/error states now use the shared accessible StatePanel, including a retry action that does not reset learner data.
- [IMPLEMENTED — NOT VERIFIED] Empty native-language search now explains that no matching option was found and keeps Other language available.
- [IMPLEMENTED — NOT VERIFIED] Theme contrast regression checks now cover background, raised, glass and glass-strong composited surfaces in both themes.


### FE-11 navigation-copy audit — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Today’s “Explore your path” action now opens the Path route rather than Plan.
- [IMPLEMENTED — NOT VERIFIED] Path and Lesson detail use neutral “Back” labels because either can be opened from more than one parent route.


### FE-11 tab-loading accessibility refinement — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Replaced the learner-tab guard's standalone startup spinner with the shared StatePanel loading state, which announces a polite live-region and busy state through the existing accessibility contract.
- [IMPLEMENTED — NOT VERIFIED] Extended the route-registry regression suite to require the shared loading and recoverable error panels in the tab guard.
- [IN PROGRESS] CI run 47316409959 is validating source commit 9391d74ef18876db0e5f8e5862c486fc3e397209; APK assembly and artifact upload are not yet confirmed.
- [OPEN] TalkBack and physical-device announcement checks remain manual gates.


### FE-11 literal navigation destination audit — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Extended the route-registry suite to scan literal `router.push`, `router.replace`, `router.navigate`, `Redirect` and `Link` destinations across the app screen tree.
- [IMPLEMENTED — NOT VERIFIED] The audit normalizes Expo Router route groups and query strings, maps bracket parameters to dynamic segments, and validates concrete IDs against dynamic routes.
- [TESTED] The corrected route-registry suite passed in CI run 47323845810.
- [IN PROGRESS] The same run has passed TypeScript, ESLint, all domain/accessibility/profile/pack tests, route registry, contrast, Android/web JS exports, Expo Prebuild and native module autolinking. Gradle APK assembly and artifact upload are still pending.


## FE-12 — Practice skill pathways and sample vocabulary review — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED

- [IMPLEMENTED — NOT VERIFIED] Practice hub now has organized Speaking and Language Skills sections with dedicated Free Talk, Role-play, Grammar in Use, Listening and Pronunciation cards.
- [IMPLEMENTED — NOT VERIFIED] Added a deterministic three-question grammar sample flow with explanations and temporary screen state.
- [IMPLEMENTED — NOT VERIFIED] Added truthful Listening and Pronunciation readiness screens. They do not expose fake audio/microphone controls or fabricate pronunciation results.
- [IMPLEMENTED — NOT VERIFIED] Vocabulary review supports a five-word sample flow with reveal/next/finish states; it does not save mastery or due dates.
- [TESTED] Grammar-library regression, expanded route-registry coverage and vocabulary review-set tests passed in CI run 47327662972 before a later source update; confirm current full run 47328382388 for the combined baseline.

## FE-13 — Shared data isolation and screen-layout contracts — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED

- [IMPLEMENTED — NOT VERIFIED] Demo learning, vocabulary and progress repositories return defensive copies so UI/state-store mutations cannot alter shared fixtures.
- [IMPLEMENTED — NOT VERIFIED] Shared Screen applies both top and bottom safe-area insets while retaining keyboard adjustment behaviour.
- [IMPLEMENTED — NOT VERIFIED] Added a pure layout helper and layout/interaction contract suite for safe-area padding, keyboard settings, text scaling, accessible control roles and minimum target dimensions.
- [TESTED] TypeScript, ESLint, all domain/accessibility/route/contrast tests, Android/web exports, Android SDK setup, Prebuild and speech-module autolinking passed in CI run 47328382388 as of this update.
- [IN PROGRESS] Gradle APK assembly remains in progress; artifact upload is pending.
- [OPEN] Physical Android safe-area, keyboard, TalkBack, large-text and audio checks remain manual gates.


## FE-14 — Application boundaries and reusable async screen state — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED

- [IMPLEMENTED — NOT VERIFIED] Added typed application facades for learner profile/onboarding, learning, practice, vocabulary, progress and pack availability.
- [IMPLEMENTED — NOT VERIFIED] Migrated learner routes away from direct data repository imports.
- [TESTED] Added CI guard for Presentation → Application → Data; developer-only QA routes are the sole explicit exemption.
- [IMPLEMENTED — NOT VERIFIED] Added typed Result and application error/recoverability contracts with safe allowlisted context.
- [IMPLEMENTED — NOT VERIFIED] Added unmount-safe async resource loading/error/retry hook and adopted it in root startup, Today, Me and Profile.
- [TESTED] CI run 47333659567 passed TypeScript, ESLint, regression and architecture/accessibility suites, Android/web exports, Prebuild and speech-module autolinking.
- [IN PROGRESS] Android Gradle debug APK assembly and artifact upload.


## FE-UX-01 — Design-system maturity and reusable visual primitives — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED  
**Priority:** P0  
**Scope:** Improve the shared UI foundation before changing individual screen compositions. Preserve the existing Midnight Luxe / Ivory visual direction and local-first architecture; do not introduce new product capabilities.

### Ordered subtasks

1. [TESTED] Audit current design tokens, typography, shared cards/buttons, accessibility rules and the existing UI/UX reference documents.
2. [TESTED] Centralize typography weights and define reusable component sizing/surface tokens without changing existing defaults.
3. [TESTED] Add semantic GlassCard surfaces (default, soft and raised) using the existing theme palette and restrained elevation.
4. [TESTED] Add accessible large, medium and compact PrimaryButton size variants; preserve the current 52dp default and 48dp minimum.
5. [TESTED] Add deterministic design-system contract tests for typography completeness, button size minimums and theme-surface mappings.
6. [TESTED] Run TypeScript, ESLint, all root regression suites, Android/web exports, Expo Prebuild and native module autolinking in CI run 47338440760. Gradle APK assembly is still in progress and tracked separately from this task's source/test acceptance.
7. [TESTED] Synchronize the UI/UX specification, implementation status, backlog, changelog, design-quality plan and AI handoff.

### Acceptance criteria

- Existing dark/light palettes, spacing, radii and public component defaults remain compatible with existing screens.
- Shared typography values have one source of truth; AppText no longer duplicates the typography scale.
- Card variants use semantic theme surfaces; raised treatment uses restrained, platform-supported elevation.
- Every button size retains a minimum 48dp interaction height and accessible role, name, disabled and busy states.
- Automated contracts pass; no visual QA result is inferred from unit tests or bundle compilation.
- No new dependency, remote service, account, audio upload, cloud inference or production AI claim is introduced.

### Implementation and verification record

**Source:** `58e32c68140c0fc21b727ead19dec2af1265218a`  
**CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47338440760

- [IMPLEMENTED] AppText consumes centralized font-weight tokens; current font sizes and line heights are unchanged.
- [IMPLEMENTED] GlassCard supports default, soft and raised semantic surfaces; unchanged call sites retain the default glass surface.
- [IMPLEMENTED] PrimaryButton supports large, medium and compact sizes; the existing 52dp medium default is preserved and every size is at least 48dp high.
- [TESTED] CI passed Expo Doctor, TypeScript, ESLint, all existing/new regression suites, Android/web exports, Android SDK/toolchain setup, Expo Prebuild and SpeakBuddyAudio autolinking.
- [TESTED] The layout-contract suite now validates token-driven sizing rather than requiring a duplicated hard-coded `minHeight: 52` in the component.
- [IN PROGRESS] Gradle debug APK assembly and artifact upload remain pending in the same workflow.
- [BLOCKED] Dark/light visual review on Android, TalkBack, 200% font scaling, focus order and physical touch-target validation remain blocked until the Android test environment is made available.

FE-UX-01 is source- and automation-tested, but remains IMPLEMENTED — NOT VERIFIED overall because device visual/accessibility acceptance has not been performed.

---

## FE-UX-02 — Navigation shell and shared screen-layout refinement — 4 December 2026

**Status:** IN PROGRESS  
**Priority:** P0  
**Scope:** Improve visual consistency and hierarchy across the five existing tab roots and shared navigation shell. Preserve route names, navigation destinations, tab order and all current screen behaviour.

### Ordered subtasks

1. [TESTED] Audit the five tab-root headers, tab-bar configuration, Screen layout/safe-area handling and relevant mobile navigation/UI specifications.
2. [IMPLEMENTED — NOT VERIFIED] Added a reusable ScreenHeader supporting eyebrow, title, optional description and an optional trailing accessory, using existing typography/theme tokens.
3. [IMPLEMENTED — NOT VERIFIED] Migrated Learn, Practice, Words, Progress and Me tab roots to ScreenHeader while preserving their existing copy, quick actions and navigation.
4. [IMPLEMENTED — NOT VERIFIED] Refined five-tab visual states, spacing, active/inactive icon treatment and system safe-area handling without changing the accepted tab order or labels.
5. [IN PROGRESS] Added layout/header and navigation-shell contract coverage; awaiting CI for header semantics, optional content, tap targets and tab-shell invariants.
6. [IN PROGRESS] CI run 47339640464 is validating commit b714320dc6adf41315b6aa24779d31fd148876a1; do not mark tests complete until the run concludes.
7. [IMPLEMENTED — NOT VERIFIED] Synchronized the UI/navigation specification, implementation status, changelog and AI handoff; keep verification status separate.

### Acceptance criteria

- Exactly five tabs remain: Learn, Practice, Words, Progress and Me, in that order.
- No route path, destination or first-launch guard changes as part of this task.
- Every tab root has consistent title/description hierarchy while retaining its existing content and primary action.
- Header titles expose heading semantics; optional descriptions and accessories do not create duplicate announcements.
- Tab icons/labels expose clear selected state and preserve minimum accessible touch targets.
- Top/bottom safe areas, keyboard behaviour and scroll reachability are preserved.
- No decorative animation is added without reduced-motion handling.
- No backend, new product capability or new dependency is introduced.

### Validation gates

- [ ] TypeScript and ESLint pass on the task commit.
- [ ] All existing and new regression suites pass on the task commit.
- [ ] Route registry, Android/web exports and contrast checks pass.
- [ ] Dark/light visual review across the five tab roots.
- [ ] TalkBack, font scaling, safe-area, focus and tab hit-target review.

Device visual/accessibility gates remain separate from automated source checks.



### FE-UX-02 source implementation record — 4 December 2026

**Source commit:** `b714320dc6adf41315b6aa24779d31fd148876a1`  
**CI workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47339640464

- [IMPLEMENTED — NOT VERIFIED] Added `src/components/ScreenHeader.tsx` with optional eyebrow, required title, optional description and optional trailing accessory. It uses AppText/theme tokens and the h1 heading semantic.
- [IMPLEMENTED — NOT VERIFIED] Migrated Learn, Practice, Words, Progress and Me to the shared header, retaining their existing copy and the Learn daily-goal accessory.
- [IMPLEMENTED — NOT VERIFIED] Refined tab bar height/spacing and selected-icon border treatment while preserving five tab route names, order, labels, gold selected tint, keyboard hiding and safe-area insets.
- [IN PROGRESS] Extended the shared layout contract to validate ScreenHeader and tab-shell invariants. CI run 47339640464 is currently validating the source commit.
- [BLOCKED] Dark/light Android visual comparison, TalkBack, 200% font scale, focus order and physical touch-target checks remain pending until the device environment is made available.


## FE-UX-02 automated acceptance record — 4 December 2026

**Source commit:** `b714320dc6adf41315b6aa24779d31fd148876a1`  
**CI workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47339640464

- [TESTED] TypeScript, ESLint, all root regression suites including the extended layout/header/tab-shell contract, route registry, theme contrast, Android/web exports, Android SDK/toolchain, Expo Prebuild and native speech-module autolinking passed.
- [IN PROGRESS] Gradle debug APK assembly and artifact upload remain the final automated native-build gate.
- [BLOCKED] Physical dark/light visual review, TalkBack, 200% font scale, focus order and device touch-target acceptance remain blocked pending Android test-device availability.
- FE-UX-02 is therefore IMPLEMENTED — NOT VERIFIED overall until its manual visual/accessibility gates are executed.

---

## Historical task record — FE-UX-03 Today, Learning Path, Plan and Lesson experience — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED  
**Priority:** P0  
**Scope:** Improve visual hierarchy and task focus across Today, Path, Plan, Lesson detail, Lesson Player and Lesson Summary. Use existing application preview facades and deterministic demo content. Do not introduce new learning-engine behaviour.

### Ordered subtasks

1. [TESTED] Audit current Today/Path/Plan/lesson routes, preview application contracts, shared UI components and approved Today/Path/Lesson UI specifications.
2. [IMPLEMENTED — NOT VERIFIED] Redesigned Today composition around one clear sample next step, the existing daily-goal preference, Path preview and quick-practice shortcuts. Keep the recommendation and any displayed sample content explicitly identified as preview data.
3. [IMPLEMENTED — NOT VERIFIED] Redesigned Path as a readable four-week journey with clear week grouping, visual sequence and content-availability states. Do not invent lesson completion, mastery, proficiency or plan progress.
4. [IMPLEMENTED — NOT VERIFIED] Refined Plan overview into a clear fixed-outline summary and weekly breakdown. Retain the explicit non-personalized preview boundary.
5. [IMPLEMENTED — NOT VERIFIED] Redesigned Lesson detail with a strong objective/skill/duration hierarchy, six-step activity preview and a clear start action.
6. [IMPLEMENTED — NOT VERIFIED] Redesigned Lesson Player as a focused activity workspace with visible step context, readable prompt, activity-appropriate response control and clear continuation. Keep Repeat/Read Aloud text-only; no fake audio, microphone or speech feedback controls.
7. [IMPLEMENTED — NOT VERIFIED] Redesigned Lesson Summary as a sample-exploration completion state, listing the activities previewed without learner score, stored progress or inferred proficiency.
8. [TESTED] Added focused layout/interaction contract tests for journey grouping, availability labels, lesson activity semantics and honest preview/result states.
9. [TESTED] CI run 47341654669 passed TypeScript, ESLint, all root regression suites, route/accessibility/contrast checks and Android/web exports on source commit 7ced1acb140a9491d20405280cbebad7043774f0. Android native packaging remains in progress.
10. [IMPLEMENTED — NOT VERIFIED] Synchronized the UI/UX specification, frontend completion matrix, implementation status, design-quality plan, backlog, changelog and AI handoff.

### Acceptance criteria

- Today, Path, Plan and lesson routes continue to use the existing `@/application/learningPreview` facade; presentation code does not import repositories directly.
- The daily-goal value comes from the saved local onboarding preference. No fake weekly minutes, completed lessons, due reviews or streaks are shown.
- The four-week path remains fixed demonstration content. Available/unavailable lessons use the preview repository's actual availability fields.
- The Plan remains explicitly a fixed preview, not a personalized or adaptive plan.
- Lesson detail shows only authored preview metadata and the six supported activity patterns.
- Lesson Player retains the six activity-specific response patterns and existing deterministic checks; user-entered text remains temporary and is not uploaded or persisted.
- Repeat and Read Aloud remain text-only previews; no microphone, playback or voice-scoring action is implied.
- Summary reports only which sample activities were explored; no proficiency, completion history or persistent result is fabricated.
- Existing route paths, navigation destinations, SQLite schema, application facades and five-tab order remain unchanged.
- Accessibility, text scaling, safe areas, keyboard handling, loading/error/empty states and 48dp interaction minimums are preserved.

### Validation gates

- [x] TypeScript and ESLint passed in CI run 47341654669.
- [x] Existing and new root regression suites passed, including the FE-UX-03 learner-experience contract.
- [x] Route registry, contrast and Android/web JS exports passed.
- [ ] Android dark/light visual review of all six surfaces.
- [ ] TalkBack, large font, keyboard, safe-area, focus order and touch-target review.

Device visual/accessibility gates remain separate from automated source checks.

### FE-UX-03 implementation and verification record — 4 December 2026

**Source:** `7ced1acb140a9491d20405280cbebad7043774f0`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47341654669

- [IMPLEMENTED — NOT VERIFIED] Today now foregrounds the sample next step, preserves the saved daily goal, presents the four-week path as an outline and removes the misleading 0% sample progress bar.
- [IMPLEMENTED — NOT VERIFIED] Path uses week groupings, connected sequence markers, rationale and actual `preview-available` / `content-not-in-preview` repository states.
- [IMPLEMENTED — NOT VERIFIED] Plan is a fixed sample outline with week summaries; it does not imply diagnostic personalization or adaptive generation.
- [IMPLEMENTED — NOT VERIFIED] Lesson detail presents the authored objective, skill, duration and six activity patterns with one clear start action.
- [IMPLEMENTED — NOT VERIFIED] Lesson Player has an activity-focused prompt/response layout and step context. Repeat/Read Aloud remain text-only; text responses are still temporary.
- [IMPLEMENTED — NOT VERIFIED] Summary reports only sample activities explored and explicitly states no learner result was recorded.
- [TESTED] The new `test:learning-experience-contract` passed alongside the full existing TypeScript, lint, regression, route, accessibility, layout, contrast, application-boundary and design-system test set. Android and web JS exports also passed.
- [IN PROGRESS] Android SDK platform/native toolchain installation remains active in the workflow; Prebuild/autolinking/APK assembly are not yet confirmed for this source head.
- [BLOCKED] Real Android visual QA, TalkBack, 200% font scale, keyboard/focus, safe-area and device touch-target acceptance remain deferred pending device availability.

FE-UX-03 remains IMPLEMENTED — NOT VERIFIED overall until native build and manual Android visual/accessibility acceptance are separately confirmed.


## Historical task record — FE-UX-04 Practice, conversation previews and Buddy identity — 4 December 2026

**Status:** IN PROGRESS  
**Priority:** P1  
**Scope:** Improve the Practice hub, Free Talk, Role-play, shared text-only Session and Summary screens. Clarify the visual and interaction language for the Buddy companion without introducing unapproved character artwork or implying live speech/AI.

### Ordered subtasks

1. [TESTED] Audit Practice hub, Free Talk, Role-play, Session and Summary routes, deterministic scenario repository, existing shared cards/headers and speaking/privacy specifications.
2. [IMPLEMENTED — NOT VERIFIED] Refined Practice hub hierarchy so the user can distinguish scripted conversation previews, grammar sample practice and unavailable listening/pronunciation capabilities without one oversized global availability notice dominating the screen.
3. [IMPLEMENTED — NOT VERIFIED] Standardized Free Talk and Role-play headers and introductory content using the shared ScreenHeader; make their different learning purposes visually obvious.
4. [IMPLEMENTED — NOT VERIFIED] Redesigned Role-play scenario cards around setting, learner goal, role/context and a clear text-preview action. Preserve repository scenario IDs and authored copy.
5. [IMPLEMENTED — NOT VERIFIED] Redesigned the shared Session preview as a readable, turn-based dialogue layout with visually distinct authored Buddy prompt, temporary learner text and fixed sample Buddy reply. Keep explicit labels that distinguish demonstration lines from actual generated output.
6. [IMPLEMENTED — NOT VERIFIED] Redesigned the Summary as a truthful preview-end state with next navigation actions; do not imply that typed text was assessed, stored, or responded to by a live model.
7. [IMPLEMENTED — NOT VERIFIED] Established a restrained Buddy visual language using existing icon/token primitives, speaker labels and scripted-state labels. Bespoke character artwork or pose libraries remain [PROPOSED] and require product-owner approval.
8. [IMPLEMENTED — NOT VERIFIED] Added focused regression contracts for five routes, stable scenario links, scripted/demo markers, temporary response handling and absence of microphone/audio/network/AI inference actions.
9. [TESTED] Combined CI run 47345313357 passed TypeScript, ESLint, all FE-UX-01–05 contract/regression suites, Android/web exports, Expo Prebuild and SpeakBuddyAudio autolinking on branch head 999ce5a3085cf6abfcc63e4a1957d6ffead07640; Gradle APK assembly remains in progress.
10. [IMPLEMENTED — NOT VERIFIED] Synchronized the speaking UX specification, implementation status, design-quality plan, changelog and AI handoff.

### Acceptance criteria

- Practice tab retains all existing destinations: Free Talk, Role-play, Grammar in Use, Listening and Pronunciation.
- Free Talk and Role-play remain separate experiences with different purpose statements and scenario selection patterns.
- Role-play scenario IDs and scenario text continue to come from `@/application/practicePreview`; UI does not import data repositories directly.
- Free Talk and Role-play previews remain authored deterministic scripts. A typed response never changes the fixed Buddy reply or creates a live conversation.
- Session visually distinguishes the authored Buddy prompt, temporary learner text and fixed sample Buddy response, with clear labels and no misleading live status such as Listening/Thinking/Speaking.
- Summary says only that a demonstration was explored. It does not claim a completed AI session, learner score, pronunciation result, saved transcript or proficiency change.
- No microphone permission, recording, audio playback, STT, TTS, LLM, cloud API or network call is introduced.
- Listening and Pronunciation stay truthful unavailable/readiness states until approved offline content and validated runtime adapters exist.
- No bespoke mascot image, pose library, character name/personality lore or external asset is introduced without explicit product-owner approval.
- Existing route paths, sample repository IDs, local-first privacy boundaries, accessible labels, touch-target minimums and five-tab navigation remain intact.

### Validation gates

- [x] TypeScript and ESLint pass in combined CI run 47345313357.
- [x] Existing and new practice UX contract tests pass in combined CI run 47345313357.
- [x] Route registry, accessibility/layout/contrast and Android/web exports pass in combined CI run 47345313357.
- [ ] Android dark/light visual review of Practice, Free Talk, Role-play, Session and Summary.
- [ ] TalkBack, large fonts, keyboard, safe-area, focus and touch-target review.

Manual device visual/accessibility gates remain separate from CI.


### FE-UX-04 source implementation record — 4 December 2026

**UI source commit:** `47bd97d7ff2d422405701475ec1a20c9771913b9`  
**Contract-test commit:** `62e5dfdcb3b7bbe71ee1c027016ced2857bed0e7`  
**Combined CI workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357

- [IMPLEMENTED — NOT VERIFIED] Practice hub now groups Speaking and Language Skills clearly, retains all five existing destinations and uses a concise privacy/capability note instead of a large global unavailable-state panel.
- [IMPLEMENTED — NOT VERIFIED] Free Talk and Role-play use the shared ScreenHeader with distinct purpose copy; Free Talk emphasizes one everyday topic and goal.
- [IMPLEMENTED — NOT VERIFIED] Role-play cards highlight the numbered scenario, setting, objective, preview state and stable route action, using existing authored scenario records.
- [IMPLEMENTED — NOT VERIFIED] Session visually separates Buddy's fixed prompt, temporary learner text and the revealed authored sample response. Labels explicitly state that the reply is scripted and does not react to entered text.
- [IMPLEMENTED — NOT VERIFIED] Summary presents a preview-end state, lists what the sample included, and states that no session result was recorded.
- [IMPLEMENTED — NOT VERIFIED] A restrained Buddy mark uses the existing chat icon, violet token and speaker label. No character artwork, external asset, personality lore or new runtime capability was added.
- [IMPLEMENTED — NOT VERIFIED] Added `test:practice-experience-contract` to Android foundation CI. It checks five destinations, stable scenario IDs, authored dialogue, temporary text boundaries and absence of microphone/audio/network actions.
- [TESTED] Combined run 47345313357 passed the practice-experience contract, deterministic practice scenarios and full root regression set; APK assembly remains pending.
- [BLOCKED] Physical Android dark/light visual QA, TalkBack, large-font, keyboard, focus, safe-area and touch-target checks remain deferred pending device availability.

FE-UX-04 remains IMPLEMENTED — NOT VERIFIED overall until CI and manual device acceptance gates are separately confirmed.


### FE-UX-04 validation update — 4 December 2026

- CI run 47343119321 passed TypeScript, ESLint and the existing regression groups but exposed two overly strict string assertions in the new practice UI contract. The actual app labels were already accurate; the assertions expected earlier wording variants.
- [IMPLEMENTED] Updated the test contract to match the exact user-facing labels in commit `62e5dfdcb3b7bbe71ee1c027016ced2857bed0e7`.
- [TESTED] Combined run 47345313357 passed TypeScript, ESLint, the corrected practice UI contract, all regression suites, Android/web JS exports, Expo Prebuild and native speech-module autolinking. Gradle APK assembly remains active and artifact upload has not yet occurred.




### FE-UX-04 combined verification update — 4 December 2026

- [TESTED] Combined run 47345313357 validated the FE-UX-04 source and practice UI contract after FE-UX-05 was added to the same branch. The practice contract, deterministic scripted scenario test, and all other root regressions passed.
- [TESTED] Android/web JS exports, Expo Prebuild and SpeakBuddyAudio autolinking passed.
- [IN PROGRESS] Gradle debug APK assembly remains active in the combined workflow; no APK artifact is available until upload is confirmed.
- [BLOCKED] Android visual/TalkBack/large-font/focus/safe-area/touch-target acceptance remains pending a real emulator/device review.
## Historical task record — FE-UX-05 Vocabulary, Progress, Profile and Settings — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED  
**Priority:** P1  
**Scope:** Improve the Vocabulary list/detail/review, Progress overview/skill detail, Me/Profile and Settings home/sections. Preserve current application/data contracts and device-local privacy semantics.

### Ordered subtasks

1. [TESTED] Audit current Words, word detail, review, Progress/skill detail, Me/Profile and Settings routes, application preview facades, UI specs and evidence/privacy boundaries.
2. [IMPLEMENTED — NOT VERIFIED] Refined Words screen hierarchy: search, sample-bank status, result count, word list and review entry. Keep the eight-word demo catalogue explicitly labelled as sample data.
3. [IMPLEMENTED — NOT VERIFIED] Refined word detail hierarchy around meaning, example and learning hint. Keep unavailable pronunciation audio/review scheduling informational and do not add non-working audio controls.
4. [IMPLEMENTED — NOT VERIFIED] Refined sample review into a clear one-word-at-a-time preview with meaningful reveal/continue actions and honest finish state. It must not write mastery, review dates, coverage or due-state.
5. [IMPLEMENTED — NOT VERIFIED] Refined Progress overview and skill detail around evidence availability and the existing “NOT YET MEASURED” status. Do not add charts, percentages, streaks, CEFR estimates or evidence claims without data.
6. [IMPLEMENTED — NOT VERIFIED] Refined Me and Profile around the actual device-local onboarding values, read-only state and clear navigation to Settings. Do not add editing controls until preference mutation and plan recalculation contracts exist.
7. [IMPLEMENTED — NOT VERIFIED] Refined Settings home and six informational sections (Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage, About & Licenses). Preserve real Android system font-scale/reduced-motion values; unavailable capabilities remain informational, with no fake toggles or destructive controls.
8. [IMPLEMENTED — NOT VERIFIED] Added focused regression contracts for the learner evidence, profile and Settings boundaries for routes, sample vocabulary boundaries, no mastery/review scheduling, evidence-first progress, local profile read-only semantics and informational Settings states.
9. [TESTED] Combined CI run 47345313357 passed TypeScript, ESLint, all FE-UX-05 and existing root regression tests, route/accessibility/layout/contrast and Android/web JS exports; native Prebuild and autolinking also passed. APK assembly remains in progress.
10. [IMPLEMENTED — NOT VERIFIED] Synchronized the personalization/progress UX specification, frontend completion matrix, implementation status, design-quality plan, changelog and AI handoff.

### Acceptance criteria

- Words list/detail/review continue to use `@/application/vocabularyPreview`; progress screens use `@/application/progressPreview`; profile/settings use `@/application/learnerProfile` and current platform APIs. No UI imports a data repository directly.
- The current vocabulary set is shown as sample content, not as Core-3000 catalogue coverage. No mastery, due dates or spaced-review queue is invented.
- Review interaction remains temporary demo state. A sample completion does not update vocabulary status, progress or persisted history.
- Progress remains evidence-first. Skills without valid evidence remain “not yet measured”; no placeholder zero, percentage, CEFR band, streak or synthetic chart is introduced.
- Profile values come from the existing saved local onboarding record. Profile and learning preferences remain read-only while editing/plan recomputation are not implemented.
- Settings shows existing device-local and platform-derived values truthfully. Audio, cloud, pack, export/deletion and reminder settings remain unavailable or informational where the underlying capability does not exist.
- No new database fields, mutations, routes, network calls, analytics, background jobs or runtime dependencies are introduced by this UI task.
- Accessibility, system text scaling, reduced motion, safe areas, keyboard/focus and minimum 48dp controls remain preserved.

### Validation gates

- [x] TypeScript and ESLint pass in combined CI run 47345313357.
- [x] Existing and new vocabulary/progress/profile/settings UI contracts pass in combined CI run 47345313357.
- [x] Route registry, accessibility/layout/contrast and Android/web exports pass in combined CI run 47345313357.
- [ ] Android dark/light visual review of Words, Review, Progress, Me, Profile and Settings routes.
- [ ] TalkBack, large fonts, focus, safe-area and touch-target review.

Manual device visual/accessibility gates remain separate from CI.


### FE-UX-05 implementation and combined verification record — 4 December 2026

**Vocabulary/Progress source:** `abd2353b97dcc0f30f6abb9ce7dff437624e3458`  
**Profile/Settings source:** `c7b9bddc72f3801ec93200b43e0da72751ead9e0`  
**Contract test:** `1ece5a0e00206598a073ecdb8d08376d6b138931`  
**Final import cleanup:** `5b751432cc7b0a6f4d868216dc84586d2663288f`  
**Profile import fix:** `999ce5a3085cf6abfcc63e4a1957d6ffead07640`  
**Combined CI:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357

- [IMPLEMENTED — NOT VERIFIED] Words now uses a compact sample-catalogue status treatment, improved result/list hierarchy and retained search, clear-search, accessible word navigation and sample-review entry.
- [IMPLEMENTED — NOT VERIFIED] Word detail uses ScreenHeader and a clear meaning/example/hint layout. Pronunciation audio and review scheduling remain explicitly unavailable.
- [IMPLEMENTED — NOT VERIFIED] Sample review uses consistent headers and compact preview-boundary messaging. Its five-word state remains in memory only and writes no mastery, coverage, due dates or review history.
- [IMPLEMENTED — NOT VERIFIED] Progress and skill detail use a stronger evidence-first hierarchy, retain “NOT YET MEASURED” and avoid synthetic percentages, CEFR estimates, streaks or charts.
- [IMPLEMENTED — NOT VERIFIED] Me/Profile use shared screen headers and compact device-local profile messaging. Existing values remain read-only; no preference editing or plan mutation was added.
- [IMPLEMENTED — NOT VERIFIED] Settings home/sections use shared headers and compact information surfaces. Existing Android text-scale and reduced-motion readings remain intact; unavailable settings remain informational and no inactive switch/destructive control was added.
- [IMPLEMENTED — NOT VERIFIED] Added `test:learner-evidence-settings-contract` to Android foundation CI.
- [TESTED] Combined CI run 47345313357 passed Expo config, TypeScript, ESLint, all five FE-UX contract suites, every existing root regression suite, route/accessibility/layout/contrast/application boundary/design-system tests, and Android/web JS exports. Expo Prebuild and native speech-module autolinking passed.
- [IN PROGRESS] Gradle debug APK assembly remains active; no artifact upload has yet been confirmed.
- [BLOCKED] Physical Android visual review in dark/light themes, TalkBack, 200% font scaling, keyboard/focus, safe-area and device touch-target validation remain open.

FE-UX-05 is implemented and automated-source-tested, but remains IMPLEMENTED — NOT VERIFIED overall until native build and manual device visual/accessibility acceptance are confirmed.

## FE-12 — Policy-driven vocabulary review scheduling core — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED  
**Scope:** Pure deterministic scheduling transition that consumes a caller-supplied, versioned policy. It deliberately does not select production interval values or connect the sample review UI to learner persistence.

### Ordered subtasks

1. [TESTED] Review the personalization specification: review outcomes are described, but production interval values, scoring and state-transition policy remain open.
2. [IMPLEMENTED — NOT VERIFIED] Added src/domain/vocabularyReviewScheduler.ts with UTC date arithmetic, explicit time-zone validation, policy version/reason code and caller-injected transition values.
3. [IMPLEMENTED — NOT VERIFIED] Excluded retained and needs_relearning as single-review target states; not_assessable preserves the current snapshot without changing the due date.
4. [IMPLEMENTED — NOT VERIFIED] Added focused Node/TypeScript regression coverage for determinism, policy injection, not-assessable behavior, invalid policy/timestamp values and absence of mastery/CEFR/score outputs.
5. [IN PROGRESS] Run the full Android foundation workflow including TypeScript, ESLint and the new scheduler suite.
6. [NOT STARTED] Keep the engine unconnected until the product owner approves interval policy, event schema, retention and persistence contracts.

### Acceptance criteria

- No production review interval is hard-coded in the domain module.
- A policy is explicitly versioned and supplies one transition for each assessable outcome.
- All timestamps include a time zone and are normalized to UTC.
- Not-assessable outcomes do not update review state or dates.
- A single review cannot set retained or needs_relearning.
- The engine never emits mastery, proficiency, score or CEFR values.
- The existing sample review UI remains temporary and non-persistent.

---

## CONTENT-01 — Typed educational-content validation and pack preflight — 4 December 2026

**Status:** IMPLEMENTED — NOT VERIFIED  
**Scope:** Source-side structural validation and release-readiness preflight for reviewed, local-first content packs. This task does not author content, approve the proposed content specification, publish a pack, download assets or install a pack.

### Ordered subtasks

1. [TESTED] Inspect the proposed Educational Content Library Specification and existing content/domain contracts. Keep all unapproved fields, level allocations, content-count targets and licensing assumptions marked [PROPOSED] or [OPEN].
2. [IMPLEMENTED — NOT VERIFIED] Add focused validators for vocabulary, grammar, lesson, exercise, phrase, speaking-task, assessment, conversation-scenario and dialogue records, including their documented cross-record/catalogue references.
3. [IMPLEMENTED — NOT VERIFIED] Add content-source rights validation and versioned content-pack manifest validation.
4. [IMPLEMENTED — NOT VERIFIED] Add pack preflight that requires successful structure checks, complete mandatory review results, source-rights decisions and measured asset size/SHA-256 agreement before returning `ready_for_pack_build`.
5. [IMPLEMENTED — NOT VERIFIED] Add the end-to-end `validateSpeakBuddyContentPack` orchestration API. It requires explicitly declared content types, checks only their declared sections, joins validation/preflight results and does not report a pack as released or installed.
6. [TESTED] Add and wire focused Node regression suites for each validator, content rights, manifest, preflight and end-to-end pack validation.
7. [TESTED] Current head `67fc44093369814bfedadd152a0598aec3174d95`: TypeScript, ESLint, content validator suites (including the end-to-end pack pipeline), existing root regression suites, Android/web JS exports, Expo Doctor (18/18), Prebuild and SpeakBuddyAudio autolinking passed in workflow `47393256932`.
8. [IN PROGRESS] Complete Gradle debug APK assembly and confirm artifact upload in workflow `47393256932`; do not mark this gate tested until GitHub reports a final successful run and artifact.
9. [IMPLEMENTED — NOT VERIFIED] Synchronize implementation status, changelog, documentation index and AI handoff with the final CI conclusion.

### Acceptance criteria

- Each validator rejects malformed required fields, invalid enumerations and unresolved references within its defined contract.
- Content categories are explicit; undeclared non-empty content sections are rejected rather than silently included.
- Manifest schema/version, HTTPS source, checksum and size fields are structurally validated; no pack is downloaded by this task.
- Content rights are explicit and tied to affected content; unclear/prohibited redistribution blocks pack-build readiness.
- Every required content record has exactly one mandatory review result and every required asset has a safe relative path, expected/measured byte count and expected/measured SHA-256.
- Incomplete review, missing rights, missing measurement, unsafe paths, mismatched bytes/hashes, missing references and failed validators block readiness.
- The successful decision is only `ready_for_pack_build`; it does not imply release, installation or user availability.
- The validators do not invent curriculum allocations, CEFR policy, scoring thresholds, review intervals, licensing permission or final schema approval.
- No content download, learner-facing pack install, remote backend, cloud AI, audio upload, account, or new runtime dependency is introduced.

### Validation record

- [TESTED] Workflow `47393256932` passed Expo Doctor, TypeScript, ESLint, all configured root regression suites including content validation and pack orchestration, Android/web JS exports, Android SDK setup, Expo Prebuild and native audio-module autolinking.
- [IN PROGRESS] Gradle APK assembly is still running; artifact list is empty at this handoff update.
- [OPEN] Full workflow conclusion and artifact upload must be confirmed.
- [DEFERRED] Android device acceptance remains in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

### Next exact task

Confirm workflow `47393256932` and its APK artifact. Then review CONTENT-01 validator edge cases against the proposed content specification and update only discrepancies supported by the source contract. Do not connect validators to production download, publishing or learner flows until the content specification and pack-release policy are approved.


---

## FE-15 — Read-only local progress projection contract — 4 December 2026

**Status:** TESTED  
**Scope:** Compose existing deterministic lesson completion, evidence eligibility and competency evidence summaries behind one typed application API. No SQLite writes, assessment scoring, CEFR, mastery or learner-facing integration.

### Ordered subtasks

1. [TESTED] Audit existing lifecycle, completion, evidence-quality and competency-summary modules and their regression tests.
2. [IMPLEMENTED — NOT VERIFIED] Add `src/application/progressProjection.ts` as a read-only composition boundary.
3. [IMPLEMENTED — NOT VERIFIED] Derive required activity completion from the existing assignment/attempt contract.
4. [IMPLEMENTED — NOT VERIFIED] Evaluate evidence using an explicitly caller-supplied versioned quality policy; keep observation time timezone-qualified and normalized.
5. [IMPLEMENTED — NOT VERIFIED] Produce per-competency evidence summaries from eligible/inconclusive/excluded observations without computing a score or proficiency band.
6. [TESTED] Focused integration regression tests cover composition, invalid references, empty evidence, duplicates and separation of completion from evidence quality.
7. [NOT STARTED] Wire the application projection to a local repository only after the logical event/attempt/assignment schema is approved in the technical architecture documents.
8. [NOT STARTED] Expose progress projection in learner screens only after evidence and presentation semantics are approved; keep current demo facades distinct meanwhile.

### Acceptance criteria

- The projection is pure/read-only and deterministic for the same inputs.
- Required activity completion remains distinct from learning evidence and competency evidence.
- Evidence quality uses a caller-provided versioned policy; no production threshold is selected here.
- Invalid duplicate evidence IDs, invalid timestamps and bad assignment/attempt references are rejected.
- Empty or inconclusive evidence is represented explicitly, not as a zero competency score.
- No score, mastery, CEFR, streak, level promotion or recommendation is derived.
- No SQLite schema, persistence mutation, UI route or dependency is introduced.

### Validation

- [TESTED] Workflow `47396706196` passed Expo Doctor, TypeScript, ESLint, all configured regression suites including `test:progress-projection`, Android/web JavaScript exports, Expo Prebuild and native audio-module autolinking.
- [IN PROGRESS] Gradle debug APK assembly remains active; artifact upload has not run. This native packaging gate is tracked separately from FE-15 source/test verification.
- [DEFERRED] Android device QA remains tracked separately.


---

## FE-16 — Runtime validation for application error envelopes — 4 December 2026

**Status:** TESTED  
**Scope:** Harden the existing typed application-error boundary so malformed envelopes and unapproved context fields are rejected at runtime. This is a contract-hardening task only; it does not implement retry orchestration, correlation-ID generation, localized message rendering, telemetry, or the proposed failure matrix.

### Ordered subtasks

1. [TESTED] Audit the existing `ApplicationError`, `createApplicationError`, `isRetryableApplicationError`, `Result` helpers and current regression suite.
2. [IMPLEMENTED — NOT VERIFIED] Add `isApplicationError(value)` as a strict runtime type guard for the existing stable error code, category, recoverability, retryability and required safe metadata.
3. [IMPLEMENTED — NOT VERIFIED] Validate optional context against the existing feature/route/retryCount/packId/schemaVersion allowlist; reject unknown fields and invalid scalar values.
4. [IMPLEMENTED — NOT VERIFIED] Make `createApplicationError` validate its constructed envelope and throw a generic `TypeError` for invalid descriptors without copying raw causes, stack traces or free-form user content.
5. [IMPLEMENTED — NOT VERIFIED] Extend the application-result regression suite with valid, malformed, unknown-field and sensitive-context cases.
6. [IN PROGRESS] Run Android foundation CI: TypeScript, ESLint, application-result tests and the complete regression/build pipeline.
7. [NOT STARTED] Keep native retry/backoff, user-facing recovery UI and failure-injection/device tests separate until the recovery policy is approved.

### Acceptance criteria

- The runtime guard accepts valid existing application-error envelopes and rejects unknown top-level/context fields.
- Required strings are non-empty; retryability is boolean; retry count is a non-negative safe integer; schema version is a positive safe integer.
- Only the existing declared context keys and feature values are accepted.
- The factory does not include arbitrary exception objects, stack traces, transcripts or raw learner content.
- Retry classification continues to require both `retryable === true` and `recoverability === 'retry'`.
- No retry policy, backoff values, telemetry pipeline, correlation-ID generator, UI copy or product recovery behaviour is invented.
- The generic Result success/failure/map semantics remain unchanged.

### Validation

- [TESTED] Workflow `47398390133` completed successfully against commit `cc777c23bfb96a1393aaf7d2caea38c5fa01c257`; debug APK artifact uploaded.
- [DEFERRED] Native lifecycle, permission, storage, migration, offline and process-kill failure injection remains in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


### FE-16 validation correction — 4 December 2026

- [BLOCKED] First workflow attempt `47398214209` found a TypeScript narrowing error in the optional `feature` context field.
- [IMPLEMENTED — NOT VERIFIED] Corrected the runtime guard's narrowing to the non-nullable feature union in commit `cc777c23bfb96a1393aaf7d2caea38c5fa01c257`.
- [TESTED] Corrected workflow `47398390133` succeeded, including the application-result test, complete configured suite, Android packaging and artifact upload.


---

## FE-17 — Atomic onboarding completion persistence — 5 December 2026

**Status:** TESTED  
**Scope:** Make the existing, approved learner-profile onboarding completion write atomic. Preserve the current schema, onboarding answers, validation and local-only behavior. No new tables or retention policy.

### Ordered subtasks

1. [TESTED] Inspect the current learner-profile repository, schema version 1, onboarding validation and database transaction API.
2. [IMPLEMENTED — NOT VERIFIED] Refactor onboarding draft persistence into a repository-private helper that accepts the already-open database connection.
3. [IMPLEMENTED — NOT VERIFIED] Execute the draft upsert and `onboarding_completed` state update in one SQLite transaction during `completeOnboarding`.
4. [IMPLEMENTED — NOT VERIFIED] Keep standalone draft saves as one atomic SQL upsert and preserve their current behavior.
5. [IMPLEMENTED — NOT VERIFIED] Add isolated repository tests for successful transaction commit, failure rollback, single-connection use and invalid-draft rejection before database access; also cover preservation of the completion marker on later draft saves.
6. [TESTED] Corrected workflow `47482054920` passed TypeScript, ESLint, the atomic onboarding transaction suite, all configured regression suites, Android/web exports, Expo Prebuild, native audio autolinking, Gradle APK assembly and artifact upload.
7. [TESTED] Synchronized implementation status, changelog, Android deferred-work log and AI handoff with the successful CI evidence.

### Acceptance criteria

- Completing onboarding persists all five answers and the completion marker in one transaction on the same SQLite connection.
- A failure during either write rejects the operation and the transaction rolls back both changes.
- Invalid onboarding drafts are rejected before opening the database.
- Saving a draft without completing onboarding remains a single upsert and does not set the completion marker.
- No schema migration, new table, new dependency, remote service or learner-data field is introduced.
- No partial success is reported when completion persistence fails.

### Validation boundary

- Automated repository tests use a deterministic fake database/transaction harness; they do not replace native SQLite QA.
- Force-stop, process-kill, WAL and real SQLite rollback checks remain deferred to AND-06/AND-07 in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


### FE-17 test-harness correction — 5 December 2026

- [BLOCKED] First attempt `47481951136` exposed an error in the test harness connection counter (the counter was attached to the module-level mocked dependency rather than the repository's injected connection provider); the application code typechecked and linted successfully.
- [IMPLEMENTED — NOT VERIFIED] Corrected the test harness injection and added explicit verification that the completed marker survives a subsequent draft update.
- [IN PROGRESS] Corrected CI run: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47482054920.


---

## FE-18 — Lesson player interaction state machine and UX completion — 5 December 2026

**Status:** TESTED (automated source/CI scope; device gates deferred)  
**Scope:** Complete and verify the learner-facing interaction contract for the six existing sample lesson activity types. This is a front-end preview task: it must not imply real audio, microphone capture, AI, saved attempts, assessment or proficiency.

### Ordered subtasks

1. [TESTED] Audit the existing lesson detail/player/summary routes, six activity definitions, shared components and current UI contract suite.
2. [IMPLEMENTED — NOT VERIFIED] Define a typed, pure, in-memory session state machine for activity selection, response editing, choice selection, submission, retry, advance and completion.
3. [IMPLEMENTED — NOT VERIFIED] Implement explicit per-activity submit outcomes: repeat/read-aloud text-only acknowledgement; sentence-completion normalized accepted-answer check and retry; listen-and-pick sample explanation and continuation without a listening-assessment claim; quick-fire/guided-dialogue temporary-text acknowledgement without generated reply.
4. [IMPLEMENTED — NOT VERIFIED] Wire the lesson player UI to the state machine; prevent stale feedback after edits, duplicate submission and invalid advance.
5. [IMPLEMENTED — NOT VERIFIED] Improve accessibility for choice selection, progress, feedback and keyboard-visible text responses while preserving system text scaling.
6. [IMPLEMENTED — NOT VERIFIED] Add deterministic transition tests for all six activity types, correct/incorrect answers, reset, final completion and unknown lesson handling.
7. [TESTED] Workflow 47488696511 passed TypeScript, ESLint, all configured regression suites, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
8. [TESTED] Updated the frontend completion matrix, implementation status, changelog, deferred-work log and AI handoff with exact CI/artifact evidence.

### Acceptance criteria

- All six activity types have an explicit, tested state transition and action label.
- Editing a response or changing a choice clears stale feedback and returns the action to submit/check.
- Sentence completion only advances after an accepted answer; incorrect input offers a retry hint.
- Listen-and-pick shows an explanation based on the selected sample choice, then permits continuing; it is not reported as real listening assessment.
- Quick-fire and guided-dialogue responses remain in memory only and do not trigger network, persistence or AI calls.
- The player cannot advance before the current activity is ready, cannot skip an activity through repeated taps, and reaches summary exactly once after the final activity.
- Exiting returns to lesson detail; unknown lesson IDs render the unavailable state.
- No microphone/audio controls, scores, CEFR, mastery, progress persistence or AI response are fabricated.
- Existing lesson summary remains explicit that no learner result was recorded.

### Validation boundary

- The state machine is for the existing sample preview only. Durable attempts/checkpoints remain blocked on approval of the attempt/event schema.
- Device-specific keyboard, TalkBack, large-font and Back behavior remain AND-01/AND-04/AND-05 in Docs/ANDROID_STUDIO_DEFERRED_WORK.md.


### FE-18 implementation checkpoint — 5 December 2026

- [IMPLEMENTED — NOT VERIFIED] Added src/application/lessonPreviewSession.ts with typed active/completed states, response/choice reset, accepted-answer retry behavior, transcript explanation, temporary text acknowledgement, guarded advance and action labels.
- [IMPLEMENTED — NOT VERIFIED] Rewired app/lesson/player/[lessonId].tsx to use the state machine, protect primary actions against rapid duplicate taps and expose accessible choice-group and live feedback semantics.
- [IMPLEMENTED — NOT VERIFIED] Added scripts/test-lesson-preview-session.mjs and registered it in package scripts and Android foundation CI.
- [IMPLEMENTED — NOT VERIFIED] Updated the existing learning-experience UI contract test to assert the state-machine boundary.
- [TESTED] Full verification workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47488696511; all jobs and steps completed successfully.


### FE-18 automated verification closeout — 5 December 2026

- [TESTED] Workflow `47488696511` completed successfully on source commit `61182bf0a5b2d465ea24e243345e35aaf72056f1`.
- [TESTED] TypeScript, ESLint, lesson preview state-machine tests, UI contract tests and all configured root regression suites passed.
- [TESTED] Android and web exports, Expo Prebuild, SpeakBuddyAudio autolinking, Gradle debug APK assembly and artifact upload passed.
- [TESTED] Artifact `speakbuddy-android-debug` uploaded (58,903,658 bytes), SHA-256 `1ed2b99e983c3a2244c66107f66c3477c31e03c7c9641c8c9b455145fb1f1980`; expires 12 December 2026.
- [DEFERRED] Android install/cold launch, keyboard, TalkBack, 200% font scale, visual checks and real-device Back behavior remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- FE-18 is closed for source and automated CI acceptance only; it does not make the preview a production lesson engine.


## FE-24 — Persisted lesson-attempt snapshot validation

**Status:** TESTED — source and automated CI acceptance; physical-device QA remains deferred.

### Verified implementation
1. [TESTED] Strict exact-shape validation for existing schema-v2 lesson-attempt snapshots, including identifiers, statuses, timestamp formats, nested activity state, assessment IDs and event receipts.
2. [TESTED] Lifecycle receipt fingerprints replay through the existing reducer; the reconstructed snapshot must match the persisted state.
3. [TESTED] All repository read paths validate stored state and return safe DATABASE_CORRUPT application errors for invalid snapshots.
4. [TESTED] Corrupt rows are preserved; reads do not reset, delete, overwrite or silently skip them.
5. [TESTED] Focused repository tests cover valid lifecycle states, malformed data, receipt tampering, safe error envelopes and absence of writes/deletes on rejected reads.
6. [TESTED] Workflow `47522196911` passed TypeScript, ESLint, all configured regression tests, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.

### Verification evidence
- Source commit: `d26ce80de6321c4c77e766cf8f62b2bcbdb3ab9e`.
- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47522196911 — SUCCESS.
- Artifact: `speakbuddy-android-debug`, ID `15934491435`, 58,903,660 bytes.
- SHA-256: `67d8fa9c9ba66f7dc3929fe6279807f90a617670b51c6ad2b51dfe8374d60313`.
- Artifact expiry: 12 December 2026.
- [DEFERRED] Physical Android SQLite corruption, force-stop/restart and device accessibility remain under `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

---

## FE-25 — Safe async-resource errors and corruption-aware Progress recovery

**Status:** TESTED — source and automated CI acceptance; physical-device QA remains deferred.

### Verified implementation
1. [TESTED] Audited the async-resource hook, validated application-error contract, Progress, StatePanel and existing UI/test contracts.
2. [TESTED] Added safe error normalization: only plain, validated ApplicationError envelopes are copied into a frozen allowlisted snapshot; raw Error objects, arbitrary rejection values and cross-realm Error/class instances are rejected.
3. [TESTED] Extended the shared async-resource error state to preserve the optional safe ApplicationError without retaining raw exception data.
4. [TESTED] Progress hides Retry for DATABASE_CORRUPT and typed non-retryable errors; unknown failures and explicitly retryable application errors retain Retry.
5. [TESTED] Added privacy-safe corruption messaging without automatic data repair/reset promises.
6. [TESTED] Added `scripts/test-async-resource-recovery.mjs`, registered in package scripts and Android foundation CI.
7. [TESTED] Workflow `47524747556` passed TypeScript, ESLint, all configured regressions including FE-25, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload.
8. [TESTED] Synchronized task checklist, implementation status, backlog, changelog, frontend matrix, handoff, index and recovery spec.

### Verification evidence
- Corrected source commit: `286e889666473629862808b9c65a497b2bb50c25`.
- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47524747556 — SUCCESS.
- Artifact: `speakbuddy-android-debug`, ID `15935213691`, 58,903,664 bytes.
- SHA-256: `aaa0c7439d461b1dcc5c63ffafd33fe46ce074d9583f0ec689b76aefb7de9ea2`.
- Expires 12 December 2026.
- [DEFERRED] Physical Android corruption, restart, TalkBack, large-font and keyboard acceptance remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.


## FE-26 — Validate persisted learner-profile records before application use

**Status:** TESTED — source and automated CI acceptance; physical-device QA remains deferred.
**Task type:** Source-side local persistence integrity
**Scope:** Existing SQLite schema v1 and current learner-profile repository only. No schema migration, data reset, encryption change, cloud sync or product-flow change.

### Context
`learnerProfileRepository.ts` currently reads SQLite columns through a TypeScript row type and maps them directly into application state. TypeScript does not validate persisted runtime values. A malformed enum, invalid boolean flag or inconsistent native-language pair could therefore cross the storage boundary and reach onboarding/profile UI without validation.

### Ordered checklist
1. [TESTED] Audited the authoritative onboarding/profile requirements, `src/data/onboarding.ts`, `learnerProfileRepository.ts`, application error contract, current profile/onboarding consumers and existing repository test harnesses.
2. [IMPLEMENTED — NOT VERIFIED] Defined a strict runtime validator for the existing persisted learner-profile row shape and accepted enum/value domains. Reject unknown or missing required columns where applicable; preserve documented nullable fields.
3. [IMPLEMENTED — NOT VERIFIED] Validated boolean storage representation, diagnostic status, daily minutes, goal/deadline/speaking-comfort values, native-language code/name consistency and string bounds before constructing application state.
4. [IMPLEMENTED — NOT VERIFIED] Mapped invalid persisted rows to a safe `DATABASE_CORRUPT` application error with feature-only context; never include raw row values, SQL, profile text or native-language content in the error.
5. [IMPLEMENTED — NOT VERIFIED] Ensured reads do not repair, reset, overwrite or delete malformed rows. Keep valid existing rows and the SQLite schema unchanged.
6. [IMPLEMENTED — NOT VERIFIED] Added focused tests for valid rows, nullable values, invalid enum/flag/value types, unknown fields, language-pair inconsistencies, safe error redaction and absence of writes/deletes on failed reads.
7. [TESTED] Workflow `47527286422` passed the focused suite, TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
8. [TESTED] Synchronized implementation status, backlog, frontend matrix, error/recovery spec, changelog, docs index and AI handoff with exact verification evidence.

### Acceptance criteria
- Persisted learner-profile values are runtime-validated before they enter application state.
- Validation accepts all valid rows created by the current onboarding repository and preserves nullable fields.
- Invalid rows fail with a safe typed corruption error; raw profile values never appear in error context or UI.
- No implicit data repair, deletion, reset, migration or fallback to fabricated learner preferences occurs.
- Existing onboarding save/complete/defer behavior and valid profile mapping remain unchanged.
- Physical-device corruption/restart and accessibility checks remain separately tracked in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

### Verification evidence
- Source commit: `1fb3d563c7c1d2442135839f36d1776b8c180d5e`.
- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47527286422 — SUCCESS.
- Artifact: `speakbuddy-android-debug`, ID `15935564896`, 58,903,661 bytes.
- SHA-256: `e218487c50a8be7e041c318ff1f864756cb9f497232b6e45f19992a1fa4883d5`.
- Expires 12 December 2026.
- [DEFERRED] Physical Android corruption, restart and accessibility acceptance remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

---

## FE-UX-06 — Practice skill routes and Pack Manager visual completion

**Status:** IN PROGRESS
**Task type:** Learner-facing frontend completion
**Routes:** `/practice/grammar`, `/practice/listening`, `/practice/pronunciation`, `/packs`

### Ordered checklist
1. [TESTED] Audited the four current routes, shared design-system components, route registry, learner feature flows and frontend integration constraints.
2. [IN PROGRESS] Refine the four screens to use consistent screen headers, capability/status hierarchy, section structure, action placement and mobile-first spacing.
3. [NOT STARTED] Improve Grammar preview progress, answer selection/feedback/finish affordances while keeping the three authored examples temporary and unscored.
4. [NOT STARTED] Improve Listening and Pronunciation readiness experiences so blockers, planned learner value and safe next actions are easy to understand; do not add audio, microphone or score controls.
5. [NOT STARTED] Improve Pack Manager inventory hierarchy and blocker presentation; do not add install/download/pause/resume/delete controls before release governance and verified artifacts are approved.
6. [NOT STARTED] Add route-focused UI contract tests covering navigation, accessibility labels, preview-only behaviour and absence of unsupported capability actions.
7. [NOT STARTED] Run focused tests, TypeScript, ESLint, complete configured regressions and Android foundation CI through APK artifact upload.
8. [NOT STARTED] Update frontend matrix, implementation status, changelog, handoff and documentation index with exact evidence.

### Acceptance criteria
- The four routes look and behave as one coherent extension of the approved Practice and Settings design system.
- Grammar remains a deterministic, authored three-question sample; answers and feedback are temporary, and no mastery, score or progress is written.
- Listening remains unavailable until reviewed offline audio, transcript/caption and playback assets are approved and installed; no fake playback control is shown.
- Pronunciation remains a capability-readiness screen until speech recognition, timestamps and confidence calibration are approved; no microphone prompt or synthetic score is shown.
- Pack Manager describes only verified local preview availability and production integration blockers; no fictitious download progress or install action appears.
- Every route has clear back/return navigation, meaningful empty/unavailable states, screen-reader semantics and large-text-safe content layout.
- No backend, cloud sync, account, analytics, AI inference, audio upload or new product capability is introduced.


---

## FE-UX-06 — Practice skill routes and Pack Manager visual completion

**Status:** TESTED — source and automated CI acceptance; physical-device visual/accessibility QA remains deferred.

### Verified implementation
1. [TESTED] Refined Grammar in Use with a clear three-question sample progression, accessible answer selection, feedback and finish affordance. Answers remain temporary and do not update mastery, scores or progress.
2. [TESTED] Refined Listening readiness with clear missing-audio/caption requirements and a real Pack Manager route; no fake playback control.
3. [TESTED] Refined Pronunciation readiness with recognition/timestamp/confidence requirements and an accent-respectful explanation; no microphone prompt or synthetic score.
4. [TESTED] Refined Pack Manager inventory to distinguish bundled preview content, production lessons not integrated and blocked speech/AI packs; no fake install/download controls.
5. [TESTED] Added `scripts/test-practice-skill-routes-contract.mjs` and registered it in package scripts and Android foundation CI.
6. [TESTED] Workflow `47528920172` passed TypeScript, ESLint, all configured regressions including the new FE-UX-06 route contract, Android/web exports, Expo Prebuild, native-module autolinking, Gradle APK assembly and artifact upload.

### Verification evidence
- Source commit: `74eaaaaeca2945fed88e6f7e831984cd3d899e6e`.
- Workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47528920172 — SUCCESS.
- Artifact: `speakbuddy-android-debug`, ID `15937061430`, 58,903,664 bytes.
- SHA-256: `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`.
- Expires 12 December 2026.
- [DEFERRED] Android visual, TalkBack, large-font and keyboard acceptance remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.

---

## FE-UX-07 — Welcome, Privacy, Onboarding and Diagnostic learner journey

**Status:** TESTED — source and automated CI acceptance; physical-device QA deferred.
**Task type:** First-launch learner-facing frontend
**Routes:** `/welcome`, `/privacy`, `/onboarding`, `/diagnostic`, Settings → Privacy & Data

### Ordered checklist
1. [TESTED] Audited the authoritative five-question onboarding contract, current privacy behaviour, route guards, persistence flow and shared learner components.
2. [IMPLEMENTED — NOT VERIFIED] Refined Welcome with a clear product proposition, accessible expandable “How SpeakBuddy works” explainer and direct privacy-notice entry.
3. [IMPLEMENTED — NOT VERIFIED] Refined the current-build Privacy notice to distinguish actual local SQLite/profile behaviour from planned on-device speech features. Added a details disclosure and a Settings return route.
4. [IMPLEMENTED — NOT VERIFIED] Refined the five onboarding steps with progress, richer accessible selections, validation hints, searchable language selection and explicit self-reported comfort semantics. Preserved the exact five existing answers and SQLite save/resume behaviour.
5. [IMPLEMENTED — NOT VERIFIED] Refined the Diagnostic introduction and deferral action. It does not request microphone permission, record audio or fabricate a placement result.
6. [IMPLEMENTED — NOT VERIFIED] Added a Settings → Privacy & Data action to revisit the current-build notice and return to Settings rather than restart onboarding.
7. [TESTED] Added `scripts/test-first-launch-experience-contract.mjs`; the corrected matcher verifies exactly five questions. The focused suite passed in workflow `47540374098`.
8. [IMPLEMENTED — NOT VERIFIED] Registered the first-launch contract in package scripts and Android foundation CI.
9. [TESTED] Workflow 47543376464 completed SUCCESS, including Android debug APK assembly and artifact upload; see the verification record below.
10. [IMPLEMENTED — NOT VERIFIED] Synchronized the task plan, backlog, implementation status, changelog, handoff, index and frontend matrix with the exact pending verification boundary.

### Acceptance criteria
- Onboarding retains exactly five answers: goal, deadline, daily minutes, native language and self-reported speaking comfort.
- Existing saved answers resume from the first incomplete question; no new persisted fields or profile semantics are introduced.
- The privacy notice describes the shipped local-first behaviour, does not claim a legal policy is finalized and does not describe future speech features as active.
- Diagnostic remains a clear briefing/deferral flow until the approved assessment runtime, rubric and evidence thresholds are ready.
- No auth, backend, cloud sync, analytics, microphone, audio upload, live AI or placement score is introduced.

---

## FE-UX-08 — Android hardware-Back and lesson pause/exit navigation

**Status:** TESTED — source and automated CI acceptance; physical-device QA deferred.
**Task type:** Android learner-navigation frontend
**Scope:** Five learner tab roots and the active sample lesson player only.

### Ordered checklist
1. [TESTED] Audited the accepted navigation decision, Expo Router tab/root structure, lesson attempt lifecycle and current player exit/abandon controls.
2. [IMPLEMENTED — NOT VERIFIED] Added a pure Android Back decision helper for root tabs: non-Learn tabs return to Learn; Learn shows an exit hint and exits only after a second press within two seconds; unknown/nested routes delegate to Expo Router.
3. [IMPLEMENTED — NOT VERIFIED] Registered and cleaned up the tab-root hardware-Back listener only after local learner access is ready; non-Android and nested routes retain default navigation.
4. [IMPLEMENTED — NOT VERIFIED] Added a lesson-player pause alert with Keep learning, Save and exit, and explicit End attempt actions. Save and exit preserves the active attempt/activity position; End attempt uses the existing terminal abandonment operation.
5. [IMPLEMENTED — NOT VERIFIED] Added `scripts/test-android-back-navigation.mjs` for pure decision cases, time-window boundaries, nested-route delegation, listener registration and lesson pause/exit semantics.
6. [IMPLEMENTED — NOT VERIFIED] Registered the regression suite in package scripts and Android foundation CI.
7. [TESTED] Workflow 47543376464 completed SUCCESS, including TypeScript, ESLint, configured regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
8. [IMPLEMENTED — NOT VERIFIED] Updated route/navigation guidance and Android device acceptance steps for the new Back interactions.

### Acceptance criteria
- Hardware Back from Practice, Words, Progress or Me tab roots returns to Learn.
- Hardware Back on Learn displays “Press back again to exit”; a second press within two seconds exits.
- Nested routes and non-tab screens retain normal Expo Router stack behaviour.
- Hardware Back during an active lesson opens the pause choices. Keep learning stays in the player; Save and exit keeps the active attempt resumable; End attempt makes it terminal through the existing application operation.
- Lesson response text remains temporary and is not saved by the pause flow.
- No cloud, speech, AI or new lesson lifecycle semantics are added.
- Physical-device Back handling, Android Alert order, TalkBack and process-restart acceptance remain in the separate device QA log.


---

## FE-UX-09 — Protected learner routes and safe deep-link continuation

**Status:** TESTED — source and automated CI acceptance; physical-device QA deferred.
**Task type:** Frontend navigation integrity and first-launch continuity
**Scope:** Root Expo Router guard, the existing first-launch flow and safe internal return destinations.

### Ordered checklist
1. [TESTED] Audited the root stack, index route, tab guard, current profile repository, Expo Router path/parameter usage and all literal learner navigation destinations.
2. [IMPLEMENTED — NOT VERIFIED] Added `src/navigation/learnerRouteAccess.ts` with pure route-access decisions for public entry, incomplete onboarding, diagnostic deferral and completed learners.
3. [IMPLEMENTED — NOT VERIFIED] Added an app-root guard that reads the local profile before rendering protected learner routes. Terminal storage corruption remains a non-destructive error; transient read errors provide retry.
4. [IMPLEMENTED — NOT VERIFIED] Added a strict allowlist for same-app return destinations. Reject external URLs, scheme-relative paths, path traversal, encoded separators, query/hash injection, setup routes and development-only routes.
5. [IMPLEMENTED — NOT VERIFIED] Preserved a requested learner route across Welcome, Privacy, Onboarding and Diagnostic; after first-launch setup/deferral, return to that safe destination instead of dropping the learner at a generic home screen.
6. [IMPLEMENTED — NOT VERIFIED] Ensured a first-time direct visit to Onboarding passes through the current-build Privacy notice; revisiting onboarding for an existing incomplete profile can resume the saved draft.
7. [TESTED] Added `scripts/test-learner-route-access.mjs` for route eligibility, first-launch ordering, diagnostic gating, same-app destination allowlisting and unsafe path rejection.
8. [IMPLEMENTED — NOT VERIFIED] Updated the first-launch contract to cover the preserved return route and registered the new route-access suite in package scripts and Android foundation CI.
9. [TESTED] Workflow 47543376464 completed SUCCESS, including TypeScript, ESLint, the full configured regression suite, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
10. [IMPLEMENTED — NOT VERIFIED] Updated route/navigation documentation, task tracker, backlog, frontend matrix, device runbook, changelog, index and handoff.

### Acceptance criteria
- A new learner cannot open a protected learner route without being directed through Welcome and Privacy before the five-answer onboarding.
- An incomplete learner is returned to the first unanswered onboarding step through the existing SQLite draft logic.
- A completed learner with diagnostic status `not_started` is directed to the Diagnostic briefing before opening protected learner routes.
- A deferred learner may open protected routes normally.
- A direct deep link to a protected route is retained only when it matches the explicit same-app allowlist; no open redirect or external destination is accepted.
- A local-profile read failure never silently resets data, fabricates an empty profile or renders a protected screen.
- No new database field, migration, account, backend, cloud sync, telemetry, microphone or AI capability is introduced.


## FE-UX-07 / FE-UX-08 / FE-UX-09 verified closeout — 5 December 2026

- [TESTED] FE-UX-07, FE-UX-08 and FE-UX-09 passed the complete Android foundation workflow on source commit `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`.
- [TESTED] Workflow `47543376464` completed SUCCESS: TypeScript, ESLint, all configured regression suites, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle Android debug APK assembly and artifact upload.
- [TESTED] Artifact `speakbuddy-android-debug`, ID `15943411074`, 58,903,660 bytes; archive SHA-256 `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`; expires 12 December 2026 at 16:53:51 UTC.
- [DEFERRED] Physical Android first-launch, privacy navigation, hardware-Back, lesson pause/exit, direct deep-link cold-start, TalkBack, 200% font scale, keyboard/safe-area and restart acceptance remain in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.
- Verification boundary: this closeout confirms source contracts and native packaging. It does not claim physical-device runtime or accessibility acceptance, production speech/AI, content or assessment readiness.


## FE-UX-10 — Local daily practice reminder settings (verified 6 December 2026)

**Status:** TESTED — source and automated CI acceptance; physical-device acceptance remains deferred.
**Route:** `/reminders`, linked from Settings → Learning

### Implemented scope
- Opt-in daily reminder defaults to 7:00 PM; the learner can adjust time in 15-minute increments. Local settings persist in SQLite schema v3.
- Expo SDK 54-compatible `expo-notifications` integration schedules a repeating local notification. Android notification channel setup happens before permission request; opening Settings does not ask for permission.
- Enabling requests permission as a direct learner action. Permission denial keeps the reminder off and explains retry/app-settings options.
- Time changes schedule the replacement first and cancel the previous identifier only after settings persist. Persistence failure cancels the new schedule and preserves the previous schedule.
- Disabling cancels the recorded schedule and persists the off state. Missing OS schedule or revoked permission is not shown as active.
- App-generated notification taps route to Learn. No push token, backend, account, telemetry or learner activity upload is used.
- Streak tracking and missed-day repair remain out of scope and NOT STARTED under BL-23.

### Ordered checklist
1. [TESTED] Audited the parent experience specification §5.13 for local enable/disable, time selection, permission status and no-remote-push boundaries.
2. [TESTED] Added reminder domain/time rules, strict persisted-row validation and non-destructive SQLite schema v3 migration.
3. [TESTED] Added the notification scheduler adapter for repeating local notifications, Android channel setup and permission-on-enable.
4. [TESTED] Added the application service for enable/disable/time updates, replacement ordering and rollback on persistence failure.
5. [TESTED] Added protected Reminder screen, Settings link, status/error states and explicit non-implementation of streak repair.
6. [TESTED] Added notification tap routing to Learn, route registry coverage and focused repository/service/schema CI regressions.
7. [TESTED] Corrected two TypeScript errors in commit `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`; the successful full workflow verifies the correction.
8. [TESTED] Full Android foundation CI and debug APK artifact upload passed; see the exact workflow and artifact evidence below.
9. [DEFERRED] Real Android permission, delivery timing, cancellation, reboot/Doze, tap and accessibility acceptance remains separate in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md` (AND-18a–AND-18g).

### Acceptance boundary
- No permission prompt occurs before the learner enables the reminder.
- Permission denial does not leave the reminder active or create a scheduled notification.
- Active time changes replace the previous schedule only after successful persistence.
- The reminder does not create streaks, practice completion, assessment evidence or learner progress.
- CI does not establish actual notification delivery or device UX; those require Android acceptance.

### Verification evidence

Workflow [47547477986](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47547477986) completed SUCCESS on source commit `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`. All 65 numbered steps passed: dependency install, Expo configuration, TypeScript, ESLint, 49 focused/regression/contract checks, Android and web exports, Expo Prebuild, local native speech-module autolinking, Gradle debug APK assembly and artifact upload. Uploaded artifact `speakbuddy-android-debug`, ID `15945285473`, 59,667,020 bytes; archive SHA-256 `5154aea226523b703c6225ca68ad458a210fcb04e510eb780a3a028a2402c708`; expires 12 December 2026 at 17:43:13 UTC.
### Active continuation boundary

FE-UX-11, FE-UX-12 and FE-UX-13 are the active source tasks: local streak/recovery, local learner data export/deletion and responsive tablet/foldable navigation. FE-UX-10 remains TESTED at source/automated-CI level; actual Android notification behavior remains deferred. Keep working on `feat/android-frontend-foundation`; do not merge, deploy, delete or switch branches without approval.


## FE-UX-11 — Local practice streak and weekly recovery

**Status:** TESTED in automated CI (6 December 2026); Android physical-device acceptance remains DEFERRED. Full CI and Android device acceptance have not yet passed.

**Decision record:** `Docs/DECISIONS/ADR-003-local-practice-streak-and-rest-day-policy.md`

### Ordered implementation checklist
1. [DECIDED] Use one completed required activity in an approved, versioned lesson as a qualifying day. Exclude sample previews, app opens, reminders and unpersisted interactions.
2. [TESTED — AUTOMATED CI] Capture local calendar date and IANA time zone at activity completion; keep historical dates stable after later time-zone changes.
3. [TESTED — AUTOMATED CI] Add SQLite schema v4 for an idempotent activity ledger and one-recovery-per-ISO-week table, with runtime validation and non-destructive corrupt-row handling.
4. [TESTED — AUTOMATED CI] Record a qualifying activity in the same SQLite transaction as its accepted lesson-attempt event. Only required completed activities from the approved-version namespace qualify.
5. [TESTED — AUTOMATED CI] Derive current/longest continuity, actual practice days and recovery days separately. Read the full local date history so longest streak is not silently truncated.
6. [TESTED — AUTOMATED CI] Add the Progress consistency card, explicit no-qualifying-activity state and an on-demand weekly recovery action. Keep competency areas marked NOT YET MEASURED.
7. [TESTED — AUTOMATED CI] Add domain, timezone, week-boundary, eligibility, no-chaining, repository, service and UI-contract regression tests; register `test:streaks` in Android foundation CI.
8. [TESTED] Pass Expo Doctor, TypeScript, ESLint, the full configured regression suite, Android/web exports, Expo Prebuild, native module autolinking, Gradle APK assembly and artifact upload. Record exact successful run and artifact before marking TESTED.
9. [DEFERRED] Run AND-19a–AND-19f on representative Android hardware/emulator, including SQLite migration/restart, timezone/DST and accessibility. Do not mark device checks TESTED from CI.

### Acceptance criteria
- A `preview-v1` lesson attempt and all sample/demo activity remain excluded.
- Only an accepted `activity_completed` event for a required activity in an approved lesson version can create one practice event.
- Replayed event IDs cannot inflate practice days.
- Local date and timezone are captured at completion; historical records are not rebased.
- The rest-day record can be used once per ISO week, only for yesterday, only after a real practice day, and never on a date with recorded practice.
- A rest day preserves display continuity only; it is not counted in practice-day totals and cannot anchor another recovery.
- The local ledger is the source of truth; no account, backend, cloud sync, remote notification, telemetry or monetization is introduced.
- No competency, mastery, assessment, CEFR or vocabulary-retention signal is created by the streak feature.
- Corrupt records fail safely without silently repairing, resetting or deleting learner data.



## FE-UX-12 — Local learner data export and deletion

**Status:** TESTED in automated CI (6 December 2026); Android physical-device acceptance remains DEFERRED. Full CI and Android device acceptance are pending.

**Privacy decision:** `Docs/DECISIONS/ADR-004-local-learner-data-export-and-deletion.md`

### Ordered implementation checklist
1. [DECIDED] Export only the actual local MVP inventory: learner profile, lesson attempt/activity metadata, reminder enabled/time, practice dates/time zones and protected rest-day records. No cloud account, audio, transcripts, typed answers or credentials exist in this export.
2. [TESTED — AUTOMATED CI] Read all locally persisted lesson attempts, not just the recent-history limit.
3. [TESTED — AUTOMATED CI] Build a versioned JSON export with explicit field allowlisting, internal identifiers removed and a 2 MB share-payload bound.
4. [TESTED — AUTOMATED CI] Show included data categories/counts before opening Android's native share sheet. The app does not upload the export; the learner chooses a share destination.
5. [TESTED — AUTOMATED CI] Require destructive confirmation; cancel the local notification before deleting learner records; delete attempts/events, streaks/rest days, reminder settings and profile in one SQLite transaction. Preserve DB schema, app install and separately managed content.
6. [TESTED — AUTOMATED CI] Add regression coverage for export allowlisting/counts, internal-ID exclusion, size limit, cancellation-before-delete, failure safety, table ownership and UI confirmation.
7. [TESTED] Pass full CI including typecheck, lint, all regressions, Android/web exports and native APK packaging.
8. [DEFERRED] Run Android share-sheet, cancellation, transaction rollback, reminder cancellation/relaunch, TalkBack and large-font tests (AND-20a–AND-20f).

### Acceptance criteria
- The JSON export is user initiated and only leaves the app when the learner selects a share target.
- Included fields match the on-screen inventory; secrets, internal event identifiers, response text, audio references and transcripts are excluded.
- Oversized exports fail safely with no deletion or partial wipe.
- Delete requires explicit destructive confirmation and cancels the notification before clearing local learner rows.
- One SQLite transaction covers all learner-owned tables; DB schema and downloaded packs remain.
- If notification cancellation fails, local records are not wiped.
- Pack deletion is a separate control and is not represented as completed.
- The feature does not add account, backend, cloud, telemetry, audio capture or new permissions.

## FE-UX-13 — Responsive tablet/foldable navigation and reading width

**Status:** TESTED in automated CI (6 December 2026); Android physical-device acceptance remains DEFERRED. CI and real device/window testing pending.

### Ordered implementation checklist
1. [DECIDED] Preserve bottom tabs for compact phone windows and use a left material navigation rail at 768dp and wider.
2. [TESTED — AUTOMATED CI] Use `useWindowDimensions` so the navigation position follows live window-size changes.
3. [TESTED — AUTOMATED CI] Use a 216dp rail with labels beside icons and maintain the five existing route names/order.
4. [TESTED — AUTOMATED CI] Constrain shared learner screen content to a 960dp maximum width; use 20dp phone gutters and 32dp wide-window gutters.
5. [TESTED — AUTOMATED CI] Allow default orientation so Android landscape and foldable postures can be represented.
6. [TESTED — AUTOMATED CI] Add responsive-layout unit/contract coverage and register it in Android foundation CI.
7. [TESTED] Pass typecheck, lint, responsive and full regression suites, Android/web exports and native APK packaging.
8. [DEFERRED] Validate actual tablet/foldable resizing, split-screen, fold/unfold, landscape, TalkBack and 200% font scale using Android hardware/emulator (AND-21a–AND-21c).

### Acceptance criteria
- Widths below 768dp retain the existing bottom navigation.
- Widths at or above 768dp show the existing five tabs on a left rail without changing route names, deep-link behavior or hardware-Back policy.
- Resizing/folding updates the layout without route loss or learner-data mutation.
- Wide screens retain readable line length; phone layout remains full-width with existing safe-area and keyboard behavior.
- No master-detail page interaction is claimed until separately implemented and device-tested.



## FE-UX-14 — Editable device-local learner preferences

**Status:** TESTED in automated CI (6 December 2026); Android physical-device acceptance remains DEFERRED. Full CI and Android device acceptance are pending.

**Decision record:** `Docs/DECISIONS/ADR-005-learner-preference-editing.md`

### Ordered implementation checklist
1. [DECIDED] Allow edits to the existing five saved onboarding dimensions: goal/optional detail, deadline, daily minutes, native language and self-reported speaking comfort.
2. [TESTED — AUTOMATED CI] Add a dedicated five-step editor, prefilled from the persisted local profile and reachable from Profile and Settings → Learning.
3. [TESTED — AUTOMATED CI] Validate all values against the current onboarding enums and language allowlist, accepting localized labels plus legacy English names for existing profiles; validate Other-language text and bounded optional goal detail before opening SQLite.
4. [TESTED — AUTOMATED CI] Update the existing learner row in a single SQLite transaction. Preserve `onboarding_completed`, `onboarding_completed_at`, `diagnostic_status` and `created_at`.
5. [TESTED — AUTOMATED CI] Keep draft changes in screen-local state until Save; Cancel/back discards the draft. After save, return to the route that opened the editor.
6. [DECIDED] Do not automatically rebuild a plan, rerun diagnostic or change CEFR/proficiency. The current plan is a sample; a future approved planner must expose a separate explicit rebuild action.
7. [TESTED — AUTOMATED CI] Add repository transaction/rollback, invalid value, incomplete profile, UI route and no-auto-recalculation regression coverage to Android CI.
8. [TESTED] Pass Expo Doctor, TypeScript, ESLint, all configured regression tests, Android/web exports, Prebuild, native autolinking, APK assembly and artifact upload.
9. [DEFERRED] Complete AND-22a–AND-22f on Android hardware/emulator, including save/cancel, Back navigation, profile preservation, TalkBack and large text.

### Acceptance criteria
- Existing values are shown before edit; no blank form or new profile is created.
- Invalid goal/deadline/minutes/comfort/language-code/language-name/goal-detail values are rejected before storage access; built-in language codes must be allowlisted.
- All profile fields update atomically; simulated DB failure leaves every prior value and diagnostic field unchanged.
- Onboarding completion and its completion timestamp remain unchanged.
- Diagnostic status remains unchanged and no assessment/CEFR score is generated.
- Cancel or back before Save writes nothing.
- Saved edits are reflected on Profile and Settings when the learner returns.
- The existing plan remains unchanged. No production plan recalculation is claimed.
- No account, backend, cloud sync, AI service, permission or telemetry is introduced.



### Browser E2E verification — 6 December 2026

- [TESTED — BROWSER] Workflow [47658076938](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47658076938) completed SUCCESS on source commit `e5d0e82951dc473041618416bae42a913ec25e27`.
- The Playwright journey covers Welcome → Privacy → five-question Onboarding → diagnostic deferral → Learn, then navigates through all five learner tabs, opens Profile, edits all five saved preference dimensions, saves and verifies the updated Profile summary, then performs a second edit and cancels to verify the unsaved value does not replace the saved value.
- The browser test confirms the web SQLite learner profile can be opened and persisted for this single browser session. It also checks accessibility/overflow on the five learner tabs at 390×844, and Profile layout overflow at 768×1024 and 1280×900; Welcome and Privacy axe scans remain enabled at their documented viewports.
- Browser screenshot artifact: `speakbuddy-web-ui-smoke`, ID `15991590588`, 967,530 bytes; expires 13 December 2026 14:00:08 UTC.
- [VERIFICATION LIMIT] This is a browser-session E2E result. It does not prove native Android SQLite migration, force-stop/restart persistence, native notification/share-sheet behavior, TalkBack, hardware Back, 200% font scaling or physical-device behavior.
- [DEFERRED — DEVICE] Complete Android profile save/reopen, cancel/back, keyboard/safe-area, TalkBack and large-font acceptance under AND-22a–AND-22f.


## FE-UX-15 — Responsive vocabulary master/detail workspace

**Status:** TESTED in automated CI (6 December 2026); Android physical-device acceptance remains DEFERRED. Full CI and Android tablet/device acceptance are pending.

**Scope:** FE-UX-13 follow-on for the existing vocabulary sample catalogue. This does not expand the approved Core-3000/content scope.

### Ordered implementation checklist
1. [DECIDED] Keep the existing phone flow: tap a word to open the dedicated /word/[wordId] screen.
2. [TESTED — AUTOMATED CI] At a window width of 1024dp and wider, present a master list and selected-word detail panel side by side inside the existing Words tab.
3. [TESTED — AUTOMATED CI] At wide widths, select a list item in place and announce the selected state to assistive technology; default to the first filtered result.
4. [TESTED — AUTOMATED CI] Keep the full word-detail route reachable from the detail panel for a consistent deep-link and focused reading experience.
5. [TESTED — AUTOMATED CI] Preserve search/filter behaviour; when the current selection is filtered out, safely show the first remaining result. Empty search continues to use the shared empty state.
6. [TESTED — AUTOMATED CI] Recalculate the layout from live window dimensions when the learner resizes or folds/unfolds the device; no word mastery or completion state is written.
7. [TESTED — AUTOMATED CI] Add width-boundary and UI contract coverage to the existing responsive-layout CI step.
8. [TESTED] Pass TypeScript, ESLint, all regression suites, Android/web exports, native Prebuild and APK assembly.
9. [DEFERRED] Verify phone/two-pane transition, selection, scroll, split-screen resizing, TalkBack and 200% font scale on actual Android hardware/emulator (AND-21d–AND-21e).

### Acceptance criteria
- Widths below 1024dp preserve the current list-to-detail route flow.
- Widths at/above 1024dp show a selectable vocabulary master list and a detail panel with meaning, example and learning hint.
- Selected item has both visual and accessible selected-state semantics; selection is not represented by colour alone.
- Search filters the master list and updates detail selection safely.
- The dedicated /word/[wordId] route remains accessible.
- The sample catalogue stays labelled as a sample. No pronunciation audio, review dates, retention or mastery are implied.
- The feature introduces no storage writes, model, backend, permission or telemetry.



## Automated CI verification closeout — 6 December 2026

- Source branch head: `6ef917367e80e6e62f4523f945af4458fa145bf1`.
- Android workflow [47629933249](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933249) completed SUCCESS. It passed Expo Doctor/configuration, TypeScript, ESLint, the complete registered regression suite including FE-UX-11 through FE-UX-15, Android/web exports, Prebuild, local native speech module autolinking, Gradle debug APK assembly and artifact upload.
- Android artifact: `speakbuddy-android-debug`, ID `15979602894`, 59,667,029 bytes, expires 13 December 2026 09:10:39 UTC.
- Browser workflow [47629933155](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47629933155) completed SUCCESS. It passed web export, Welcome/Privacy interactions at 360/390/768/1280px, overflow/runtime/accessibility-control checks and screenshot upload. Artifact `speakbuddy-web-ui-smoke`, ID `15979287647`, 441,017 bytes, expires 13 December 2026 08:51:44 UTC.
- FE-UX-11 through FE-UX-15 and BL-23 through BL-26 are TESTED at automated CI/source level only. AND-19 through AND-22 remain DEFERRED pending physical Android/emulator and TalkBack evidence.
- This verification does not validate live STT/TTS/LLM/VAD, approved curriculum, diagnostic placement, real speech scoring, production adaptive planning, Phase 2 Debate/Group Discussion, or iOS.


## FE-UX-16 — Shared accessibility contracts and expanded first-launch browser audit

**Status:** TESTED — browser and Android foundation CI passed; physical-device accessibility acceptance remains DEFERRED.

### Scope
- Extend the existing shared accessibility contract suite beyond pure resolver helpers to inspect the real reusable component contracts: scalable heading text, named action buttons, disabled/busy states, 48dp minimum button heights, radio choice semantics, progress values, state-panel announcements, keyboard-aware scroll layout and all five tab labels.
- Extend the Playwright axe audit to the expanded Welcome explainer state at 360/768/1280px; retain expanded Privacy scans at 390/1280px.
- Keep this a bounded audit of shared components and public first-launch screens. It is not an app-wide axe scan and does not validate persisted web SQLite.

### Verification
- [TESTED — BROWSER] Workflow 47637106329 completed SUCCESS after the expanded Welcome state was added to the axe/overflow audit.
- [TESTED — SOURCE SUITE] The new component assertions passed in Android workflow 47637173411 at step 53, Shared accessibility contract regression tests.
- [IN PROGRESS] Android workflow 47637173411 is completing the remaining export/native APK gate; do not mark FE-UX-16 fully TESTED until the workflow succeeds.
- [DEFERRED — DEVICE] Android TalkBack, focus order, 200% font scale, keyboard interaction, reduced motion and physical-device accessibility remain separate device gates.

## FE-UX-17 — First-launch route continuity, local schema startup and profile refresh

**Status:** TESTED — browser E2E and Android foundation CI passed; physical-device acceptance remains DEFERRED.

### Scope and corrections
- `tailwind.config.js` sets `darkMode: "class"`, matching NativeWind's runtime expectation and eliminating the web error about manually setting a media dark-mode color scheme.
- Corrected the SQLite v3 `local_reminder_settings` table CHECK constraint syntax. Added `scripts/test-database-migrations.mjs`, which executes the current six table/two index schema statements against Node's SQLite engine and asserts the resulting schema.
- Changed Privacy → Onboarding and Onboarding → Diagnostic transitions to Expo Router structured pathname/params objects.
- Kept the root `Stack` mounted while learner-route access is being checked. An opaque loading/error overlay blocks interaction and hides the underlying stack from accessibility while preserving the current navigation state.
- Profile refreshes its local data when it regains focus after editing preferences, so a successful save is reflected on return without requiring a manual app restart.

### Verification
- [TESTED — BROWSER] Full learner E2E workflow [47658076938](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47658076938) completed SUCCESS, including onboarding persistence, diagnostic deferral, five-tab navigation, profile edit/save/return and edit/cancel behavior.
- [TESTED — CI STEPS] NativeWind class-mode configuration and executable SQLite schema migration tests passed in Android workflow 47658089787, along with the Android and web JavaScript bundle exports. The workflow is completing the final Gradle APK gate; do not mark the full native workflow complete until that run succeeds.
- [DEFERRED — DEVICE] Native SQLite migration on device, process restart, TalkBack, Back navigation, keyboard/focus, notifications, share/delete, 200% text scaling and physical-device acceptance remain separately tracked under AND-18 through AND-22.

---

## FE-UX-18 — Device-local System / Dark / Light appearance preference (6 December 2026)

**Status:** TESTED — browser E2E and Android foundation CI passed; OS-theme lifecycle and TalkBack acceptance remain DEFERRED.  
**Tracking:** BL-49; ADR-007.  
**Scope:** Complete the appearance preference already added to Settings and close its automated acceptance. Do not expand this task into a broader visual redesign.

### Implementation present in source

- [IMPLEMENTED] Add SQLite schema v5 table `local_appearance_settings`, separate from learner profile/progress data, with the allowlisted values `system`, `light` and `dark`.
- [IMPLEMENTED] Add repository and application facade for reading and transactionally saving the preference. Missing preference defaults to System; unsupported values are rejected.
- [IMPLEMENTED] Add the root `AppearancePreferenceProvider` to apply saved changes through NativeWind and retain System appearance as the safe fallback if loading fails.
- [IMPLEMENTED] Add the Settings → Appearance radio group with System, Dark and Light options, explanatory copy, save/loading/error states and selected-state semantics.
- [IMPLEMENTED] Add `test:appearance-settings` for SQLite persistence, enum validation, provider wiring, schema v5 and Settings contracts.
- [IMPLEMENTED] Extend the browser learner journey to select Dark, Light and System, confirm checked-state updates and verify the System choice after a browser reload.
- [IMPLEMENTED] Expose an explicit `aria-checked` value in addition to React Native accessibility state after the first axe scan identified missing required ARIA state on the three radio options.

### Ordered verification checklist

1. [IMPLEMENTED] Verify the schema migration creates the separate appearance table without changing learner-profile data.
2. [IMPLEMENTED] Verify repository defaults, all three allowed writes, readback and rejection of an unsupported value.
3. [IMPLEMENTED] Verify the provider is mounted at the root, applies the saved preference and uses System as the load-error fallback.
4. [IMPLEMENTED] Verify the three Settings choices expose radio semantics and explicit checked state.
5. [TESTED — BROWSER] Browser workflow [47660590725](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47660590725), including axe, choice changes, checked-state updates and reload persistence after the explicit `aria-checked` correction.
6. [IN PROGRESS — ANDROID] Current source/theme test foundation workflow [47662213790](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47662213790) is validating TypeScript, ESLint, all registered regressions including test:appearance-settings and the nested-violet theme contrast check, Android/web exports, Prebuild, native module autolinking, Gradle APK assembly and artifact upload.
7. [NOT STARTED] Record the latest Android workflow conclusion and APK artifact metadata; mark FE-UX-18 TESTED at automated-CI scope only if the current-head run succeeds.
8. [DEFERRED] Validate on Android hardware/emulator: System follows OS theme changes, Light and Dark override System, selection survives a force-stop/restart and TalkBack announces the group and checked option.

### Acceptance criteria

- Only System, Dark or Light can be persisted; invalid values do not overwrite the last valid value.
- First install/no saved row resolves to System.
- A saved choice is applied at app startup and after the learner changes it.
- A failed preference read does not crash the app or silently mutate saved data; the visible error state offers retry and System is the safe appearance fallback.
- A failed save leaves the previously saved choice in place and reports that the change did not complete.
- The choice is stored separately from learner data and is not removed by the learner-data deletion flow.
- The three choices are exposed as one radio group with a single checked option, accessible names and visible focus/selected feedback.
- [TESTED — BROWSER] Workflow 47661313286 passed the learner journey, axe check, Dark/Light/System selection, checked-state updates, actual rendered theme-surface assertions, System reload persistence and overflow checks. Repository automation covers persistence for all three allowed enum values.
- No backend, account, sync, telemetry or cloud preference service is introduced.
- CI/APK success does not count as Android hardware, TalkBack or OS-theme lifecycle acceptance.

### Files in scope

- `app/settings/[section].tsx`
- `app/settings/index.tsx`
- `app/_layout.tsx`
- `src/design-system/AppearancePreferenceProvider.tsx`
- `src/design-system/theme.ts`
- `src/application/appearanceSettings.ts`
- `src/data/appearanceSettingsRepository.ts`
- `src/data/database.ts`
- `scripts/test-appearance-settings.mjs`
- `scripts/test-ui-smoke.mjs`
- `.github/workflows/android-foundation.yml`
---

## FE-UX-19 — Route-level browser accessibility and responsive acceptance (6 December 2026)

**Status:** TESTED — 25 rendered learner routes and selected wide layouts passed browser checks; Android foundation CI/APK passed; physical-device acceptance remains DEFERRED.  
**Tracking:** BL-50.  
**Scope:** Audit existing learner routes that are not yet covered by the main Playwright accessibility journey. Add reusable browser checks and fix verified route-level accessibility or layout defects found by those checks. This is not a visual redesign or feature expansion.

### Source audit and coverage gap

- [TESTED — SOURCE AUDIT] The current browser journey covers Welcome/Privacy, the five learner tabs, first-launch onboarding and diagnostic deferral, Profile edit/save/cancel, and Settings → Appearance.
- [TESTED — SOURCE AUDIT] The route inventory also includes Learning Path and Plan, Lesson detail/player/summary, Free Talk and Role-play session flows, Grammar, Listening and Pronunciation availability states, Word detail and Review, Progress skill detail, Daily reminder, Pack Manager, and the six other Settings sections.
- [OPEN] These secondary routes do not yet all receive an independent Playwright axe and horizontal-overflow audit. Existing source contracts do not replace rendered route checks.
- [IMPLEMENTED — NOT VERIFIED] Route scans exposed four defects: Role-play TEXT PREVIEW violet at 4.29:1 against nested surface #DFDCD8 (fixed shared light violet from #6250D0 to #5F4CC8, now 4.58:1; nested-surface regression added); Grammar answer radios missing aria-checked (shared OptionCard now exposes aria-checked and accessibilityState.checked, with accessibility-contract and layout-contract assertions); Daily Reminder switch missing explicit aria-checked (added aria-checked={active} and a focused accessibility regression); Pack Manager BUNDLED PREVIEW success text at 4.19:1 against #DFDCD8 (light success token changed from #117547 to #0F6B41, now approximately 4.80:1, with nested-surface regression).

### Ordered implementation checklist

1. [IMPLEMENTED] Inspect the approved route inventory, route registry, frontend completion matrix and relevant page components; select valid deterministic preview IDs.
2. [TESTED — BROWSER] Reusable route-audit helper runs inside the DB-independent Playwright UI smoke journey after local onboarding, checks rendered headings, runtime errors, axe WCAG 2.2 A/AA and horizontal overflow, and captures route screenshots/actionable failure context.
3. [TESTED — BROWSER] Audit /path, /plan, /lesson/intro-basics, /lesson/player/intro-basics and /lesson/summary/intro-basics at 390×844.
4. [TESTED — BROWSER] Audit Free Talk, Role-play, conversation session/summary, Grammar, Listening and Pronunciation routes at 390×844.
5. [TESTED — BROWSER] Audit Word detail, Vocabulary review, Speaking skill detail, Daily Reminder and Pack Manager at 390×844.
6. [TESTED — BROWSER] Audit Settings → Learning, Audio, Accessibility, Privacy, Storage and About at 390×844. Appearance remains separately covered by FE-UX-18.
7. [TESTED — BROWSER] Run Path, Lesson Player, Grammar, Words, Progress and Learning Settings at 768×1024 and 1280×900, in addition to the 390×844 phone baseline.
8. [TESTED — BROWSER] Verified the shared light-violet and light-success contrast corrections, OptionCard radio checked semantics and Daily Reminder switch aria-checked on the full route matrix. Browser axe rules remain unchanged.
9. [TESTED — BROWSER] Browser workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) passed the 23-route phone matrix and six selected wide-route checks (12/12 workflow steps); artifact 15992952661.
9a. [TESTED — BROWSER] Browser workflow [47664391334](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391334) passed the Grammar radio interaction: the three options started unchecked, selecting option two produced `false / true / false`, and exactly one radio was exposed as checked. All 12/12 workflow steps passed; artifact `speakbuddy-web-ui-smoke` ID `15994166968` (2,327,002 bytes; expires 13 December 2026 15:04:19 UTC).
9b. [IN PROGRESS — ANDROID] Current-head foundation workflow [47664391305](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47664391305) is running on source/test commit `eaa2927443227e57978df932e56d412cf6d5406b`; it has passed 68 steps and is preparing the Android SDK/native toolchain. Prebuild, speech-module autolinking, Gradle APK assembly and artifact upload remain pending. Earlier workflow 47663164954 was cancelled by the newer branch run before APK upload.
10. [DEFERRED] Physical Android TalkBack, keyboard, 200% font scale, tablet/foldable and hardware Back acceptance remains in the existing AND-01–AND-23 gates.

### Acceptance criteria

- Every listed route renders its intended screen or an intentional truthful unavailable state; no unexplained redirect, blank screen or runtime exception is accepted.
- Each route passes the configured axe WCAG 2.2 A/AA checks at the 390dp phone baseline.
- No route in scope has horizontal page overflow at its tested viewport.
- The selected wide-window screens pass the same checks at 768dp and 1280dp.
- Route failures report the failing path, viewport, visible heading/body text, runtime errors and axe violation details.
- All existing learner journeys and appearance preference tests remain intact.
- Sample/scripted/unavailable features stay clearly labelled; no mock speech, scoring, content rights or production learning capability is fabricated.
- Browser CI does not imply native TalkBack or device acceptance.

### Files expected in scope

- scripts/test-ui-smoke.mjs
- Docs/tasks/feat-android-frontend-foundation.md
- Docs/ROADMAP_BACKLOG.md
- Docs/IMPLEMENTATION_STATUS.md
- Docs/FRONTEND_COMPLETION_MATRIX.md
- Docs/CHANGELOG.md
- Docs/AI_HANDOFF.md



## FE-UX-20 — Phase 2 Debate and Group Discussion text-only UI prototypes (6 December 2026)

**Status:** TESTED — browser journey and Android foundation CI/APK passed; physical-device and production Phase 2 gates remain open.  
**Scope:** Add presentational, text-only interface prototypes for the two documented Phase 2 formats. This is not Phase 2 product approval and not production AI implementation.

### Delivered
- Added Practice cards for Debate and Group Discussion while preserving the five-tab navigation.
- Added /practice/debate and /practice/group-discussion, registered with Expo Router and the learner route-access/return-path allowlist.
- Shared journey: overview → briefing → active session → pause/resume → summary.
- Debate prototype: one learner and one explicitly simulated, scripted opponent; stages cover position, counterargument response and closing statement.
- Group Discussion prototype: one learner and three explicitly simulated, scripted discussion roles; turns are sequential and finish with a learner summary.
- Each mode contains three illustrative turns, useful expressions, a single-active-speaker layout and a two-part future feedback example separating English communication from task performance.
- Topic examples and sample statements are visibly marked illustrative / content review pending. They are not released or teacher-reviewed content.
- Typed answers are held only in component state, capped at 600 characters and cleared on each successful turn submission. No database, network, audio, transcript, analytics, learning-progress or assessment write is introduced.
- No microphone, VAD, STT, LLM, TTS, live caption, score or CEFR result is connected. Summary copy explicitly says no learning result was recorded.

### Verification
- [TESTED — BROWSER] Workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698 completed SUCCESS on UI commit 217ba4a533381ad42a42767a229c63dc433c366f. It audited both new routes for axe WCAG 2.2 A/AA, runtime errors and horizontal overflow, then exercised the overview, briefing, each turn, pause/resume and summary. It confirmed submitted answers are cleared before the next turn. Screenshot artifact speakbuddy-web-ui-smoke, ID 15995532854, 2,756,555 bytes, expires 13 December 2026 15:45:15 UTC.
- [TESTED — SOURCE/ANDROID REGRESSION STEPS] The latest Android workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021 on commit 52a1351d516fd9136776598681da24a7f68c4824 passed Expo Doctor/configuration, TypeScript, ESLint and all registered regression tests, including the new test:phase-two-preview, route registry and learner return-path assertions. Android/web JS export steps have passed; native Android SDK toolchain setup / Gradle APK assembly and artifact upload are still pending at this update.
- [DEFERRED — PRODUCT GATES] P2-G01 through P2-G09 remain open in Docs/PHASE_2_DECISION_REGISTER.md. This interface preview does not meet the separate product, curriculum, safety, licensing, rubric, model and device acceptance criteria for production Phase 2.

### Acceptance boundary
- Both modes can be completed end-to-end as text-only UI previews.
- Group Discussion clearly identifies three simulated roles and never implies real people or a live room.
- One speaker is displayed at a time; no audio overlaps or simulated voice playback exists.
- Pause/resume affects only the in-memory prototype state; exiting the route discards it.
- A successful submit clears the temporary answer before the next turn; no response is persisted, uploaded or scored.
- The future-feedback layout does not create a numeric score, grade, skill metric or CEFR placement.
- Physical Android TalkBack, font-scale, keyboard and process lifecycle acceptance remains a separate device gate.

### Files
- src/domain/phaseTwoPreview.ts
- src/components/PhaseTwoPracticePreview.tsx
- app/practice/debate.tsx
- app/practice/group-discussion.tsx
- app/(tabs)/practice.tsx
- app/_layout.tsx
- src/navigation/learnerRouteAccess.ts
- scripts/test-phase-two-preview.mjs
- scripts/test-learner-route-access.mjs
- scripts/test-route-registry.mjs
- scripts/test-ui-smoke.mjs
- package.json
- .github/workflows/android-foundation.yml

---

## Consolidated frontend CI closeout — 6 December 2026

This section supersedes older in-progress Android/APK notes above for FE-UX-16 through FE-UX-20 and BL-47 through BL-51. It does not supersede physical-device acceptance checklists or production product/runtime gates.

### Latest Android foundation workflow
- [TESTED] Workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021 completed SUCCESS (78 steps) on app/test commit 52a1351d516fd9136776598681da24a7f68c4824.
- Expo Doctor/configuration, TypeScript, ESLint, all registered regression tests (including Phase 2 preview, route registry and learner route access), Android/web JS exports, Expo Prebuild, native speech-module autolinking, Gradle debug APK assembly and artifact upload all passed.
- APK artifact: speakbuddy-android-debug, ID 15996204278, 59,667,029 bytes, SHA-256 70e280ed442535e8f7d34d9d1dba0939d526c7965f18f9a10c5222e0cb202fdd, expires 13 December 2026 16:04:09 UTC.
- The workflow source/test commit is earlier than the latest documentation-only branch head; app/test files were unchanged after the tested source commit.

### Latest browser UI workflow
- [TESTED] Workflow https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668615698 completed SUCCESS on UI commit 217ba4a533381ad42a42767a229c63dc433c366f.
- Both Debate and Group Discussion journeys passed route-level axe WCAG 2.2 A/AA, runtime and horizontal-overflow checks and interactive overview/briefing/turn/pause/resume/summary verification.
- Screenshot artifact: speakbuddy-web-ui-smoke, ID 15995532854, 2,756,555 bytes, expires 13 December 2026 15:45:15 UTC.

### Verified automated frontend task status
- FE-UX-16 / BL-47: TESTED — shared accessibility component contracts, expanded Welcome scan and Android CI.
- FE-UX-17 / BL-48: TESTED — NativeWind class theme, SQLite v3 schema startup test, route continuity and profile refresh.
- FE-UX-18 / BL-49: TESTED — persisted System/Dark/Light appearance preference, browser interaction and Android CI.
- FE-UX-19 / BL-50: TESTED — existing route matrix plus Grammar radio interaction and the two new preview routes. Coverage remains the specified route/viewport set, not an app-wide WCAG certification.
- FE-UX-20 / BL-51: TESTED — text-only Debate and Group Discussion interface prototypes.

### Still DEFERRED / not production-integrated
- AND-01–AND-23 device checks: physical install/cold launch, SQLite migrations/restart, notification delivery, share/delete, TalkBack, 200% font scale, keyboard/safe-area, hardware Back, OS theme lifecycle, tablet/foldable, microphone capture and network privacy inspection.
- BL-20 / BL-31: production Phase 2 Debate/GD approval, curriculum, age/privacy, topic licensing, assessment rubric, model/runtime selection, safety and measured Tier L/Tier M device gates remain unresolved.
- The diagnostic remains a briefing/deferral. Production adaptive planning, Core-3000, reviewed listening audio, validated speech, live AI conversation and evidence-backed proficiency scoring are not complete.

### Next eligible work decision
The current frontend UI backlog items BL-47 through BL-51 are closed at automated browser/CI scope. The remaining roadmap items that may alter the learner-facing UI require external product, curriculum, content-rights, policy, speech-model or physical-device decisions. Do not invent a new product feature to fill the queue. The next source-side task must be selected from a backlog item whose acceptance dependencies have actually been approved or completed.

---

## FE-UX-21 — Complete responsive learner route matrix (6 December 2026)

**Status:** TESTED — all 100 route/viewport combinations passed browser accessibility, runtime and overflow checks; physical Android acceptance remains DEFERRED.  
**Tracking:** BL-52.  
**Scope:** Extend the existing rendered browser audit so every registered learner route receives the same axe WCAG 2.2 A/AA, runtime-error and horizontal-overflow checks at compact-phone, tablet and desktop-width viewports. This is test coverage only unless a reproducible UI defect is found.

### Ordered checklist
1. [TESTED — BASELINE] Keep all 25 learner routes at the 390×844 baseline, including the Debate and Group Discussion prototypes.
2. [IMPLEMENTED] Add compact-phone checks at 360×800 for every learner route.
3. [IMPLEMENTED] Expand tablet checks at 768×1024 from selected routes to all 25 learner routes.
4. [IMPLEMENTED] Expand desktop-width checks at 1280×900 from selected routes to all 25 learner routes.
5. [TESTED — BROWSER] Workflow 47673221408 passed all 25 routes at all four viewport widths with unchanged axe WCAG 2.2 A/AA rules, runtime-error detection and overflow checks; no UI defects required changes.
6. [TESTED — BROWSER] Recorded 25 routes × 4 viewport widths = 100 route/viewport combinations. Workflow 47673221408 completed 12/12 steps. Screenshot artifact speakbuddy-web-ui-smoke ID 15997474099, 2,756,600 bytes, expires 13 December 2026 16:31:36 UTC.
7. [DEFERRED — DEVICE] Keep native Android TalkBack, 200% font-scale, split-screen/foldable, keyboard and hardware acceptance under AND-01–AND-23.

### Acceptance criteria
- All 25 registered learner routes render at 360×800, 390×844, 768×1024 and 1280×900.
- Every route/viewport pair passes axe WCAG 2.2 A/AA with no disabled or weakened rules.
- Every route/viewport pair has no horizontal document/body overflow.
- No route introduces a browser runtime error.
- Existing end-to-end interactions (onboarding/profile/appearance/Grammar radio/Debate/GD) remain covered.
- Screenshots and actionable failure context remain available from the browser workflow.
- Browser viewport coverage is not presented as physical Android, TalkBack, foldable or full WCAG certification.

### Files
- scripts/test-ui-smoke.mjs
- Docs/tasks/feat-android-frontend-foundation.md
- Docs/ROADMAP_BACKLOG.md
- Docs/FRONTEND_COMPLETION_MATRIX.md
- Docs/IMPLEMENTATION_STATUS.md
- Docs/CHANGELOG.md
- Docs/AI_HANDOFF.md


---

## Backend/content architecture decision checkpoint — 7 December 2026

**Active branch:** feat/android-frontend-foundation  
**Canonical backend tracker:** Docs/tasks/50-task-backend-completion-tracker.md  
**Status:** Task 10 remains BLOCKED; overall backend completion remains 11/50 (22%).

### Product-owner decisions

The product owner directed that the recommended production-grade baseline be used for all remaining decisions. DEC-01–DEC-10 are recorded in Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md v0.2 and Docs/DECISIONS/DECISION_LOG.md. DEC-02 is fully resolved as ordered Activity instances under Lesson; reusable task/exercise/speaking-task definitions remain separate reusable entities referenced from activities.

### New architecture records

- ADR-008: UUIDv7 stable identity and immutable record revisions.
- ADR-009: CEFR descriptor references, separate competency mappings and acyclic hard/recommended prerequisite graph.
- ADR-010: auditable editorial lifecycle and fail-closed release gates.
- ADR-011: W3C PROV-style provenance, per-asset rights and distribution evidence.
- ADR-012: assessment references only; no unapproved scoring thresholds or automatic placement.
- ADR-013: BCP 47 localization and reviewed language variants; no single accent target.
- ADR-014: separate SemVer schema/manifest/pack versions, tested compatibility, JSON Schema 2020-12 and authenticated signed manifests with asset SHA-256 integrity.

### Remaining acceptance gates

- [BLOCKED] Curriculum/English editorial lead sign-off on hierarchy, competency mapping, CEFR metadata, prerequisites, required/optional MVP entities and editorial states.
- [BLOCKED] Hindi language review for actual localized content and accepted variants, where used.
- [BLOCKED] Assessment/teacher-calibration approval before rubric, scoring, CEFR placement or mastery logic.
- [BLOCKED] Legal/licensing review per external source, model, voice, dataset, audio file or other asset.
- [BLOCKED] Engineering/security definition of exact pack manifest, origin allowlist, signature/key lifecycle and compatibility matrix.

No canonical schema implementation, production content import, publishing, downloader/installer or assessment/scoring implementation was authorized or added. Tasks 11–16 remain gated behind Task 10 and specialist approvals.

### Corrected Task 25 CI evidence

Android workflow 47765528827 later completed SUCCESS (74/74 steps), including Gradle APK assembly and upload. Artifact speakbuddy-android-debug, ID 16036327732, size 59,667,017 bytes, SHA-256 fb995e441f8eb8cfdc5db5f3f2653858260557a7ea080adfb05b82ce63e2b1f7. Backend workflow 47765528865 passed 41/41 regression suites, Expo Doctor, TypeScript and ESLint. Physical Android acceptance remains deferred.


---

## Task 10 — curriculum and English editorial review preparation — 7 December 2026

**Task status:** BLOCKED — product-owner design decisions recorded; curriculum/English editorial sign-off pending.  
**Review packet:** Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md  
**Canonical counter:** Docs/tasks/50-task-backend-completion-tracker.md  
**Overall backend completion:** 11/50 (22%).

### Ordered checklist

1. [IMPLEMENTED — NOT VERIFIED] Inspect Learning System, Curriculum, Diagnostic and Educational Content Library specifications against the accepted decision baseline.
2. [IMPLEMENTED — NOT VERIFIED] Identify the Module/Unit hierarchy conflict and document the approved direction: Unit → optional Module → Lesson.
3. [IMPLEMENTED — NOT VERIFIED] Prepare CEFR descriptor, seven-competency, prerequisite and learner-population review questions.
4. [IMPLEMENTED — NOT VERIFIED] Prepare MVP entity scope and distinguish word-level pronunciation needs from advanced/phoneme-level structures.
5. [IMPLEMENTED — NOT VERIFIED] Prepare editorial lifecycle, independent review and reviewer-evidence questions.
6. [IMPLEMENTED — NOT VERIFIED] Create the R1–R8 reviewer response table, exclusions and identity/sign-off record.
7. [IMPLEMENTED — NOT VERIFIED] Synchronize approval brief, decision log, implementation status, changelog, documentation index, tracker and AI handoff.
8. [NOT STARTED] Obtain a qualified curriculum/English editorial reviewer and record name, role/qualifications and review date.
9. [NOT STARTED] Collect explicit ACCEPT / REVISE / REJECT / NOT APPLICABLE outcomes for R1–R8 with rationale and evidence.
10. [NOT STARTED] Resolve reviewer revisions in relevant source specifications and ADRs; preserve unrelated OPEN/PROPOSED items.
11. [NOT STARTED] Record traceable reviewer sign-off and re-evaluate Task 10 exit criteria.
12. [BLOCKED] Only after specialist gates close, proceed to final canonical schema design/implementation and reconcile Tasks 11–16 dependencies.

### Acceptance criteria

- Reviewer identity and appropriate expertise are recorded.
- All R1–R8 have outcomes and rationale/evidence.
- Hierarchy and Activity/Task semantics are resolved consistently across source documents.
- CEFR descriptor edition/scales and adaptation method are explicit.
- Seven competency definitions are accepted or revised without claiming they are the official CEFR taxonomy.
- Prerequisites distinguish recommended sequencing from enforced eligibility.
- Required/optional/deferred MVP entities are confirmed.
- Editorial gate definitions, evidence and independent review responsibilities are accepted or revised.
- Assessment calibration, Hindi-language and per-asset legal/licensing remain separate gates.
- No canonical schema or production content pipeline is implemented before required approvals.

### Blockers and next exact action

- [BLOCKED] No qualified curriculum/English editorial reviewer has supplied a response in the repository.
- [BLOCKED] No reviewer identity, evidence, R1–R8 outcome or sign-off is recorded.
- Next action: obtain reviewer response against Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md. Do not mark specialist review TESTED or Task 10 complete before that evidence exists.

### Verification boundary

This checkpoint is documentation-only. No application source, validators, production content corpus or automated tests were changed or run. Packet preparation is IMPLEMENTED — NOT VERIFIED; external review has not been verified.


---

## BL-15 — Android pack-transfer execution policy — 7 December 2026

- [IMPLEMENTED — NOT VERIFIED] ADR-015 records the current Android API-aware scheduler policy.
- [IMPLEMENTED — NOT VERIFIED] Dedicated checklist: Docs/tasks/bl-15-pack-transfer-execution-policy.md.
- [IMPLEMENTED — NOT VERIFIED] Backlog, technical architecture, API/data contract, decision log, implementation status, changelog and documentation index synchronized.
- [NOT STARTED] Native scheduler implementation after BL-12/13/14 and final pack contract.
- [DEFERRED] Android device validation of API-level scheduler selection, progress notification, cancellation, metered network, interruption/restart, battery and accessibility.
- This is a separate roadmap decision, not a 50-task completion. Overall backend progress remains 11/50 (22%).


---

## FE-UX-23 — First-launch and diagnostic frontend journey (7 December 2026)

- [IMPLEMENTED — NOT VERIFIED] Added the development-only diagnostic preview route `app/dev/diagnostic-preview.tsx` and a development-only entry point from `app/diagnostic.tsx`.
- [IMPLEMENTED — NOT VERIFIED] Added five task interfaces plus permission, recording, low-confidence retry, insufficient-evidence and illustrative-result states. All capture/result states are local presentation fixtures only.
- [TESTED] Registered the route in Expo Router and the route registry. The new diagnostic UI preview contract test passed in Android foundation workflow `47854841639`; TypeScript, ESLint and existing first-launch/route regression tests also passed.
- [TESTED — BROWSER] Browser workflow `47854585526` passed the existing responsive UI smoke matrix on the same app-source checkpoint.
- [IN PROGRESS — ANDROID] Android workflow `47854841639` completed JS exports, native project generation and speech-module autolinking; Gradle debug APK assembly remained in progress at this update.
- No real microphone, speech recognition, diagnostic scoring, database or network service was added. The learner-facing diagnostic still truthfully reports that assessment is not active.


---

## FE-UX-25 frontend continuation — 7 December 2026

**Status:** IN PROGRESS  
**Source head:** \`f67f7a4ba6ccff7561219544949f26ba2052fbe5\`

- [TESTED] Audited the current lesson player, six authored demo activity definitions, local attempt persistence and session state machine.
- [IMPLEMENTED — NOT VERIFIED] Added the dedicated \`LessonActivityPanel\` component and six activity-specific interfaces.
- [IMPLEMENTED — NOT VERIFIED] Added optional hints/examples, retry feedback, temporary text entry, choice selection and a sentence-response clear/retry action.
- [IMPLEMENTED — NOT VERIFIED] Added previous/next read-only activity review; review is presentation-only and does not advance or rewrite the saved attempt.
- [IMPLEMENTED — NOT VERIFIED] Retained pause/resume, exit confirmation, position recovery and sample summary; no audio capture, AI generation, cloud call or score is claimed.
- [IMPLEMENTED — NOT VERIFIED] Expanded learning experience contracts, lesson state-machine tests and browser E2E steps for the six activities.
- [TESTED] Backend regression workflow \`47885826616\` passed. Android workflow \`47885826349\` and browser workflow \`47885826307\` were still running at the last check.
- [OPEN] Confirm interrupted/restart recovery, final summary semantics and the handling of skipped/not-assessable activities against the required lesson-completion lifecycle.
- [DEFERRED] Physical device validation: app install/restart, TalkBack, 200% text scaling, keyboard, Back, offline and lifecycle.

Frontend progress stays **2/10**. FE-UX-25 is not complete; no backend work is unpaused.


### FE-UX-25 — browser journey and interrupted-attempt recovery — 7 December 2026

- [TESTED] Browser workflow \`47887106772\` passed the full learner browser journey, responsive checks and axe WCAG 2.2 AA scans; artifact \`16088464244\`.
- [TESTED] The lesson journey covers all six activity interfaces, answer retry/clear, choice retry, optional examples and read-only previous-step navigation.
- [TESTED] Mid-lesson browser reload restores the current activity position but clears temporary typed response text.
- [TESTED] Backend regression workflow \`47887106551\` passed 11/11 steps.
- [TESTED] Android TypeScript, ESLint, registered regressions, JS bundle exports, web bundle export, native project generation and speech-module autolinking passed in workflow \`47887106576\`.
- [IN PROGRESS] Android debug APK assembly/upload is the only remaining CI step at this checkpoint.
- [OPEN] Final skip/not-assessable review and FE-UX-25 closeout remain pending.

Source checkpoint: \`f279d9c491424fc5d8264936c1d815049f894f39\`. Frontend progress stays 2/10.

---

## FE-UX-30 — Pack Manager offline and removal-preview acceptance

**Status:** COMPLETE — automated frontend CI acceptance  
**Checklist created:** 8 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Planning baseline:** `6c3bb3c1248f0efe54dd9728b61a450f7be3982a`

### Ordered checklist

1. [TESTED — BASELINE] Inspect the source-backed pack availability repository, Pack Manager screen, existing transfer walkthrough, product/UX requirements and current automated contracts.
2. [IMPLEMENTED — NOT VERIFIED] Added an explicit offline transfer preview and safe retry path after simulated connectivity recovery; no device connectivity API or network operation is used.
3. [IMPLEMENTED — NOT VERIFIED] Added a separate installed-pack removal confirmation preview using a hypothetical fixture; the flow says that no real pack is installed/removed and that learner progress is preserved.
4. [IMPLEMENTED — NOT VERIFIED] Both preview journeys change UI state only; no network, storage, file, installer, preference or learner-record operations were added.
5. [IMPLEMENTED — NOT VERIFIED] Extended Pack Manager contracts for offline and removal states and retained assertions against file/network operations.
6. [TESTED] Browser E2E exercises offline recovery, removal confirmation, keep/cancel, confirmation, result, dialog accessibility and 390px overflow on source commit `b659707f9ead46aa89a0731d57ef8a668127f8e9` (workflow `48066295085` SUCCESS).
7. [TESTED] Backend regression `48066294822`, browser workflow `48066295085` and Android workflow `48066294820` all completed SUCCESS on `b659707f9ead46aa89a0731d57ef8a668127f8e9`. Android passed all 79 workflow steps and uploaded debug APK artifact `16170763511`.
8. [TESTED] No required CI failures remain for the FE-UX-30 source revision.
9. [TESTED] Synchronized the closeout across the branch checklist, frontend tracker, implementation status, changelog, documentation index, frontend matrix and AI handoff.
10. [TESTED] FE-UX-30 closed for automated frontend CI acceptance. Physical device acceptance remains separately deferred.

### Acceptance criteria

- The transfer walkthrough exposes a distinct offline state and an explicit recovery/retry action.
- The removal preview exposes an accessible confirmation and both cancel/keep and confirm outcomes.
- The removal example is labelled as a fixture; the application does not claim a real pack is installed or removed.
- The confirmation explains that pack removal does not delete learner progress or history.
- Catalogue availability continues to come from the existing source-backed repository; unavailable metadata remains unavailable rather than guessed.
- Demo progress, connectivity and removal outcomes are never represented as measured device state.
- No network, storage, downloader, native scheduler, installation, deletion, database or learner-progress behavior is added.
- TypeScript, ESLint, targeted regression tests, browser responsive/accessibility checks, local-data boundary and Android CI pass before closure.

### Files in scope

- `app/packs/index.tsx`
- `scripts/test-learning-experience-contract.mjs`
- `scripts/test-practice-skill-routes-contract.mjs`
- `scripts/test-ui-smoke.mjs`
- This branch checklist and the synchronized project tracking documents

### Verification boundary

This task is UI/UX and deterministic presentation-fixture work only. CI and browser tests do not prove physical Android storage, network, installer, TalkBack, font-scale or device-lifecycle behavior.

### FE-UX-30 current verification checkpoint — 8 December 2026

- Source commit: `b659707f9ead46aa89a0731d57ef8a668127f8e9`.
- [TESTED] Browser E2E/responsive/axe workflow `48066295085` — SUCCESS; artifact `speakbuddy-web-ui-smoke`, ID `16169909575`.
- [TESTED] Backend regression `48066294822` — SUCCESS.
- [TESTED] Android foundation workflow `48066294820` passed TypeScript, ESLint, all configured regression tests, web/Android bundles, native generation and speech-module autolinking.
- [TESTED] Android foundation workflow `48066294820` completed SUCCESS, 79/79 steps; APK artifact `speakbuddy-android-debug` ID `16170763511`, 59,667,021 bytes.
- [OPEN] Close FE-UX-30 only after the Android workflow is SUCCESS and the debug APK artifact is present. Keep physical device acceptance deferred.


---

## FE-UX-31 — Profile, Settings, Privacy and Reminders — verified closeout — 9 December 2026

**Status:** COMPLETE for automated CI acceptance  
**Verified source:** `8a9576d41feef4961c45e0f7bcad53a1f001af6f`  
**Frontend counter:** 9/10 completed

### Completed acceptance

- Profile radio controls expose checked state; the five-step editor save, discard, normal Back navigation and persisted reload journey passed browser E2E.
- Existing transaction/validation tests, Settings UI contracts and reduced-motion unavailable fallback passed.
- All seven Settings categories, reminder unsupported browser state, Privacy Notice detail/return navigation and About/Licenses information were included in rendered route acceptance.
- Local reminder service regression covered permission denial/blocking, rescheduling, missing schedules, unsupported platform and failure/reconciliation paths.
- Local data export/deletion service regression and new native privacy-control UI contracts passed. Browser builds continue to hide/gate native-only share/delete operations.
- No production speech/cloud/backend capability or new persistence schema was added.

### Verification workflows

- Android foundation [48124541296](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541296): SUCCESS, 80/80 steps; APK artifact `16197848785`, 59,667,011 bytes.
- Browser UI/responsive [48124541294](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541294): SUCCESS, 12/12 steps; screenshot artifact `16197357612`.
- Backend regression [48124541327](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48124541327): SUCCESS, 11/11 steps.
- Android APK SHA-256: `f84e2ebb1f0677e8dea0e8173446db571c650e6882e00246386fecc910a480d5`.

### Device-only gates remain open

Physical install/cold launch, TalkBack, 200% font scaling, native keyboard/system Back, notification permission and delivery, SQLite process-death recovery and privacy inspection are not proven by CI. Track them in the Android device acceptance runbook.

---

## FE-UX-32 — Frontend-wide design consistency and release acceptance — IN PROGRESS

**Starting source:** `8a9576d41feef4961c45e0f7bcad53a1f001af6f`  
**Frontend counter:** 9/10 completed

1. Audit shared design tokens, typography, spacing, color, radii, surfaces and component variants across all learner routes.
2. Confirm every learner route's 390×844, 360×800, 768×1024 and 1280×900 layout, including long labels, empty/error/loading states and theme variants.
3. Add keyboard/focus checks for tab order, visible focus, radio/checkbox controls, dialogs, form validation and accessibility announcements where supported by React Native Web.
4. Exercise every primary action, Back/return path, retry, cancel/confirm and disabled/unavailable state without weakening existing accessibility assertions.
5. Review text scaling and long-content behavior; document browser/native differences and leave actual 200% Android font scaling to device acceptance.
6. Run full TypeScript, ESLint, browser route/viewport + axe WCAG 2.2 A/AA, backend regression and Android APK workflows on one revision.
7. Publish screenshots, a design-consistency report, known limitations and required frontend-to-backend integration contracts.

Physical-device checks remain governed by the Android device acceptance runbook. Backend feature implementation remains paused at 11/50 until frontend release acceptance and product-owner review.

## FE-UX-32 — verified closeout — 9 December 2026

**Status:** COMPLETE for automated frontend CI acceptance  
**Verified source:** `74501a4ce7981d2ed0981586764b9dd541a2d2db`  
**Frontend counter:** **10/10 completed**

### Completed acceptance

- Completed the final design/accessibility and route-acceptance pass without changing established navigation or the local-first architecture.
- Added the Language Worlds preview to Learn and connected its first Everyday English mission to a lesson with vocabulary, grammar, phrases and speaking content together.
- Later missions remain planned/not authored; sample content and unavailable runtime behavior remain explicit.
- Added browser E2E assertions and screenshots for the world and first mission, including world → mission → Back.
- Preserved route-matrix, layout, accessibility, contrast, content-validator and learner-domain regression coverage.
- Added `Docs/FRONTEND_BACKEND_INTEGRATION_HANDOFF.md` and `Docs/FRONTEND_ACCEPTANCE_REPORT.md`.

### Final CI evidence

- Android [48240235577](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235577): **SUCCESS, 80/80**; APK artifact `16254741331`.
- Browser [48240235576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235576): **SUCCESS, 12/12**; screenshot artifact `16252869979`.
- Backend regression [48240235603](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235603): **SUCCESS, 11/11**.

### Physical-device gates remain separate

Install/cold launch, TalkBack, 200% font scale, native keyboard/system Back, real notification behavior, SQLite process-death/restart, microphone lifecycle and device privacy inspection remain open under `ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`. CI APK packaging is not a substitute for physical-device verification.


---

## FE-UX-33 — Product experience completion across all learner tabs — 9 December 2026

**Status:** IN PROGRESS  
**Checklist:** `Docs/tasks/FE-UX-33-product-experience-completion.md`  
**Source baseline:** `efadb7a609e7172ae04c8e6f3b93908365b3af45`

- FE-UX-33A is selected first: provide a safe development-only way to inspect Welcome, Privacy, five-question Onboarding and Diagnostic while a completed local learner profile already exists.
- The preview must not mutate saved learner data or relax production route guards.
- The umbrella workstream then verifies and improves Learn, Practice, Words, Progress and Me, including every nested route and interaction.
- Production diagnostic, CEFR placement, approved curriculum/content, Core-3000 spaced review, production speech/AI and pack installation remain gated by their existing product/editorial/security decisions.
- The existing automated frontend programme remains 10/10; FE-UX-33 is additional work and must not rewrite prior completion evidence.
