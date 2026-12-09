# Changelog

All notable project changes are documented here.

## 9 December 2026 — Language Worlds connected mission preview and release-gate audit

### Added
- Connected the Learn entry to the first Language World and its “Meet someone new” mission.
- Added contextual mission routes for target words, Grammar in Use, natural phrases, guided sentence practice, speaking-task briefing and vocabulary retrieval.
- Added a deterministic domain engine for authored-example answer normalization, target-word presence checks and mission-stage ordering. These checks do not calculate proficiency or mastery.
- Added strict allowlisting for Language World and mission-stage deep links after local onboarding.
- Preserved the existing Practice Grammar sample route and added a separate direct shortcut into the mission's contextual Grammar screen.
- Added route, domain, journey and application-boundary regression coverage.

### Verification
- Backend regression [48277801131](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801131): SUCCESS on source checkpoint `c4dbfff00a4783bb7c236fa84687e5bc7b9d1862`.
- Browser UI/responsive [48277618754](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277618754): SUCCESS on app-source checkpoint `2095dd65247fcb458b9d050198277f02da924eb7`; screenshot artifact `16271100862`.
- Android foundation [48277801347](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801347): SUCCESS. TypeScript, ESLint, regression suites, Android/web bundle exports, native project generation, speech-module autolinking, Gradle APK assembly and upload all passed. APK artifact `16271930533` (59,667,013 bytes; SHA-256 `388c4c4d3ddd960734e115228482931532e9bc1940ec11d461fb11dfe124ca07`).

### Boundaries
- Language Worlds and its content remain visibly labelled design/sample preview. No reviewed curriculum, canonical content contract, production content pack, persistent mission completion, CEFR placement, mastery or Core-3000 coverage is claimed.
- Speaking remains a scripted/text-only preview; no microphone, speech upload, STT, LLM or TTS service is activated.
- Physical Android/TalkBack/device acceptance remains separate.

## 9 December 2026 — Dependency security audit gate

- Recorded the failed lockfile-only remediation preview in `Docs/DEPENDENCY_SECURITY_AUDIT.md`.
- The candidate audit reported 26 vulnerabilities (6 high, 20 moderate, no critical). The candidate was not promoted; install/typecheck/lint/backend candidate checks were skipped after the remediation command exited non-zero.
- Forced npm remediation proposed breaking Expo Router/React Native/Expo changes outside the current SDK 54 baseline. No forced upgrade or broad override was applied.
- High-severity dependency findings remain a production-release security gate.


## 9 December 2026 — Device-local learner session and resume

### Added
- Added additive SQLite v6 session marker with a backwards-compatible active default for existing installs.
- Onboarding now activates the local learner session after the learner profile is saved.
- Welcome can resume an existing local profile; Me offers confirmation-gated sign-out on this device.
- Protected routes and learner tabs require an active local session. Sign-out preserves local profile, preferences, reminders and learning history.
- Added session-state corruption, resume, sign-out, migration and navigation regression tests.

### Boundaries
- This is local navigation state, not remote login/signup, password authentication, encryption or shared-device security.
- Remote identity, password/OTP/OAuth, recovery, cloud sync and multi-user data isolation remain unresolved and are not implemented.
- Production content, assessment, speech/AI and model/pack licensing gates remain unchanged.

## 9 December 2026 — AI Runtime Lab manifest URL hardening

### Added
- Manifest validation rejects embedded username/password credentials in artifact download URLs and licence-reference URLs.
- Regression coverage verifies invalid URLs are blocked by both the manifest validator and the shared model-pack readiness gate before an install action can be offered.

### Boundaries
- Signed HTTPS query parameters remain supported. No download origin, model artifact, model licence or redistribution permission has been approved.
- AI Runtime Lab remains isolated from production learner data and the learner application. Android transfer and hash behavior still require device acceptance.


## 5 December 2026 — FE-UX-07 / FE-UX-08 / FE-UX-09 verified closeout

