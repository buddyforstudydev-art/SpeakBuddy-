# SpeakBuddy — Full MVP Frontend Completion Tracker

**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Active branch:** `feat/android-frontend-foundation`  
**Product scope:** Complete original SpeakBuddy MVP; no feature reduction  
**Execution order:** Finish all learner-facing UI/UX and frontend implementation before starting the remaining backend work  
**Baseline date:** 7 December 2026  
**Parent source:** `Docs/Product & Engineering Documentation Pack.md` (Draft v0.1, 24 November 2026)

## 1. Execution decision

The product owner has directed that the complete MVP frontend be finished first. The existing backend/content task programme is preserved but paused as the active implementation queue. Do not begin new backend, database, repository, model-runtime, content-pipeline, pack-delivery or native service implementation while this frontend programme is active.

This is a sequencing change only. It does not remove, defer or downgrade any feature that belongs to the original MVP.

## 2. Frontend-first implementation rules

1. Work only on `feat/android-frontend-foundation`. Do not switch, merge, deploy or discard work without explicit approval.
2. Preserve the existing Expo/React Native design system, route names, navigation guards and completed learner data boundaries unless a verified UI defect requires a change.
3. Complete one frontend task at a time. Inspect the actual screen, shared components, route contract and tests before editing.
4. Use typed, deterministic presentation fixtures/adapters where the real backend or AI capability is not yet available. Keep these fixtures separate from production services so they can be replaced without rebuilding screens.
5. Never represent mock responses, sample lessons, illustrative diagnostic results, simulated microphone states, sample vocabulary totals or demo progress as real learner evidence.
6. Frontend interaction previews may demonstrate every state, but must be clearly marked in development and must not silently write scores, CEFR placement, mastery, retained vocabulary, streaks or real progress.
7. Do not add remote accounts, learner REST APIs, cloud AI, audio upload, cloud sync, admin CMS, payments, real-person rooms, Phase 2 Debate/GD production features or iOS parity.
8. Keep all loading, empty, error, retry, permission-denied, offline, interrupted, success, confirmation and destructive-action states designed and reachable.
9. Every learner-facing control must have a real frontend action. No decorative button, dead link, nonfunctional filter or unreachable state may be accepted.
10. Run the focused UI tests after each task. Run typecheck, lint, route/accessibility checks and the relevant CI workflows at task boundaries. Do not claim a task is complete from source inspection alone.
11. Keep Android-native verification separate. Browser coverage and Android CI do not replace real-device microphone, notification, TalkBack, font-scale, keyboard, Back, offline and lifecycle acceptance.

## 3. Frontend completion progress

**Implementation tasks completed: 8/10**  
**Current task:** FE-UX-31 — Profile, Settings, Privacy and Reminder UX completion (IN PROGRESS)  
**Verified closeout:** FE-UX-23 and FE-UX-24 passed Android debug APK, browser smoke/responsive, TypeScript, ESLint and frontend regression gates in workflows `47863002782` and `47863002784`.

The existing route and responsive test work remains valid baseline evidence, not proof that the full MVP UI is complete. The current route inventory contains 25 learner routes and the previous browser matrix covered 100 route/viewport combinations. Several routes still contain sample previews, unavailable states or non-production interactions.

| Task | Frontend workstream | Status | Completion target |
|---|---|---|---|
| FE-UX-23 | First-launch and diagnostic experience | COMPLETE | Welcome, privacy, onboarding continuity, microphone explanation/permission, five-task assessment UI, interruption/retry and evidence-aware result states |
| FE-UX-24 | Learn, learning path, personalized plan and weekly review UI | COMPLETE | Today dashboard, plan cards with rationale, week navigation, weekly review, reschedule/edit states and adaptation explanation |
| FE-UX-25 | Complete lesson player UI | COMPLETE | All six activity interfaces, instructions, answer states, progress, pause/resume, exit confirmation, feedback and lesson summary |
| FE-UX-26 | AI Talk and role-play UI | COMPLETE | Free Talk, scenario setup, conversation workspace, captions/transcript presentation, listening/thinking/speaking states, interruption, retry and scripted fallback |
| FE-UX-27 | Grammar, listening and pronunciation UI | COMPLETE | Interactive grammar exercises, audio/listening player, caption/replay/speed controls, word-level pronunciation result presentation and unavailable/error states |
| FE-UX-28 | Core vocabulary and spaced-review UI | COMPLETE | Catalogue browsing, search/filter, word detail, coverage presentation, review queue, retrieval choices, feedback and review completion states |
| FE-UX-29 | Progress, streaks and weekly learning insights UI | COMPLETE | Evidence-aware overview, skill cards, history, practice consistency, recovery interaction, vocabulary coverage and weekly review layouts |
| FE-UX-30 | Content/model Pack Manager UI | COMPLETE | Pack catalogue/detail, storage estimate, download progress, pause/resume/cancel, verification/install, retry, metered-network confirmation and delete flow |
| FE-UX-31 | Profile, settings, privacy and reminder UX completion | IN PROGRESS | Audit all existing screens; finish every setting interaction, permission/confirmation/error state, export/delete presentation and accessibility details |
| FE-UX-32 | Frontend-wide design consistency and acceptance | NOT STARTED | Complete route/state E2E matrix, responsive verification, WCAG 2.2 A/AA browser checks, navigation/Back, keyboard, forms and visual regression baseline |

## 4. Detailed task acceptance

### FE-UX-23 — First launch and diagnostic

- Keep the existing Welcome → Privacy → five-question Onboarding sequence and protected-route behavior.
- Complete the diagnostic introduction, purpose, duration, privacy explanation and microphone-permission education.
- Present the five task stages from the approved/proposed diagnostic UX without claiming that the assessment engine exists.
- Design pre-permission, permission granted, denied, permanently denied, microphone unavailable, capture, repeat, low-confidence, interrupted, retry and completion states.
- Build the placement-result layout with competency/evidence/confidence presentation, below/above-range and insufficient-evidence states. Use labelled fixtures only; no real placement or CEFR assignment in frontend-only mode.
- Preserve an explicit route to continue without assessment.

