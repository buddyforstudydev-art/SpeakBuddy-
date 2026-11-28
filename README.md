# SpeakBuddy

Android-first, offline-first spoken-English learning application.

## Current implementation state

The active implementation branch is feat/android-frontend-foundation. The repository now contains an Expo / React Native TypeScript application shell and the five learner tabs defined by Docs/UI-UX-Instructions.md:

- Learn
- Practice
- Words
- Progress
- Me

Only the Learn route contains starter presentation content. The other tabs are explicit placeholders; no AI, assessment, learner persistence or backend workflow is claimed as implemented.

## Requirements

- Node.js LTS compatible with the pinned Expo SDK.
- Android Studio and Android SDK for local Android builds.
- A physical Android device or emulator for smoke testing.

## Getting started

1. Install dependencies: npm install
2. Start Metro: npm start
3. Run on Android: npm run android
4. Check types: npm run typecheck
5. Lint: npm run lint

Use an Expo development build for future native AI modules. Expo Go is not the target runtime for native speech/model integration.

## Product and engineering source of truth

Read Docs/AI_HANDOFF.md and Docs/IMPLEMENTATION_STATUS.md first, then follow Docs/Product & Engineering Documentation Pack.md and Docs/UI-UX-Instructions.md. The parent product pack remains authoritative for MVP scope, privacy and architecture. Proposed or assumed capabilities must not be treated as approved requirements.

## Privacy and architecture constraints

- Core AI inference is intended to run on-device.
- Learner audio must not be uploaded.
- The MVP is local-first; SQLite is the intended source of truth.
- No mandatory account, cloud AI or cloud sync is introduced by the foundation.
- Admin, iOS parity and Phase 2/3 experiences are outside this milestone.