### Verified
- FE-UX-07: completed first-launch learner journey with accurate current-build privacy notice, exactly five onboarding answers, draft resume and diagnostic deferral.
- FE-UX-08: implemented and automated-tested Android hardware-Back decisions and active lesson pause/exit choices.
- FE-UX-09: implemented and automated-tested local-profile protected routes and allowlisted same-app deep-link continuation through first launch.
- Workflow `47543376464` completed SUCCESS on commit `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`. TypeScript, ESLint, configured regression suites, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload passed.
- Uploaded `speakbuddy-android-debug` artifact ID `15943411074`, 58,903,660 bytes; archive SHA-256 `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`; expires 12 December 2026 at 16:53:51 UTC.
- Physical Android visual/accessibility, Back, first-launch/deep-link cold-start and persistence acceptance remain deferred; CI does not establish on-device runtime behaviour.

## 5 December 2026 — FE-UX-10 local daily reminder (source implementation; CI pending)

### Added
- Opt-in daily local reminder route under Settings → Learning, with time adjustment and permission status.
- SQLite schema v3 and a strict local reminder repository; no learner profile or lesson-attempt data is repurposed.
- Expo Notifications adapter for repeating local schedules, Android channel setup, permission-on-enable, replacement-first time changes and notification-tap routing to Learn.
- Focused repository/service/permission/scheduling/cancellation/route regression tests registered in CI.

### Boundaries
- Streak calculation/repair remains NOT STARTED. No remote push, account, backend, learner event upload or progress evidence was added.
- Workflow 47547477986 has passed TypeScript and focused reminder tests; full regressions and Android APK packaging remain pending.
- Physical permission UX, notification delivery, reboot/Doze, cancellation and accessibility remain device-only deferred checks.

## [Unreleased] - 2026-12-05

### Added
- Accessible shared UI primitives for section headings, choice cards, progress indicators and recoverable screen states.
- Today dashboard using the learner's locally saved daily practice goal.
- Deterministic four-week learning path and plan overview preview with per-lesson rationale.
- Lesson detail, six activity-pattern previews and a transparent preview summary.
- Separate demo learning repository and regression suite.

### Improved
- Centralized shared typography weights and added semantic default/soft/raised card surfaces plus large/medium/compact accessible button sizes without changing existing defaults.
- Added the design-system contract regression suite to the Android foundation CI workflow.
- Shared button variants, loading/accessibility state and minimum touch dimensions.
- Text scaling up to 200%, keyboard-aware screen scrolling, safe-area spacing and five-tab accessibility labels.
- Route guard recovery for local profile read failures and saving/error states for diagnostic deferral.
- Light-theme semantic contrast improvements and a separate gold primary-button surface.
- Automated route-registry and theme-contrast regression suites, including glass-card composites.
- Added a repository-wide literal navigation destination audit for router actions, Redirect and Link references, including route groups, query strings and concrete IDs for dynamic segments.
- Root startup recovery, no-results guidance for native-language search and corrected Path/Lesson back navigation.
- Practice hub now adds Grammar in Use, Listening and Pronunciation journeys alongside Free Talk and Role-play; vocabulary review has a temporary five-word sample flow.
- Demo learning/progress/vocabulary repositories return defensive copies; shared Screen now uses top and bottom safe-area insets with a layout/interaction contract suite.
- Learner-tab startup guard now uses the shared accessible loading panel and announces a polite busy state; route-registry regression coverage prevents a return to an ActivityIndicator-only state.

