# SpeakBuddy — AI Development Handoff

Updated: 2026-11-29  
Repository: buddyforstudydev-art/SpeakBuddy-  
Active branch: feat/android-frontend-foundation

## Read first
1. Docs/Product & Engineering Documentation Pack.md — authoritative product and engineering source.
2. Docs/UI-UX-Instructions.md — page-by-page learner UI and accepted navigation specification.
3. Docs/ROUTES_AND_NAVIGATION.md — proposed logical route catalogue; its six-destination suggestion conflicts with the accepted five-tab UI navigation decision.
4. Docs/FEATURES_AND_USER_FLOWS.md — MVP journeys and phase boundaries.
5. Docs/USER_AND_ADMIN_EXPERIENCE_SPECIFICATION.md — learner journeys and explicit open decisions.
6. Docs/TESTING_AND_ACCEPTANCE_CRITERIA.md — proposed test strategy and acceptance gates.
7. Docs/DECISIONS/ADR-001-android-app-foundation.md — accepted implementation decisions.
8. Docs/IMPLEMENTATION_STATUS.md — current milestone state and evidence.

## Approved decisions
- Android-first React Native + Expo development build + TypeScript, using Expo Router.
- Five bottom tabs exactly as UI-UX-Instructions: Learn, Practice, Words, Progress, Me.
- Midnight Luxe dark-first tokens and Ivory light palette.
- Local-first product; SQLite is intended source of truth.
- No mandatory remote account, cloud sync, cloud inference or speech/audio upload in MVP.
- Admin web console, iOS parity and Phase 2/3 features excluded from current scope.

## Current code baseline
Milestone 1 adds Expo config, package manifest and npm lockfile, strict TypeScript config, NativeWind/Tailwind Metro and Babel config, Expo Router root and five tab routes, shared design tokens/theme hook, reusable screen/text/glass card/primary button/feature placeholder components, and a presentation-only Learn starter screen.

The root route app/index.tsx redirects / to /(tabs)/learn. Practice, Words, Progress and Me remain placeholders. The Learn screen's Start a lesson control remains intentionally inert until its real flow is implemented.

## CI workflow and latest fix
.github/workflows/android-foundation.yml runs npm ci, Expo Doctor, TypeScript, ESLint and Android JS bundle export. The first complete run (46180139646) passed dependency installation, Expo Doctor (18/18) and TypeScript. ESLint found an unescaped apostrophe in the Learn screen and an unused `spacing` import. Both were corrected. CI Node was moved to 22.13.0 because the installed eslint-config-expo dependency requires Node >=22.13.0. Check the latest workflow run before marking the remaining checks passed.

## Known limitations
- No native Android Gradle build or emulator/device test is confirmed.
- No SQLite schema/repository, onboarding persistence, authentication, AI runtime, audio capture, model pack manager or real learning flows are implemented.
- CI Android bundle export does not replace a native debug APK build.
- `npm ci` reported 17 audit findings (12 moderate, 5 high); inspect dependency paths before changing Expo/React Native versions or applying automatic fixes.

## Next task
1. Confirm the new CI run passes ESLint and Android bundle export; fix any diagnostics without weakening lint rules.
2. Review the npm audit findings and determine whether they affect production dependencies or only tooling; avoid breaking upgrades.
3. Generate/build the native Android debug app and run emulator/device smoke tests for root redirect, five tabs, safe areas, theme, Android back behaviour and accessibility.
4. Update status and this handoff with actual evidence. Start Milestone 2 only after Milestone 1 is verified.
