# SpeakBuddy Implementation Status

Last updated: 2026-11-29  
Active branch: feat/android-frontend-foundation  
Baseline: bd1a0b4128a0f42385513e1df8966b046b432f80  
Current scope: Milestone 0 and Milestone 1.

## Repository audit
- Default branch contained product/specification documents only.
- The implementation branch contains the Expo app shell, package manifest and npm lockfile.
- Existing specifications remain the implementation source of truth; proposed/assumed features remain unapproved unless separately accepted.

## Accepted decisions
- Android-first React Native + Expo development build + TypeScript; Expo Router.
- Five tabs exactly as Docs/UI-UX-Instructions.md: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first visual system and Ivory light theme tokens.
- Local-first; SQLite is intended source of truth. No remote auth, cloud sync, server AI or audio upload introduced.
- Admin console and Phase 2/3 features excluded from this foundation.

## Milestones
| Milestone | Status | Notes |
|---|---|---|
| 0 — Audit and architecture | Complete | Baseline audit and ADR-001 recorded |
| 1 — App foundation and navigation | In progress | npm ci, Expo Doctor and TypeScript passed in CI run 46180139646. ESLint identified one unescaped apostrophe and one unused import; both corrected. CI now uses Node 22.13.0 to satisfy the ESLint Expo plugin engine. Re-run is pending. Native build and device validation remain outstanding |
| 2 — Welcome, privacy, onboarding, diagnostic | Not started | Wait until Milestone 1 verification gates pass |
| 3 — Learn dashboard, Path and lesson activities | Not started | Learn route is presentation-only starter content |
| 4 — Vocabulary, AI Talk and pronunciation | Not started | |
| 5 — Progress, profile and settings | Not started | |
| 6 — Quality, accessibility and Android release readiness | Not started | |

## Verification evidence
- [x] package-lock.json exists (lockfileVersion 3; root dependency declarations match package.json)
- [x] npm ci — CI run 46180139646
- [x] Expo Doctor — 18/18 checks passed in CI run 46180139646
- [x] TypeScript — passed in CI run 46180139646
- [ ] ESLint — initial failure diagnosed and fixed; rerun pending
- [ ] Android JavaScript bundle export — skipped after initial lint failure; rerun pending
- [ ] Native Android debug build (Gradle/native)
- [ ] Android emulator smoke test
- [ ] Physical-device smoke test
- [ ] TalkBack and 200% font scaling checks

The dependency install reported 17 audit findings (12 moderate, 5 high). Do not apply `npm audit fix --force` blindly; inspect the dependency paths and compatibility before changing pinned Expo/React Native versions. A JS bundle export is not equivalent to a native APK build or device test.