### Verification
- CI run 47314329748 was cancelled during Android Gradle APK assembly when a follow-up source correction triggered a replacement run; it did not produce a confirmed APK artifact.
- CI run 47316409959 passed TypeScript, lint, regression suites, Android/web exports, Prebuild, native autolinking, Gradle APK assembly and artifact upload. Uploaded `speakbuddy-android-debug` artifact: 58,903,664 bytes.
- CI run 47323845810 is running against source commit ce3f27d548f406ef3e502e6078b835ca2dfa9ae2. TypeScript, ESLint, all domain/accessibility/profile/pack tests, corrected route registry, theme contrast, Android/web exports, Expo Prebuild and native audio-module autolinking passed. Gradle APK assembly is still running; artifact upload is pending.
- CI run 47328382388 is validating source commit 66000a622f98b05ff8e6b8bdbbbd4c9b9d7dfc16. TypeScript, ESLint, all domain/accessibility/profile/pack tests, new grammar and layout contracts, vocabulary defensive-copy/review tests, corrected route registry, theme contrast, Android/web exports, Expo Prebuild, Android SDK setup and native audio-module autolinking passed. Gradle APK assembly is still running; artifact upload is pending.
- Android SDK and native packaging stages were still in progress when this changelog entry was prepared; confirm the run's final conclusion separately.
- Emulator, physical-device, TalkBack and large-font validation remain open.


## [0.2.1] - 2026-11-30

### Fixed
- Made the development speech-capture screen import the explicit audio-module entry so Metro can select the web fallback instead of invoking the Android-only native module in browsers.

### Verification
- CI run 46295805278 passed Expo Doctor, TypeScript, ESLint, onboarding and route-guard tests, Android/web exports, Expo Prebuild, local native-module autolinking, Android Gradle APK assembly and artifact upload. Uploaded `speakbuddy-android-debug` artifact: 58,903,659 bytes.
- Physical Android PCM capture, SQLite process-restart validation, TalkBack and large-font checks remain open.

## [0.2.0] - 2026-11-29

### Added
- Expo Continuous Native Generation policy: generated Android/iOS project folders are ignored and recreated through Prebuild from app configuration and local native modules.
- Android-only local Expo module for a five-second, in-memory 16 kHz mono PCM capture feasibility check.
- Development-only Me → Open speech input feasibility screen with just-in-time microphone permission, stop controls and capture metadata.
- Native capture lifecycle cancellation on explicit stop, screen exit, app backgrounding and module destruction.
- Android Autolinking verification step before native Gradle assembly in CI.
- Speech runtime feasibility spike report and ADR-002 documenting SDK 54 constraints, runtime candidates and physical-device acceptance gates.
- Onboarding domain regression suite using Node's built-in test runner and the installed TypeScript compiler API.
- Shared route-guard helpers and automated regression tests for first-launch, incomplete onboarding, diagnostic and Learn destinations.
- Development-only Android native-storage QA screen, linked from Me, backed by a dedicated SQLite database and synthetic learner data.
- Repository factory injection so the same learner-profile persistence logic can be exercised against an isolated QA database without touching the production learner profile.
- CI step to run onboarding and route-guard regression tests.
- Expo prebuild and Android debug APK assembly steps in CI, with APK artifact upload on success.
- CI web bundle export to validate SQLite WebAssembly asset resolution.
- Welcome and privacy first-run screens.
- Five-step onboarding for goal, timeline, daily practice minutes, native language and speaking comfort.
- SQLite learner-profile persistence with WAL, foreign-key enforcement and schema versioning.
- Per-step onboarding draft saves and first-unanswered-step resume behaviour.
- Startup and tab navigation guards for incomplete onboarding.
- Diagnostic briefing for the proposed five-task, approximately three-minute placement assessment.
- Explicit diagnostic deferral; no microphone request, audio recording or unsupported CEFR score is produced.

### Fixed
- Registered .wasm as a Metro asset extension so expo-sqlite can resolve its web SQLite worker dependency.
- Added Cross-Origin-Embedder-Policy and Cross-Origin-Opener-Policy headers to Metro development middleware for SharedArrayBuffer.
- Corrected SQLite repository SQL quoting after TypeScript CI identified invalid string delimiters.
- Corrected the onboarding progress indicator percentage width type identified by TypeScript CI.
- Avoided nesting a second scroll container inside the Me screen while adding the development-only QA entry point.