### FE-UX-24 — Learn, path and planning

- Complete Today with next action, daily goal, learning path, continue-learning, progress summary and practice shortcuts.
- Complete path navigation by week/unit/lesson with locked, available and completed presentation states.
- Complete plan overview, lesson recommendation rationale, schedule/calendar presentation and a weekly review screen.
- Design edit, reschedule, missed-session, changed-goal, no-plan and offline states.
- Use fixtures for sample plans; do not claim live personalization or adaptive replanning.

### FE-UX-25 — Lesson player

- Implement dedicated visual/interaction patterns for Repeat, Read Aloud, Sentence Completion, Quick-fire Q&A, Listen-and-pick and Guided Dialogue.
- Include activity instructions, prompt/content area, input/choice controls, hints, progress, previous/next, pause/resume and exit confirmation.
- Include answer feedback, retry, skipped/not-assessable, interruption/recovery and final lesson-summary states.
- Keep sample answers and illustrative result feedback visibly in preview mode until the learning services are integrated.

### FE-UX-26 — AI Talk and role-play

- Complete Free Talk and Role-play entry, scenario selection, goal/level guidance and session setup.
- Design the conversation workspace for half-duplex microphone/tutor turn taking, captions, transcript, turn controls, stop/end and session summary.
- Cover microphone permission, no input, listening, endpointing, transcription, tutor thinking, playback, user interruption, low confidence, model unavailable, low memory, thermal limit and scripted fallback states.
- UI fixtures must not claim live AI or actual speech recognition. Audio and model adapters are a later integration phase.

### FE-UX-27 — Grammar, listening and pronunciation

- Grammar: exercise prompt, selectable answers, submit, correction explanation, retry, completed and unavailable states.
- Listening: audio player surface, replay, playback speed, captions/transcript controls, completion, audio missing and interrupted playback states.
- Pronunciation: expected phrase, word-level comparison layout, accepted-variant explanation, confidence/uncertain states and retry guidance. No invented pronunciation score.
- Include accessible labels, focus/selection states and scalable content layouts.

### FE-UX-28 — Vocabulary and review

- Build a catalogue-oriented experience designed for the full Core-3000 library, while clearly identifying any fixture data.
- Include search, filters, level/topic groupings, word detail, meaning, examples, forms, phrase links and available help-language presentation.
- Complete review queue, recall prompt, reveal, learner response/confidence selection, feedback and review-session summary.
- Design new, learning, due, provisional, retained and needs-relearning visuals without inventing interval policy, mastery or production coverage totals.

### FE-UX-29 — Progress and weekly insights

- Complete progress overview, seven separate competency cards, skill detail, timeline/history, practice minutes, streak, recovery and vocabulary coverage layouts.
- Include first-use/no-evidence, partial-evidence, loading, unavailable, data-error and populated states.
- Distinguish completed activity, assessment evidence, competency estimates and mastery.
- Use fixtures only for layout/test interactions. Do not portray example values as actual learner performance.

### FE-UX-30 — Pack Manager

- Complete available/installed/required/optional pack catalogues and pack detail.
- Design storage, compatibility, version, size, license/attribution and dependency information surfaces.
- Include queued, preparing, downloading, progress, paused, resumed, verifying, installed, failed, retry, insufficient storage, offline, metered-network confirmation, cancellation and delete-confirmation states.
- Simulate transfer states only through a frontend fixture adapter; do not implement downloader, installer or native scheduler in this programme.

### FE-UX-31 — Profile, settings, privacy and reminders

- Audit existing profile editing, appearance, learning preferences, accessibility, audio/speech, downloads/storage, reminders, privacy/data and About/Licenses screens.
- Finish each control's selection, validation, save/cancel, permission and error presentation.
- Complete learner-data export preview and destructive deletion confirmation/result presentation without changing the underlying data implementation.
- Ensure settings disclose capabilities that are not yet integrated; no fake toggle for an unavailable capability.

### FE-UX-32 — Frontend release acceptance

- Verify every learner route and every new screen state at compact phone, standard phone, tablet and desktop-width browser viewports.
- Exercise every primary action, navigation transition, form validation, back/close/exit action, retry and confirmation flow.
- Run WCAG 2.2 A/AA browser automation without weakening rules; check focus order, names, roles, states, headings and announcements.
- Check responsive overflow, long content, 200% text scaling where supported, keyboard visibility, safe areas and theme variants.
- Verify frontend fixtures are isolated from production learner records and are visibly marked as preview data.
- Produce a frontend completion report with screenshots/test evidence and a list of backend integration contracts required next.

## 5. Frontend-to-backend handoff gate

Backend implementation may resume only after FE-UX-23 through FE-UX-32 are completed and the following conditions are met:

- Every MVP feature has its complete learner-facing screen and interaction flow.
- No primary action is decorative or leads to an unexplained dead end.
- Required screen states have been exercised through deterministic frontend fixtures.
- Route, responsive, accessibility, typecheck and lint acceptance evidence is recorded.
- UI contracts and required data shapes are documented for each feature.
- Demo data, simulated speech/AI and illustrative assessment output cannot be mistaken for real learner results.
- The product owner reviews the complete frontend journeys and explicitly authorizes the backend phase.

The existing 50-task backend tracker remains authoritative for backend task counts and approval gates. It is paused as the active implementation queue; completed backend work is not reset or re-counted.

## 6. Current baseline

