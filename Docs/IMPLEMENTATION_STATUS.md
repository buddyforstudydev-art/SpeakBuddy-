# SpeakBuddy Implementation Status

Last updated: 2026-11-29  
Active branch: feat/android-frontend-foundation  
Baseline: bd1a0b4128a0f42385513e1df8966b046b432f80  
Current scope: Milestone 0 and Milestone 1.

## Repository audit
- Default branch contained product/specification documents only.
- No package manifest, app entry point, navigation implementation, application source tree, tests or CI configuration was found in the audited paths.
- Existing specifications are the implementation source of truth; proposed/assumed features remain unapproved unless separately accepted.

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
| 1 — App foundation and navigation | In progress | Expo config, route shell, design tokens and reusable primitives added. Added app/index.tsx redirect from / to /(tabs)/learn to resolve the Expo Router unmatched root route. Dependency install/build/device validation still required |
| 2 — Welcome, privacy, onboarding, diagnostic | Not started | |
| 3 — Learn dashboard, Path and lesson activities | Not started | Learn route contains presentation-only starter content |
| 4 — Vocabulary, AI Talk and pronunciation | Not started | |
| 5 — Progress, profile and settings | Not started | |
| 6 — Quality, accessibility and Android release readiness | Not started | |

## Verification
- [ ] Install dependencies and generate lockfile
- [ ] Run Expo Doctor
- [ ] Run strict TypeScript typecheck
- [ ] Build Android debug variant
- [ ] Android emulator smoke test
- [ ] Physical-device smoke test
- [ ] TalkBack and 200% font scaling checks

The root route correction is committed, but this environment has not executed the app locally. Confirm that http://localhost:8081/ now redirects to Learn after Expo reload. No test/build result is claimed until executed.