### Verification
- CI run 46268257730 passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- CI run 46269270153 passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- CI run 46269526434 passed onboarding domain regression tests.
- CI run 46269818251 assembled and uploaded the native Android debug APK artifact speakbuddy-android-debug.
- CI run 46277274650 passed Android and web bundle exports but was later cancelled during Android Gradle APK assembly; no artifact was uploaded.
- Onboarding and route-guard regression suites were executed together in an isolated Node harness using the committed source/test contents: 9/9 test cases passed. This does not replace full repository CI.
- Native speech module and capture QA were added. CI run 46293732360 exposed a generated Android folder/CNG mismatch; generated android/ was removed from source control and android/ios are ignored. CI run 46294080050 exposed an unescaped JSX apostrophe, now fixed. CI runs 46294174339 and 46295805278 completed successfully; run 46295805278 also assembled and uploaded the Android debug APK. A web-only native-module resolution issue was fixed in commit ace895622b13c07346ab3d8c4450ca32b7de9695. Physical-device capture remains pending.
- Emulator/device tests, native PCM capture on Tier L/M physical devices, SQLite process-restart checks and accessibility checks remain outstanding.
- npm ci reported 17 audit findings (12 moderate, 5 high); dependency-path review remains open.

## [0.1.0] - 2026-11-28

### Added
- Android-first Expo / React Native TypeScript application foundation.
- Expo Router root and five-tab navigation: Learn, Practice, Words, Progress, Me.
- Midnight Luxe / Ivory design tokens and theme hook.
- Reusable screen, text, glass card, primary button and feature placeholder components.
- GitHub Actions foundation verification workflow and npm lockfile.
- ADR-001 and implementation handoff/status documentation.

### Fixed
- Added the original root route redirect to the Learn destination.
- Escaped the Learn screen JSX apostrophe and removed an unused import found by CI linting.
- Updated CI to Node 22.13.0 to satisfy the installed Expo ESLint plugin engine requirement.


## Frontend architecture continuation — 2026-12-04

- Added application-service facades for learner profile/onboarding, learning previews, practice previews, vocabulary, progress and pack availability; migrated learner routes to use them.
- Added a CI architecture guard prohibiting direct data-repository imports from learner presentation screens.
- Added typed application Result/error/recoverability contracts with privacy-safe context and regression tests.
- Added an unmount-safe shared async resource hook and adopted it in root startup, Today, Me and Profile.
- Latest CI run 47333659567 passed typecheck, lint, all regression/architecture/accessibility suites, Android/web exports, Prebuild and speech-module autolinking; Gradle APK assembly was still running at the time of this update.


## Frontend design-system maturity — 2026-12-04

- FE-UX-01 shared visual primitives are implemented in source commit `362485ef7370810925d8c0d8e77fd8cd22b885c0`: AppText consumes centralized font-weight tokens; GlassCard exposes semantic default/soft/raised surfaces; PrimaryButton exposes large/medium/compact sizing with a 48dp minimum.
- Added `npm run test:design-system-contract` and its Android foundation CI step. Run 47338051070 was queued at documentation time; validation is pending.


## Frontend visual-quality foundation — 2026-12-04

- FE-UX-01 centralized shared typography weights, added default/soft/raised GlassCard surfaces and added large/medium/compact PrimaryButton size tokens while preserving current defaults.
- Added a design-system contract test and Android foundation CI step. The pre-existing layout contract was updated to validate token-driven button dimensions rather than a hard-coded style literal.
- CI run 47338440760 passed Expo Doctor, TypeScript, ESLint, all regression suites, Android/web exports, Android SDK/toolchain setup, Expo Prebuild and native speech-module autolinking. Gradle APK assembly/artifact upload were still in progress at the time of this update.
- Opened FE-UX-02 for reusable tab-root headers and navigation-shell refinement; no routes or tab ordering are to change.


