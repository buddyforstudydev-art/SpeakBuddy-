# SpeakBuddy — AI Development Handoff

Updated: 2026-11-29  
Repository: buddyforstudydev-art/SpeakBuddy-  
Active branch: feat/android-frontend-foundation

## Read first
1. Docs/Product & Engineering Documentation Pack.md — authoritative product and engineering source.
2. Docs/UI-UX-Instructions.md — accepted visual system and five-tab navigation decision.
3. Docs/FEATURES_AND_USER_FLOWS.md — five-answer onboarding, first-launch journey and phase boundaries.
4. Docs/Diagnostic_Assessment_and_Learner_Placement_Specification.md — five onboarding answers and proposed five-task diagnostic.
5. Docs/Languages_Accessibility_and_Privacy_Specification.md — language support, microphone timing, audio handling and accessibility.
6. Docs/Technical_Architecture_and_Database_Specification.md — SQLite and storage boundaries.
7. Docs/TESTING_AND_ACCEPTANCE_CRITERIA.md — proposed test strategy and acceptance gates.
8. Docs/DECISIONS/ADR-001-android-app-foundation.md — accepted foundation decisions.
9. Docs/IMPLEMENTATION_STATUS.md — current milestone state and evidence.

## Approved decisions
- Android-first React Native + Expo development build + TypeScript, using Expo Router.
- Five bottom tabs: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first tokens and Ivory light palette.
- Local-first product; SQLite is the local source of truth.
- No mandatory remote account, cloud sync, cloud inference or speech/audio upload in MVP.
- Hindi is the first reviewed MVP help language; other stored language preferences do not imply translated-content availability.
- Admin web console, iOS parity and Phase 2/3 experiences are outside the current MVP implementation.

## Current code baseline
Milestone 1 provides Expo configuration, package manifest and npm lockfile, strict TypeScript, NativeWind/Tailwind configuration, Expo Router root and five tabs, design tokens/theme hook, reusable UI primitives and a presentation-only Learn starter screen. Practice, Words, Progress and Me remain placeholders.

Milestone 2 first slice adds:
- app/welcome.tsx and app/privacy.tsx for first-run introduction and privacy notice.
- app/onboarding.tsx for the five source-defined answers: goal, desired timeline, daily practice time, native language and self-reported speaking comfort.
- src/data/database.ts for SQLite initialization, WAL, foreign keys and schema version 1.
- src/data/learnerProfileRepository.ts and src/data/onboarding.ts for local draft persistence and validation.
- app/index.tsx startup routing and a tab-layout gate for incomplete onboarding.
- app/diagnostic.tsx for the proposed five-task assessment briefing and a transparent deferral into Learn.

Draft answers are saved after each completed step so the route can resume at the first unanswered question after process restart. Speaking comfort is self-reported context only; it is not a placement score.

## Diagnostic boundary — do not fake completion
The current build does not contain native microphone capture, offline STT, the tutor runtime or a calibrated scoring pipeline. The diagnostic screen therefore does not request microphone access, record audio, score the learner or assign a CEFR level. It shows the expected task structure and allows the learner to continue to Learn while recording that the diagnostic was deferred.

The parent specification's proposed sequence is five tasks: personal response (20s), read aloud (25s), listening response (30s), description (45s), and follow-up (40s), with remaining time reserved for instructions and transitions. Do not treat these proposed timings as validated performance data.

## CI evidence
- Workflow: .github/workflows/android-foundation.yml.
- CI run 46268257730 at commit 30d81c8811429c69d71738025100be9cc30d8db0 passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- The first Milestone 2 CI attempt at commit e6d8ea2 failed TypeScript due escaped backticks in the SQLite repository SQL strings. Those strings were rewritten with normal quoted SQL in commit 29ddb55.
- The next CI attempt at commit 29ddb559447dd6a5e2717d05a462b56d971595ff identified a percentage width type error in app/onboarding.tsx. That was corrected in commit ceceaecdc387170e83df862927edcb171d226713. CI run 46269270153 then passed all steps: npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export.
- A Node built-in regression suite at scripts/test-onboarding.mjs loads the real TypeScript onboarding module through the installed TypeScript compiler API. It covers fresh-install step, resume sequence, optional goal text and unlisted-language validation. It passed in CI run 46269526434.
- CI Android bundle export does not prove a native Gradle build or runtime behaviour.
- A native Gradle debug build was added to the workflow. The first attempt failed before Gradle because android-actions/setup-android@v3 tried to install the retired SDK tools package. The workflow was changed to use the runner's preinstalled SDK manager and explicitly install API 36, build tools 36.0.0 and NDK 27.1.12297006. Verify run 46269818251 before treating native compilation as complete.

## Known limitations
- Native Android Gradle build, emulator/device, TalkBack and large-font checks are outstanding.
- No on-device speech runtime, audio capture, model pack manager, diagnostic scoring, learning plan generator or lesson workflow is implemented.
- npm ci reported 17 audit findings (12 moderate, 5 high); inspect dependency paths before changing pinned Expo/React Native versions or applying automatic fixes.
- SQLCipher and encryption-at-rest are not enabled or claimed.
- No auth, remote account, cloud sync, server AI or learner-data API is part of this implementation.

## Next tasks
1. Add native SQLite repository tests and an Android runtime check for first-run onboarding, save/resume and route guards.
2. Complete the native Android debug build and emulator/device foundation checks.
3. Run a separate native speech/runtime feasibility spike on a representative low-end Android device before implementing the actual diagnostic.
4. Implement diagnostic task execution only after the local audio/STT adapter and evidence/confidence contracts are proven. Do not infer CEFR from self-reported comfort or a low-confidence transcript.
5. Keep all changes on feat/android-frontend-foundation; no merge or deployment has been authorized.
