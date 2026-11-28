# SpeakBuddy Implementation Status

Last updated: 2026-11-29  
Active branch: feat/android-frontend-foundation  
Baseline: bd1a0b4128a0f42385513e1df8966b046b432f80  
Current scope: Milestone 0 and Milestone 1.

## Repository audit
- Default branch contained product/specification documents only.
- The implementation branch now contains the Expo app shell, package manifest and npm lockfile.
- Existing specifications remain the implementation source of truth; proposed/assumed features remain unapproved unless separately accepted.

## Decisions
- Platform: Android first.
- Framework: React Native + Expo development build + TypeScript.
- Navigation: exactly as Docs/UI-UX-Instructions.md — Learn, Practice, Words, Progress, Me.
- Navigation implementation: Expo Router.
- Visual direction: dark-first Midnight Luxe, with Ivory light theme tokens.
- Data direction: local-first; SQLite is intended source of truth. No remote auth, cloud sync, server AI or audio upload added.
- Admin console and Phase 2/3 features excluded.

## Milestones
| Milestone | Status | Notes |
|---|---|---|
| 0 — Audit and architecture | Complete | Baseline audit and ADR-001 recorded |
| 1 — App foundation and navigation | In progress | Root route redirects to Learn. package-lock.json is present and aligned with package.json root dependency declarations. Added GitHub Actions checks for npm ci, Expo Doctor, TypeScript, ESLint and Android JS bundle export. Actual workflow results and Android device validation remain pending |
| 2 — Welcome, privacy, onboarding, diagnostic | Not started | |
| 3 — Learn dashboard, Path and lesson activities | Not started | Learn route contains presentation-only starter content |
| 4 — Vocabulary, AI Talk and pronunciation | Not started | |
| 5 — Progress, profile and settings | Not started | |
| 6 — Quality, accessibility and Android release readiness | Not started | |

## Verification evidence
- [x] package-lock.json exists (lockfileVersion 3; root dependencies match package.json declarations)
- [ ] GitHub Actions: npm ci
- [ ] Expo Doctor
- [ ] Strict TypeScript typecheck
- [ ] ESLint
- [ ] Android JavaScript bundle export
- [ ] Android debug build (Gradle/native)
- [ ] Android emulator smoke test
- [ ] Physical-device smoke test
- [ ] TalkBack and 200% font scaling checks

The workflow is configured but no passing result is claimed until GitHub Actions reports it. A successful JS bundle export is not equivalent to a native APK build or device test.