## Frontend navigation-shell refinement — 2026-12-04

- Added reusable `ScreenHeader` with optional eyebrow, description and trailing accessory slots; migrated Learn, Practice, Words, Progress and Me tab roots without changing their existing copy or actions.
- Refined bottom navigation spacing and selected-icon treatment while retaining the five accepted routes/order/labels, safe-area handling and keyboard behaviour.
- Extended shared layout-contract coverage for header composition, tab-root adoption and navigation invariants. CI run 47339640464 is validating source commit b714320dc6adf41315b6aa24779d31fd148876a1; results remain pending.


## FE-UX-02 and learning-experience continuation — 2026-12-04

- FE-UX-02 introduced a reusable ScreenHeader and migrated all five learner tab roots. Tab spacing and selected-icon treatment were refined without changing route names, labels or order.
- CI run 47339640464 passed source-level checks, regression suites (including header/tab contracts), Android/web exports, Expo Prebuild and native module autolinking; debug APK assembly remains pending.
- Started FE-UX-03 to improve Today, Path, Plan and Lesson UI while preserving deterministic preview-data semantics and the no-fake-progress/no-fake-speech constraints.


## Core learner experience visual redesign — 2026-12-04

- Today now emphasizes one sample next step, the saved daily-goal preference, Path preview and quick-practice shortcuts; removed the misleading zero-percent sample progress indicator.
- Path now presents four weeks as grouped connected sequences with real preview availability and recommendation reasons.
- Plan overview is a fixed sample outline with weekly summaries.
- Lesson detail/player/summary now use clearer hierarchy and focused activity presentation while preserving six deterministic demo activity types, temporary answers and no learner score/progress claims.
- Added `test:learning-experience-contract` to Android foundation CI. Run 47341654669 passed TypeScript, ESLint, the new contract and all root regression/route/accessibility/contrast suites, plus Android/web JS exports. Android SDK/native build steps remain in progress.


## FE-UX-04 planning — 2026-12-04

- Opened FE-UX-04 for Practice hub, Free Talk, Role-play, text-only Session and Summary visual refinement.
- Confirmed the existing scenario repository and deterministic scripts remain authoritative. The visual task adds no voice/microphone/audio/AI/network functionality.
- Buddy artwork/pose assets are [PROPOSED] and require explicit product-owner approval; the current workstream uses existing UI tokens and icons only.


## FE-UX-04 Practice experience visual refinement — 2026-12-04

- Practice hub now separates Speaking and language-skill activities and retains all existing destinations, while the global capability notice has been reduced to a compact privacy note.
- Free Talk and Role-play use the shared ScreenHeader and clearer purpose framing. Role-play cards present each scenario's setting, learner goal and text-preview action.
- The scripted Session distinguishes Buddy's authored prompt, temporary learner input and the fixed sample dialogue. The example does not react to the typed response.
- Summary reports only the preview explored and does not claim a saved or assessed result.
- Added `test:practice-experience-contract` to the Android foundation workflow. CI run 47343119321 is pending; no test/build result is claimed yet.
- Buddy uses existing iconography only; no new character art or live speech/AI capability was introduced.


## FE-UX-04 verification and FE-UX-05 audit — 2026-12-04

- FE-UX-04 source/UI work is committed; the practice contract assertion wording was corrected in test commit `62e5dfdcb3b7bbe71ee1c027016ced2857bed0e7`.
- Run 47343516014 passed TypeScript, ESLint, practice contract, root regression suites, Android/web JS exports, Expo Prebuild and native speech-module autolinking. Gradle APK assembly remains active.
- Audited Words, review, Progress, Profile and Settings for FE-UX-05. The next visual work will preserve sample vocabulary, no-mastery/no-due-review, evidence-first progress, read-only local profile and informational Settings boundaries.


## FE-UX-05 vocabulary, progress, profile and Settings visual refinement — 2026-12-04

