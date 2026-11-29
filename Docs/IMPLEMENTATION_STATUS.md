# SpeakBuddy Implementation Status

Last updated: 2026-11-29  
Active branch: feat/android-frontend-foundation  
Baseline: bd1a0b4128a0f42385513e1df8966b046b432f80  
Current scope: Milestones 0–2.

## Repository audit
- Default branch contained product/specification documents only.
- The implementation branch now contains the Expo app shell, package manifest, npm lockfile, first-run onboarding screens and local learner-profile persistence.
- Existing specifications remain the implementation source of truth; proposed/assumed features remain unapproved unless separately accepted.

## Accepted decisions
- Android-first React Native + Expo development build + TypeScript; Expo Router.
- Five tabs exactly as accepted: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first visual system and Ivory light theme tokens.
- Local-first; SQLite is the intended source of truth. No remote auth, cloud sync, server AI or audio upload introduced.
- No mandatory account. The local learner profile is not a remote authenticated account.
- Admin console and Phase 2/3 features excluded from this MVP foundation.

## Milestones
| Milestone | Status | Notes |
|---|---|---|
| 0 — Audit and architecture | Complete | Baseline audit and ADR-001 recorded |
| 1 — App foundation and navigation | In progress — CI gates passed | Expo/TypeScript/lint/Android JS bundle CI passed in run 46268257730 at commit 30d81c8. Native Gradle build, emulator, physical device and accessibility validation remain open |
| 2 — Welcome, privacy, onboarding, diagnostic | In progress — first slice implemented | Welcome and privacy notice, five-question onboarding, resumable SQLite draft, route gate and diagnostic briefing/deferral implemented. Actual speech capture, offline recognition, scoring and placement are not implemented |
| 3 — Learn dashboard, Path and lesson activities | Not started | Learn route remains presentation-only starter content |
| 4 — Vocabulary, AI Talk and pronunciation | Not started | No speech runtime or vocabulary review engine is implemented |
| 5 — Progress, profile and settings | Not started | |
| 6 — Quality, accessibility and Android release readiness | Not started | |

- [x] Onboarding regression tests — passed in CI run 46269526434; the same test step also passed in run 46269818251 before its later Android runner setup failure.

## Milestone 1 verification evidence
- [x] package-lock.json exists (lockfileVersion 3; root dependency declarations match package.json)
- [x] npm ci — CI run 46268257730
- [x] Expo Doctor — 18/18 checks passed in CI run 46268257730
- [x] TypeScript — passed in CI run 46268257730
- [x] ESLint — passed in CI run 46268257730
- [x] Android JavaScript bundle export — passed in CI run 46268257730
- [ ] Native Android debug build (Gradle/native) — workflow added; first run failed in the Android setup action because it attempted to install the retired SDK tools package. Revised run 46269818251 is in progress.
- [ ] Android emulator smoke test
- [ ] Physical-device smoke test
- [ ] TalkBack and 200% font scaling checks

A successful Android JavaScript bundle export is not equivalent to a native APK build or a device test.

- [x] Milestone 2 static CI validation — run 46269270153 passed npm ci, Expo Doctor (18/18), TypeScript, ESLint and Android JavaScript bundle export at commit ceceaecdc387170e83df862927edcb171d226713.

## Milestone 2 implementation evidence
- [x] Welcome and product-introduction route.
- [x] Privacy notice that distinguishes current build behaviour from intended on-device speech processing.
- [x] Five parent-spec onboarding answers: goal, timeline, daily minutes, native language and speaking comfort.
- [x] Draft answers saved after each step to a local SQLite learner_profile table.
- [x] SQLite initialization enables WAL and foreign-key enforcement and sets schema version 1.
- [x] Startup and tab-route guards keep incomplete onboarding out of the learner tabs.
- [x] Diagnostic briefing reflects the proposed five-task, approximately three-minute assessment sequence.
- [x] Diagnostic briefing clearly states that the speech engine/scoring pipeline is not connected; Continue to Learn records that assessment was deferred.
- [ ] Native on-device microphone capture and speech-recognition proof of concept.
- [ ] Five-task diagnostic execution, response evidence, confidence model and conservative A1–B2 placement.
- [ ] On-device assessment persistence and interruption recovery.
- [ ] Android runtime validation of onboarding persistence and route guards.
- [x] Onboarding domain regression suite added at scripts/test-onboarding.mjs and wired into CI as npm run test:onboarding.

## Known risks and limitations
- npm ci reported 17 audit findings (12 moderate, 5 high). Inspect package paths and production/development reachability before changing pinned Expo/React Native dependencies. Do not apply npm audit fix --force blindly.
- The five onboarding answers are kept separate from objective diagnostic evidence. Speaking comfort is self-reported and must not directly determine CEFR placement.
- Hindi is the first reviewed MVP help language. The language selector stores additional native-language context but does not promise reviewed translations for those languages.
- No raw audio is recorded by the current onboarding flow. The future diagnostic must request microphone permission only when the learner starts the speaking activity and must not upload audio.
- SQLCipher/encryption-at-rest is not enabled or claimed.
- Automated CI checks do not replace emulator, real-device, TalkBack and large-font testing.
