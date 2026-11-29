# SpeakBuddy

Android-first, offline-first spoken-English learning application.

## Current implementation state

The active implementation branch is feat/android-frontend-foundation. The repository contains an Expo / React Native TypeScript application shell and the five accepted learner tabs:

- Learn
- Practice
- Words
- Progress
- Me

The first-run welcome, privacy notice and five-answer onboarding are implemented with local SQLite draft persistence. A diagnostic briefing is present, but the offline speech engine and scoring pipeline are not connected; the app does not yet run the spoken assessment or assign a placement level.

The Learn route contains starter presentation content. Practice, Words, Progress and Me remain explicit placeholders. No AI, lesson progression, vocabulary review, model-pack download or backend workflow is claimed as implemented.

## Requirements

- Node.js LTS compatible with the pinned Expo SDK.
- Android Studio and Android SDK for local native builds.
- A physical Android device or emulator for runtime and accessibility smoke tests.

## Getting started

1. Install dependencies: npm install
2. Start Metro: npm start
3. Run on Android: npm run android
4. Check types: npm run typecheck
5. Lint: npm run lint
6. Onboarding domain tests: npm run test:onboarding

Use an Expo development build for native AI modules. Expo Go is not the target runtime for native speech/model integration.

## Product and engineering source of truth

Read Docs/AI_HANDOFF.md and Docs/IMPLEMENTATION_STATUS.md first, then follow Docs/Product & Engineering Documentation Pack.md and the companion specifications. The parent product pack remains authoritative for MVP scope, privacy and architecture. Proposed or assumed capabilities must not be treated as approved requirements.

## Privacy and architecture constraints

- Core AI inference is intended to run on-device.
- Learner audio must not be uploaded.
- The MVP is local-first; SQLite is the intended source of truth.
- No mandatory account, cloud AI or cloud sync is introduced by the current implementation.
- SQLCipher/encryption-at-rest is not enabled or claimed.
- Admin, iOS parity and Phase 2/3 experiences are outside the current MVP work.