- Active branch: `feat/android-frontend-foundation`.
- Branch head at tracker creation: `816f4f5981f3b76b7c1f44f0b973c313c8149d90`.
- Backend completion tracker remains 11/50 (22%); it is not the frontend completion percentage.
- Latest Local data boundary acceptance: workflow `47851952743` SUCCESS.
- Latest Backend regression acceptance: workflow `47851952609` SUCCESS.
- Android foundation workflow `47851952641` was still running at the last status check; do not claim its result until verified.
- Prior browser route matrix: 25 routes × 4 viewports = 100 route/viewport combinations; this is a baseline, not full interaction completion.
- This tracker is an execution plan. No new learner feature is claimed complete by creating it.


## FE-UX-23 implementation checkpoint — 7 December 2026

- Added a development-only diagnostic UI route at `app/dev/diagnostic-preview.tsx`, reachable from the existing diagnostic page in development builds.
- The preview covers the introduction, permission granted/denied, all five task types, simulated recording, unclear recognition/retry, insufficient evidence, and an explicitly illustrative A2 result layout.
- The normal learner diagnostic remains inactive and still offers the existing continue-without-speaking-check path. No real microphone access, audio capture, transcript, assessment, CEFR result, persistence or network service was introduced.
- Added `test:diagnostic-ui-preview` and registered its contract suite in Android foundation CI. The diagnostic UI contract test, route registry, TypeScript, ESLint and previous registered tests passed on source commit `340f1d5b43363838805f3d56d35bc795dea11fe8` (workflow `47854841639`; Android Gradle APK assembly still in progress at this checkpoint).
- Browser UI smoke and responsive workflow `47854585526` passed on app-source commit `b0f2b662df6b38fea1ee99b9292a2d8394e7c74a`; the preview source is unchanged after that commit.
- FE-UX-23 remains **IN PROGRESS** until Android packaging finishes. Frontend completion remains **0/10**; no backend work was started.



## FE-UX-24 — Learn, path, plan and weekly review implementation checkpoint — 7 December 2026

- [IMPLEMENTED — NOT VERIFIED] Today dashboard now exposes the weekly check-in entry while preserving the saved daily-goal preference, resumable sample lesson and explicit sample recommendation labels.
- [IMPLEMENTED — NOT VERIFIED] Learning Path now has interactive week selection across the four sample weeks, lesson rationale labels, accurate content-availability states and navigation to plan/weekly review.
- [IMPLEMENTED — NOT VERIFIED] Plan overview now supports four-week selection, reads the saved daily practice goal, links to its Learning settings editor, and includes an interactive seven-day schedule preview with missed-session/reschedule states. All schedule edits remain temporary UI state and are not persisted.
- [IMPLEMENTED — NOT VERIFIED] Added `/weekly-review`, which reads verified local activity and streak summaries, distinguishes no approved evidence from measured activity, and provides temporary reflection-focus selection without claiming adaptive replanning.
- [IMPLEMENTED — NOT VERIFIED] Added route registration, `test:learning-plan-ui`, and Android CI execution.
- [IN PROGRESS — CI] Android workflow `47856736091` is queued at the time of this checkpoint. Browser smoke and responsive workflow `47856691419` is running against the previous source checkpoint; final results must be checked before closing FE-UX-24.
- FE-UX-23 Android packaging remains pending from workflow `47854841639`; the new Android run includes both FE-UX-23 and FE-UX-24 source changes. Do not mark either task complete until its verification gates are satisfied.
- No backend, adaptive-plan engine, schedule persistence, remote service or new database work was added.


- Follow-up hardening: week selectors are grouped as accessible tablists, reflection choices as a radiogroup, and `/weekly-review` is included in the safe learner return-path allowlist.
- Browser E2E smoke now includes `/weekly-review` in the full learner route matrix and exercises week selection, schedule toggles, missed-session rescheduling and weekly reflection selection.
- Latest Android verification workflow `47857705633` is pending; latest browser smoke workflow `47857698012` is running. FE-UX-24 remains IN PROGRESS until both are checked. The earlier Android run `47856736091` exposed two TypeScript issues; both were corrected in subsequent commits.


## FE-UX-24 — CI failure fixes and latest rerun — 7 December 2026

