# Changelog

All notable project changes are documented here.

## [0.2.0] - 2026-11-29

### Added
- Onboarding domain regression suite using Node built-in test runner and the installed TypeScript compiler API.
- CI step to run the onboarding regression tests.
- Expo prebuild and Android debug APK assembly steps in the CI workflow, with APK artifact upload on success.
- Welcome and privacy-notice first-run screens.
- Five-step onboarding matching the parent MVP requirements: goal, timeline, daily practice minutes, native language and speaking comfort.
- SQLite learner-profile persistence with WAL, foreign-key enforcement and schema versioning.
- Per-step onboarding draft saves and first-unanswered-step resume behaviour.
- Startup and tab navigation guards for incomplete onboarding.
- Diagnostic briefing for the proposed five-task, approximately three-minute placement assessment.
- Explicit diagnostic deferral; no microphone request, audio recording or unsupported CEFR score is produced in this build.

### Fixed
- Corrected SQLite repository SQL quoting after the first Milestone 2 TypeScript CI attempt exposed invalid string delimiters.
- Corrected the onboarding progress indicator percentage width type identified by TypeScript CI.

### Verification
- CI run 46268257730 at commit 30d81c8811429c69d71738025100be9cc30d8db0: npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export passed.
- Initial Milestone 2 CI runs exposed TypeScript issues in SQL quoting and a percentage width style; both were fixed. CI run 46269270153 at commit ceceaecdc387170e83df862927edcb171d226713 then passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- The first native-build CI attempt failed in android-actions/setup-android@v3 while it tried to install the removed SDK tools package. The workflow now uses the runner's preinstalled SDK manager; run 46269818251 is the verification retry.
- Emulator/device tests and accessibility checks remain outstanding.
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