- Refined Words list, word detail and sample review using shared ScreenHeader and compact sample-catalogue status. Sample responses remain temporary; no mastery or due schedule is generated.
- Refined Progress and skill detail around evidence availability and “NOT YET MEASURED”, without invented scores or CEFR estimates.
- Refined Me/Profile and Settings home/sections with clear device-local/read-only messaging and actual system-derived accessibility values.
- Added `test:learner-evidence-settings-contract` to CI. Combined run 47345313357 passed TypeScript, ESLint, the new contract, all root regression/route/accessibility/layout/contrast suites, Android/web JS exports, Expo Prebuild and native speech-module autolinking. Gradle APK assembly remains active; no APK artifact is claimed yet.

## FE-12 — Policy-driven vocabulary review scheduling core — 2026-12-04

### Added
- Pure TypeScript vocabulary review scheduler requiring a caller-supplied versioned policy; no production interval values are hard-coded.
- UTC next-review calculation with timezone validation, stable policy reason codes and immutable snapshots.
- A not-assessable outcome that preserves the current state and dates.
- Guard preventing a single review from assigning retained or needs_relearning.
- Node regression suite for deterministic transitions, invalid policy metadata and the no-mastery boundary.

### Boundaries
- The engine is not connected to the sample vocabulary review screen or production SQLite.
- Exact intervals, aggregation requirements, mastery semantics, event schema and retention remain open in the product specifications.
- Android Studio, emulator and physical-device checks remain separate in Docs/ANDROID_STUDIO_DEFERRED_WORK.md.

## 5 December 2026 — FE-26 verification and frontend continuation

- TESTED: Persisted learner-profile runtime validation, safe corruption errors and non-destructive reads. Workflow `47527286422` completed with all configured checks and Android APK upload (artifact `15935564896`).
- IN PROGRESS: FE-UX-06 learner-facing refinement for Grammar, Listening, Pronunciation and Pack Manager routes. No unsupported speech, AI or pack-install actions are exposed.


## 5 December 2026 — FE-UX-06 verified closeout

- TESTED: Refined Grammar, Listening, Pronunciation and Pack Manager learner-facing screens. Grammar remains temporary sample practice; Listening and Pronunciation remain truthful readiness states; Pack Manager exposes no fake install actions.
- Workflow `47528920172` passed TypeScript, ESLint, all configured regressions, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload.
- APK artifact `15937061430`, 58,903,664 bytes; SHA-256 `7b0d1df57353f6768156b681be2bd190ce0a2bb7bb1952ef89d479dbd8d38a69`.

## 5 December 2026 — FE-UX-07 and FE-UX-08 frontend implementation

- IMPLEMENTED — NOT VERIFIED: Refined Welcome, Privacy, exact five-step Onboarding and Diagnostic deferral; added a focused first-launch contract. Initial full workflow `47540374098` passed all source/regression/export/native-prebuild checks but remained in Gradle APK assembly at the last check.
- IMPLEMENTED — NOT VERIFIED: Added Android hardware-Back behaviour for tab roots and lesson-player pause/exit choices, plus the focused `test:android-back-navigation` suite.
- The combined Android foundation workflow and artifact upload remain the verification gates. Android hardware Back, Alert interaction, TalkBack and real-device acceptance remain separate device gates.


## 5 December 2026 — FE-UX-09 protected learner-route access

- IMPLEMENTED — NOT VERIFIED: Added a root-level local-profile guard for protected learner routes and a pure access policy for Welcome, onboarding, diagnostic and deferred learner states.
- Added strict same-app return-path allowlisting; external URLs, traversal, encoded separators, query/hash injection, setup routes and developer routes are rejected.
- Preserved validated deep links through Welcome → Privacy → Onboarding → Diagnostic, then resume the learner’s intended destination after diagnostic deferral.
- Added the focused route-access regression suite and updated the first-launch contract. Full Android foundation CI/APK verification remains pending.