- Previous Android workflow `47857705633` failed in the older `test:learning-experience-contract` assertions because they expected obsolete Path/Plan copy and implementation expressions. Updated those assertions to the current four-week tabbed Path and Plan UI; no product behavior was weakened.
- Previous browser workflow `47857698012` exposed missing required `aria-checked` on schedule-day checkbox semantics in React Native Web. Replaced those controls with clearly labelled toggle buttons that expose selected/not-selected state and accessible hints; browser E2E assertions now exercise the real toggle and reschedule behavior.
- Latest Android foundation workflow: `47858631787` (run #486, source `3c43d7c74dd3f2bdcd08be5c6709d47ade755681`) — IN PROGRESS at checkpoint.
- Latest browser UI smoke workflow: `47858631719` (run #124, same source) — IN PROGRESS at checkpoint.
- Do not close FE-UX-23 or FE-UX-24 until the latest Android and browser workflows pass. FE-UX-24 remains IN PROGRESS; frontend progress remains 0/10 completed. Backend implementation remains paused at 11/50.


## FE-UX-23 and FE-UX-24 verification closeout — 7 December 2026

**Status: COMPLETE — automated and Android debug-build gates passed.**

- FE-UX-23 — First-launch and diagnostic experience: **COMPLETE**.
- FE-UX-24 — Learn, learning path, plan and weekly review UI: **COMPLETE**.
- Frontend workstreams completed: **2/10**. Next active workstream: **FE-UX-25 — Complete lesson player UI**.
- Android foundation workflow [47863002782](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002782) completed **SUCCESS** on source commit `471fecb8084e9078bb55c1107f2f967070b2a55d`. TypeScript, ESLint, registered regression suites, Android/web bundle exports, Expo native project generation, local speech-module autolinking, Gradle debug APK assembly and artifact upload all passed.
- Uploaded debug artifact: `speakbuddy-android-debug`, artifact ID `16080743379`, 59,667,030 bytes; SHA-256 `5e2b536f333d574b612f1f6a7431cb5a3b3819178d120d5bb005a920d1ca00b9`. Artifact expires 14 December 2026 16:30:28 UTC.
- Browser UI smoke/responsive workflow [47863002784](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002784) completed **SUCCESS**.
- Backend regression acceptance workflow [47863002987](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47863002987) completed **SUCCESS**; backend implementation itself remains paused.
- This verifies CI and a debug APK build, not physical-device acceptance. Install/restart, TalkBack, 200% font scale, real microphone privacy, notifications, offline lifecycle and other Android device gates remain separately open.
- No backend, database, model runtime, real diagnostic/assessment, adaptive planning, schedule persistence or remote service was added. Sample and simulated UI states remain explicitly non-production.
- Backend completion remains **11/50 (22%)**, unchanged and paused. Do not resume backend work until all ten frontend workstreams and the product-owner handoff gate are complete.

## FE-UX-25 verification iteration — 7 December 2026

- Current FE-UX-25 implementation includes pause/resume and confirmed exit. It remains **IN PROGRESS**; frontend completion stays **2/10**.
- The browser smoke failure on run [47868206339](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47868206339) was traced to custom accessibility labels that overrode the visible button names. The screenshot showed the controls rendered; the smoke test could not resolve their accessible names. The overrides were removed so accessible names match visible labels.
- The Android debug build on run [47868206382](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47868206382) reached Gradle packaging but Maven Central returned HTTP 429 while resolving `com.google.code.gson:gson:2.9.1`. The Android workflow now retries the Gradle debug build up to three times with increasing waits for transient repository/network failures.
- No lesson-player feature or backend scope was removed. Re-run browser, Android and backend regression gates against the updated branch head before accepting FE-UX-25.
- The previous Android attempt did not upload an APK. The browser attempt uploaded diagnostic screenshots artifact `speakbuddy-web-ui-smoke` (artifact ID `16083165643`).


## FE-UX-25 CI verification closeout checkpoint — 7 December 2026

- Android foundation workflow [47873265864](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47873265864) completed **SUCCESS** on source commit `fdbaa052d26c5097a4504c22a741cf094a4a4da0`. TypeScript, ESLint, all registered frontend regression suites, Android/web bundle exports, Expo native project generation, speech-module autolinking, Gradle debug APK assembly and artifact upload passed.
- Android artifact: `speakbuddy-android-debug`, artifact ID `16085033836`, 59,667,017 bytes; SHA-256 `6d2db584e5ca258d41dade9f5e634698901228b32e9e4aa201f06a4ad96f96c3`. Expires 14 December 2026 17:16:21 UTC.
- Browser UI smoke/responsive workflow [47873256236](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47873256236) completed **SUCCESS**. Expo web export, pinned Playwright installation, Chromium installation, learner journey/browser smoke checks and responsive screenshot upload passed. Artifact ID `16084607192`.
- The accessibility-label correction and Gradle transient-dependency retry are verified by these successful workflows.
- **FE-UX-25 remains IN PROGRESS.** CI is now green, but the full acceptance scope still requires a focused completion pass over activity-specific interactions, answer/retry/skip/not-assessable behavior, interruption/recovery, summary semantics and corresponding tests. Do not increment frontend completion until these requirements are implemented and verified.
- This CI result is not physical-device acceptance. Android install/restart, TalkBack, 200% font scale, keyboard, Back, offline and lifecycle checks remain separate release gates.
- Frontend workstreams remain **2/10**. Backend remains **11/50 (22%)**, paused.


## FE-UX-25 activity feedback and retry refinement — 7 December 2026

- Added an on-demand hint control to Sentence Completion so the learner can attempt the sample before revealing the authored clue.
- Incorrect sentence answers now provide neutral retry guidance rather than exposing the accepted answer immediately. The learner can clear the response and retry.
- Listen-and-pick now keeps an incorrect selection in the current activity, explains that the transcript-only interaction is not a listening assessment, and requires a new selection before advancing.
- Added state-machine regression assertions for retry gating and choice recovery.
- Source commits: `ccff7f082c72cdf90c88c7acca70682c3c5197c3`, `0c48cd9f6dc71374e1ad14f1e708ae840305dfed`, `c02b8d2d19d2db5f80b8235f65d12fc2dcabd64e`, and style correction `74b85f51e9ccabfcc88f896a64fc4a3dfc2d55e8`.
- An intermediate backend regression run on commit `c02b8d2d19d2db5f80b8235f65d12fc2dcabd64e` failed at TypeScript because the layout-style correction had not yet landed. The missing styles were added in the subsequent commit; that intermediate failure is not a product regression and must not be reported as a passing run.
- Latest Android foundation workflow [47880575358](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47880575358) and browser UI workflow [47880575428](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47880575428) are running against the corrected source commit. Verify both before marking this refinement validated.
- FE-UX-25 remains **IN PROGRESS**; frontend completion remains **2/10**. Backend implementation remains paused at **11/50 (22%)**.


## FE-UX-25 — dedicated activity interfaces and safe review — 7 December 2026

**Task status:** IN PROGRESS  
**Source checkpoint:** \`f67f7a4ba6ccff7561219544949f26ba2052fbe5\`  
**Frontend programme:** 2/10 workstreams complete; FE-UX-25 is not yet closed.  
**Backend programme:** 11/50 (22%), paused.

### Implemented in source

- [IMPLEMENTED] Added \`src/components/LessonActivityPanel.tsx\` with distinct presentation and interaction surfaces for Repeat, Read Aloud, Sentence Completion, Quick-fire Q&A, Listen-and-pick and Guided Dialogue.
- [IMPLEMENTED] Sentence Completion presents the authored prompt, optional hint, response entry, neutral retry feedback and a clear-response/retry action. An incorrect attempt does not reveal the accepted sample answer.
- [IMPLEMENTED] Quick-fire Q&A and Guided Dialogue provide temporary text fields and separately labelled illustrative examples. The primary action submits only to the local preview state; no remote tutor or evaluation is called.
- [IMPLEMENTED] Listen-and-pick exposes a sample transcript and answer choices. Wrong selections remain retryable without revealing the correct option. It explicitly states that transcript-only choice is not a listening assessment.
- [IMPLEMENTED] Repeat and Read Aloud are text-only visual demonstrations with clear not-assessed/speech-unavailable notices. No microphone, audio playback or recording service was added.
- [IMPLEMENTED] Added Previous step / Next step review navigation. Earlier activities are read-only; review does not change the current locally persisted activity pointer or restore unsaved answer text.
- [IMPLEMENTED] Preserved pause/resume, confirmed exit, local activity-position recovery and the existing preview summary. Responses remain transient; no learner score, CEFR level, skill estimate or proficiency result is inferred.
- [IMPLEMENTED] Added component-level contract assertions, state-machine checks and a browser journey covering all six activity types, hint/example disclosure, answer retries, read-only review and the summary.

### Ordered implementation and verification checklist

| Item | Work | Status |
|---|---|---|
| 1 | Audit existing lesson route, authored activity data, application state machine and attempt lifecycle | TESTED — source and contracts reviewed |
| 2 | Build dedicated visual panels for all six authored activity types | IMPLEMENTED — NOT VERIFIED |
| 3 | Implement text-entry, choices, hints, examples, feedback, retry and clear-response actions | IMPLEMENTED — NOT VERIFIED |
| 4 | Add safe previous-activity review without modifying the saved attempt pointer | IMPLEMENTED — NOT VERIFIED |
| 5 | Preserve pause/resume, save-and-exit and local resume behavior | IMPLEMENTED — NOT VERIFIED |
| 6 | Exercise all six activities and retry/review journeys in browser E2E | IMPLEMENTED — NOT VERIFIED; latest browser workflow pending |
| 7 | Run component/UI contracts, state-machine tests, TypeScript and ESLint | IMPLEMENTED — NOT VERIFIED; latest Android workflow pending |
| 8 | Run Android JS/native build and collect debug APK artifact | NOT STARTED on current source checkpoint |
| 9 | Complete focused acceptance of interrupted/restarted attempts, summary semantics and remaining not-assessable/skip behavior | NOT STARTED |
| 10 | Close FE-UX-25 only after all acceptance and CI evidence is recorded | NOT STARTED |

### CI evidence at this checkpoint

- Backend regression workflow [47885826616](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826616) completed SUCCESS against the source checkpoint.
- Android foundation workflow [47885826349](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826349) is still running against this checkpoint; TypeScript and ESLint passed and the Android native toolchain stage was in progress at the last check.
- Browser responsive/E2E workflow [47885826307](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885826307) is still running against this checkpoint; web export and Playwright installation passed and the browser UI smoke journey was in progress.
- Previous backend workflow [47885356539](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47885356539) also passed on the preceding checkpoint; the current run is the authoritative backend result here.
- Do not mark pending Android/browser workflows as passed.

### Remaining acceptance boundaries

- [OPEN] Verify interrupted/restarted attempt recovery and that review never changes the attempt checkpoint.
- [OPEN] Decide and test any skip affordance only when its semantics preserve required-activity completion rules; do not mark a required activity complete simply because it was skipped.
- [OPEN] Complete current browser and Android CI gates.
- [DEFERRED] Physical-device install/restart, TalkBack, 200% font scaling, keyboard, system Back, offline and lifecycle acceptance remain separate Android device gates.
- No backend, SQLite schema, speech engine, audio, tutor LLM, AI scoring or production curriculum implementation was added.

FE-UX-25 remains **IN PROGRESS** and overall frontend completion remains **2/10**. Continue this task until its acceptance criteria are verified; then proceed through the remaining frontend-first workstreams before backend resumption.


## FE-UX-25 browser journey and recovery verification — 7 December 2026

**Source checkpoint:** \`f279d9c491424fc5d8264936c1d815049f894f39\`  
**Task status:** IN PROGRESS — Android debug APK assembly remains outstanding.

- [TESTED] Browser workflow [47887106772](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106772) completed SUCCESS and uploaded \`speakbuddy-web-ui-smoke\` artifact ID \`16088464244\`.
- [TESTED] The browser journey exercises all six lesson activities, sentence retry and response reset, quick-answer and guided-dialogue examples, transcript choice retry, previous-step read-only review and the final sample summary.
- [TESTED] Added a mid-lesson reload check: the learner returns to the same activity index after reload while the unsubmitted sample answer is empty. This verifies activity-position recovery without persisting typed text in the browser fixture.
- [TESTED] Backend regression workflow [47887106551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106551) completed SUCCESS (11/11 job steps).
- [TESTED] The Android workflow [47887106576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47887106576) passed TypeScript, ESLint, registered regression tests, Android/web bundle exports, native project generation and local speech-module autolinking. It reached \`Assemble Android debug APK\`; that step was still running at this checkpoint.
- [IN PROGRESS] APK assembly and artifact upload remain pending. Do not report Android build as passed yet.
- [OPEN] Final review of skip/not-assessable handling and close FE-UX-25 only after Android packaging and all acceptance criteria are reconciled.

Frontend workstreams remain **2/10**; FE-UX-25 remains **IN PROGRESS**. Backend remains **11/50 (22%)**, paused.


## FE-UX-25 and FE-UX-26 verification closeout — 8 December 2026

**Frontend progress: 4/10 workstreams complete.** Current active workstream: **FE-UX-27 — Grammar, listening and pronunciation UI**.

### FE-UX-25 — Complete lesson player UI

- **Status: COMPLETE.**
- Verified the six dedicated activity interfaces, activity-specific answer/retry behavior, safe previous-step review, pause/resume, confirmed exit, reload recovery, required-activity revisit after skip and evidence-aware summary behavior.
- Browser UI smoke/responsive workflow [48023451457](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48023451457) completed SUCCESS on source commit `a17e7acab330440de95d0a07ec5abd742fe53b05`.
- Backend regression workflow [48023451546](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48023451546) completed SUCCESS on the same commit.
- Android foundation workflow [48023451416](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48023451416) completed SUCCESS on the same commit. Android debug APK artifact `speakbuddy-android-debug`, ID `16152860431`, 59,667,019 bytes.
- Android debug CI build is verified; physical-device lifecycle, TalkBack, font scale, keyboard, Back, offline and microphone acceptance remain separate device gates.

### FE-UX-26 — AI Talk and role-play UI

- **Status: COMPLETE.**
- Added A1–B2 preview-level selection to Free Talk and Role-play scenario setup, explicitly separated from the learner's assessed CEFR level and plan.
- Added a conversation state workspace for permission prompt/denial, no input, listening, endpointing, post-utterance transcription, low-confidence repeat, tutor thinking/speaking, interruption, model unavailable, low memory, thermal limit and scripted fallback.
- Added headset-gated interruption preview to communicate the half-duplex rule. Captions and dialogue remain authored samples.
- Session summary retains the selected scenario, goal and preview level while clearly stating that no real session result or assessment was recorded.
- Added browser coverage for level selection, session setup, the main turn lifecycle, recovery and fallback flows. WCAG checks identified and drove corrections to CEFR-chip contrast, the voice-state panel's list semantics and the demo label contrast; rules were not relaxed.
- Backend regression [48029632596](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48029632596) completed SUCCESS on source commit `d3b2a92eed8c3036aa0aaeb8d447e410e686ed76`.
- Browser UI smoke/responsive workflow [48029632469](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48029632469) completed SUCCESS on the same commit. Screenshot artifact ID `16154401629`.
- Android foundation workflow [48029632382](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48029632382) completed SUCCESS on the same commit, including Gradle debug APK assembly and upload. Artifact `speakbuddy-android-debug`, ID `16154652794`, 59,667,030 bytes; expires 15 December 2026 09:41:30 UTC.
- No microphone capture, STT, TTS, tutor LLM, audio playback, audio upload, cloud AI or remote learner service was added. The state controls demonstrate frontend states only; production audio/model adapters remain a later integration phase.
- Physical-device speech, permission, half-duplex, barge-in, device resource, thermal, offline and lifecycle validation remains open for the appropriate native acceptance phase.

No backend implementation was resumed. Backend tracker remains 11/50 (22%), paused.

## FE-UX-28 — vocabulary catalogue and recall journey implementation checkpoint — 8 December 2026

**Task status: IN PROGRESS — current browser, local-data and Android verification pending.**  
**Implementation source checkpoint:** `54f66c48efead2648b61c9ad376ea5556af3a251`

### Implemented

- Vocabulary catalogue search remains available and now has working All words, Nouns, Verbs and Adjectives filters with an explicit empty-result recovery action.
- Wide layouts use a master/detail catalogue selection; compact layouts retain the dedicated word-detail route.
- Word detail now offers both a single-word recall preview and the five-word sample queue.
- Recall preview includes reveal-before-answer, three confidence choices (Review again, Getting there, I know it), per-choice explanatory feedback, next-word progression, a visible queue, exit confirmation and a session summary.
- Review responses remain temporary. They do not write a learner record, assign review intervals, change mastery, or calculate vocabulary coverage.
- Sample-bank and unavailable-audio boundaries remain visible; the sample words are not represented as the approved Core-3000 catalogue.

### Verification added

- Vocabulary contract tests cover search/filter semantics, one-word and five-word journeys, queue visibility, feedback, exit recovery and the no-persistence boundary.
- Browser UI smoke now exercises vocabulary filtering, empty search recovery, word details, single-word recall, the five-word queue, feedback and summary accessibility at a compact viewport.
- Local data and Android foundation workflows have been started against the updated branch. Do not close FE-UX-28 until browser, local-data, TypeScript/lint/regression and Android debug APK artifact checks all pass on a consistent source revision.

### Current CI runs

- Android foundation: [48047652552](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48047652552) — pending/in progress.
- Local data boundary: [48047652599](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48047652599) — in progress.
- Browser UI smoke/responsive: [48047652744](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48047652744) — in progress.

Frontend completion remains **4/10** until FE-UX-28 is fully verified and closed. Backend remains **11/50 (22%)**, paused. No backend implementation was resumed.

## FE-UX-27 and FE-UX-28 verification closeout — 8 December 2026

**Frontend programme: 6/10 workstreams complete.** FE-UX-29 is now the active workstream.

### FE-UX-27 — Grammar, listening and pronunciation

- **Status: COMPLETE for the frontend CI acceptance scope.**
- Grammar, listening and pronunciation preview screens and their unavailable/audio/speech boundaries are covered by the practice UI, route, accessibility and regression suites.
- Android foundation workflow [48051068354](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48051068354) completed **SUCCESS** on commit `97ffeeb5cc16974308936090b7c0cfa3aa59c3d5`.
- Browser UI/responsive workflow [48051068413](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48051068413) completed **SUCCESS** on the same commit.
- Backend regression acceptance [48051068338](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48051068338) completed **SUCCESS** on the same commit; this was regression verification only and did not resume backend implementation.

### FE-UX-28 — Core vocabulary and spaced-review UI

- **Status: COMPLETE for the frontend CI acceptance scope.**
- Verified the sample word catalogue, topic and part-of-speech filters, responsive master/detail presentation, detail pages, word forms, useful phrases, honest Hindi-help fallback, Core-3000 coverage boundary, CEFR availability notice, sample review queue, temporary confidence choices, review states guide, exit confirmation and session summary.
- Vocabulary and review data remain sample-only. No Core-3000 coverage, reviewed Hindi translation, CEFR assignment, production recall interval, retention result or mastery is inferred.
- The same Android, browser and regression workflows above passed on the exact same source commit, ensuring both tasks were checked against a consistent revision.

### Android and browser artifacts

- Android debug artifact: `speakbuddy-android-debug`, artifact ID `16164116430`, 59,667,011 bytes; SHA-256 `6840840808d9665197be928f87e07c048e14a1dd8d141a87892623461a601cd1`. Available from the Android workflow run page; expires 15 December 2026 11:48:50 UTC.
- Browser screenshot artifact: `speakbuddy-web-ui-smoke`, artifact ID `16162953173`, 3,315,235 bytes. Available from the browser workflow run page; expires 15 December 2026 11:37:40 UTC.
- These are CI debug artifacts, not a signed Play Store release. Physical-device acceptance for microphone, audio, TalkBack, 200% font scale, keyboard, Back, offline, notifications and lifecycle remains separate.

## FE-UX-29 — progress, streaks and weekly learning insights — active implementation checkpoint

**Task status: IN PROGRESS.**

### Existing UI and evidence boundaries

- Progress overview includes verified required-activity completion, practice consistency, weekly rest-day recovery, seven product-defined competency cards, skill-detail evidence requirements, weekly review, and local sample attempt history.
- Practice-minute totals remain unavailable because session-duration measurement is not connected. Vocabulary coverage remains unavailable because the reviewed Core-3000 catalogue and retained-word evidence are not connected.
- Competency scores, CEFR placement, trends and mastery remain unavailable until their evidence and measurement policies are approved. Sample lesson previews remain distinct from verified learning activity.

### Added in this checkpoint

- Extended the read-only verified progress summary with the eight most recent approved lesson attempts, ordered by latest activity time. Non-approved, preview, draft and unknown lesson versions are excluded.
- Added an approved-only activity timeline to the Progress screen with attempt state, last activity date and required-activity completion counts.
- Kept the timeline separate from sample preview history. The first-use state explicitly explains that previews do not enter the verified timeline.
- Added regression coverage for approval filtering, ordering, attempt status, completion counts, empty history and the eight-attempt limit, plus browser coverage for the first-use timeline state.
- No score, duration, weekly totals, competency level, retention or proficiency estimate is fabricated.

**Next acceptance:** Run the focused progress summary tests, learning experience contracts, TypeScript, ESLint, browser responsive/accessibility checks and Android debug APK build against the new source checkpoint before closing FE-UX-29.

Frontend completion remains **6/10**; backend remains **11/50 (22%)**, paused.
## FE-UX-29 verification closeout — 8 December 2026

**Status: COMPLETE for the frontend CI acceptance scope.** Frontend programme: **7/10 workstreams complete**.

- The progress overview, seven competency cards and skill details, sample activity history, verified approved-lesson activity, practice consistency, weekly rest-day recovery, learning insights and weekly review entry point are implemented.
- Added an approved-only recent activity timeline: eight most recent approved lesson attempts, state, last activity date and required-activity completion count. Preview/draft/unknown lesson versions are excluded. Sample preview history remains a separate section.
- Practice minutes and Core-3000 vocabulary coverage remain not measured because their verified sources are not connected. No competency score, CEFR estimate, trend or mastery is fabricated.
- Browser responsive/accessibility workflow [48054102341](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48054102341) completed **SUCCESS** on UI source checkpoint `5132fa1ec7b0644afcbffe8f182e471c25a40688`.
- Local data boundary workflow [48054102271](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48054102271) completed **SUCCESS** on the same UI source checkpoint.
- Backend regression [48054405343](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48054405343) and Android foundation [48054405453](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48054405453) completed **SUCCESS** on commit `4c9997190069c70a0fc3a1212b8a1f24b0fa01b7`. Android included the latest timeline UI and test correction and uploaded the debug APK.
- Android artifact: `speakbuddy-android-debug`, artifact ID `16164290874` (download from the Android workflow run page).

Physical-device validation of TalkBack, high font scale, offline transitions, notification lifecycle and storage pressure remains a separate device-acceptance activity.

## FE-UX-30 — Content/model Pack Manager — implementation checkpoint

**Status: IN PROGRESS.**

### Existing catalogue and release gate

- The catalogue distinguishes bundled demonstration content, production lesson packs not yet integrated, and speech/model packs blocked by runtime, artifact metadata and redistribution-review requirements.
- Installation and removal stay disabled. This task does not introduce a downloader, scheduler, native installer, network request or file operation.

### Added in this checkpoint

- Added metadata rows for version, download size, storage requirement, app compatibility, licence/redistribution, attribution, dependencies and plan requirement. Unknown values are displayed as unavailable rather than invented.
- Replaced the five-stage transfer mock with an interactive walkthrough covering queue, preflight, Wi-Fi default, one-transfer mobile-data confirmation, waiting for Wi-Fi, low-storage recovery, simulated download progress, pause, explicit resume, verification, installation preview, failure/retry and cancellation confirmation.
- All progress and outcomes are explicitly labelled demo-only. The preview does not read actual storage, transfer bytes, retain partial files, delete files or install packs.
- Expanded browser coverage for pack metadata, responsive/accessibility behavior and the full demo state journey. Added source-contract assertions for the no-I/O/no-install boundary.

**Next acceptance:** Focused content-pack and Pack Manager contracts, TypeScript, ESLint, browser responsive/accessibility checks, local-data boundaries, backend regression suite and Android debug APK build must pass on a consistent source revision before FE-UX-30 can close.

Frontend completion remains **7/10**; backend remains **11/50 (22%)**, paused.

## FE-UX-30 offline and pack-removal preview update — 8 December 2026

**Status: IN PROGRESS — final Android debug APK acceptance pending.** Frontend completion remains **7/10**.

- Added a distinct scripted Offline state with a connection-restored retry action.
- Added a separate removal-confirmation preview for a hypothetical installed optional speech pack. The screen explicitly states that the fixture is not installed on this device and that learner progress, lesson history and profile settings remain unchanged.
- Existing real pack availability records remain unchanged. Install/remove actions remain disabled for the actual catalogue; no production downloader, network, storage, file or native installer was added.
- Added Pack Manager contract assertions and browser E2E for offline recovery, removal confirmation, keeping the pack, confirming the sample removal, the result state, responsive overflow and accessibility.
- Source commit: `b659707f9ead46aa89a0731d57ef8a668127f8e9`.
- Browser UI smoke/responsive [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085): SUCCESS, screenshot artifact `16169909575`.
- Backend regression [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822): SUCCESS.
- Android foundation [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820): source checks, typecheck, ESLint, regression suites, Android/web bundle exports, native generation and autolinking passed; Gradle debug APK assembly remained in progress.
- Do not mark FE-UX-30 complete until Android workflow success and APK artifact upload are verified. Physical-device validation remains separate.

## FE-UX-30 verified closeout — 8 December 2026

**Status: COMPLETE for the automated frontend CI acceptance scope.** Frontend programme: **8/10 workstreams complete**.

- Browser workflow [48066295085](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066295085): SUCCESS.
- Backend regression workflow [48066294822](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294822): SUCCESS.
- Android foundation workflow [48066294820](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48066294820): SUCCESS, all 79 steps passed.
- Android debug artifact: `speakbuddy-android-debug`, ID `16170763511`, 59,667,021 bytes; expiry 15 December 2026 13:21:57 UTC.
- The verified source revision was `b659707f9ead46aa89a0731d57ef8a668127f8e9`.
- Physical Android validation remains separate.

## FE-UX-31 — Profile, Settings, Privacy and Reminders — active implementation checkpoint

**Status: IN PROGRESS.** Frontend programme remains **8/10**.

### Audited baseline

- Profile summary is read-only and device-local. The dedicated five-step editor updates the existing learner profile transactionally and preserves onboarding/diagnostic state.
- Settings home exposes Appearance, Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage, and About & Licenses.
- Appearance persists System/Dark/Light. Learning links to profile editing, daily reminders, progress and profile details.
- Audio/speech controls are intentionally informational because the production speech runtime and approved voice packs are not connected.
- Accessibility reads system text scaling and reduced-motion settings; it does not invent app-owned settings where none exist.
- Privacy & Data exposes a local export preview/share flow and destructive local-data deletion confirmation on the installed app. Browser builds intentionally do not expose native-only share/delete controls.
- Reminders use the existing device-local notification service; unsupported platforms and permission/recovery states must remain truthful.
- About & Licenses presents build information and the current release-artifact review boundary.

### Ordered checklist

1. [TESTED — BASELINE] Audit Profile, five-step editing, all Settings sections, Privacy Notice, local export/delete use cases, reminder settings and current UI/test contracts.
2. [IMPLEMENTED — NOT VERIFIED] Add explicit checked-state semantics for every profile-editor radio option.
3. [IMPLEMENTED — NOT VERIFIED] Show a truthful `Unavailable` value when the reduced-motion system preference cannot be read.
4. [IMPLEMENTED — NOT VERIFIED] Expand profile editor contract and browser checks for radio selection, save, discard, step navigation and system Back.
5. [IMPLEMENTED — NOT VERIFIED] Expand Settings home and Learning/Accessibility/Storage route coverage and verify no fake app-owned controls are exposed.
6. [IMPLEMENTED — NOT VERIFIED] Add browser acceptance for disabled native-only reminder controls and local privacy-notice details/return navigation.
7. [NOT STARTED] Complete focused interaction coverage for profile load/save failures, invalid/empty form states, unsaved-change confirmation, reload persistence and settings navigation.
8. [NOT STARTED] Complete reminder permission-denied, permission-blocked, reschedule, unsupported, schedule-missing and recoverable-error presentation checks.
9. [NOT STARTED] Complete Privacy & Data export preview, share-sheet cancel/failure messaging, destructive deletion confirmation/cancel, deletion failure/recovery and re-onboarding checks. Keep native-only actions gated from web.
10. [NOT STARTED] Verify About & Licenses and all informational-only capability boundaries without adding fake toggles.
11. [IN PROGRESS] Run TypeScript, ESLint, focused profile/settings/reminder/local-data tests, browser E2E responsive/axe, local-data boundary, backend regression and Android foundation/APK workflows against one consistent source revision.
12. [NOT STARTED] Synchronize documentation and close FE-UX-31 only after all required automated gates pass. Keep real-device TalkBack, 200% font scale, permission settings, notifications, hardware Back and lifecycle as separate device acceptance.

### Current implementation checkpoint

- Source commit: `09713526cd1b7786720cd3a5c4a8336ac8b9385e`.
- Files changed: `app/profile/edit.tsx`, `app/settings/[section].tsx`, profile/settings contracts and `scripts/test-ui-smoke.mjs`.
- Android [48120673000](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673000), browser [48120673293](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673293) and backend regression [48120673127](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48120673127) are running on the corrected browser-test revision. Local-data boundary [48117900551](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48117900551) passed on the parent source revision; the changes after it are confined to browser automation.
- No new data schema, persistence path, remote service or backend behavior was introduced.
