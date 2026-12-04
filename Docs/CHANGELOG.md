# SpeakBuddy Change History

All dates use the project team's local working date. This file records material source and documentation changes; commit history remains the authoritative code history.

## 2026-12-04

### Content validation infrastructure — CONTENT-01

- Added a branch-specific task and acceptance criteria for domain-level validation of vocabulary, grammar, lessons, exercises, phrases, speaking tasks, assessments, conversation scenarios and dialogues.
- Documented source-rights validation, versioned pack manifests, pack preflight and end-to-end pack-validation orchestration.
- Recorded CI evidence for Expo Doctor, TypeScript, ESLint, configured regression suites, Android/web exports, Expo Prebuild and native audio-module autolinking on source head `67fc44093369814bfedadd152a0598aec3174d95`.
- Recorded that Gradle APK assembly and artifact upload were still pending at the time of the update.
- Explicitly preserved the distinction between `ready_for_pack_build` and release, download or installation.
- The Educational Content Library Specification remains Version 0.1, proposed for review and approval. No proposed content count, schema decision, licensing assumption or publishing policy was silently approved.

### Documentation synchronization

- Added a documentation index and this change history because neither file existed on the audited feature branch.
- Updated implementation status, the active branch checklist, roadmap backlog and AI handoff to include CONTENT-01 and its verification boundary.
- Kept Android Studio, emulator, physical-device, TalkBack, SQLite restart and Tier L/Tier M capture work in the deferred-work log.
