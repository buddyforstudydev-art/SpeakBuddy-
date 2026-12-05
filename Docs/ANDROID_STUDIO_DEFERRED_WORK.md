# SpeakBuddy — Android Studio and device-only deferred work log

**Updated:** 5 December 2026
**Branch:** feat/android-frontend-foundation
**Purpose:** Keep Android Studio, emulator and physical-device acceptance tasks out of the active source-development queue. Source implementation, automated tests and GitHub CI continue independently.

## Current build available for later device testing

- Latest completed workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47493791899
- Result: SUCCESS (TypeScript, ESLint, regression suites, Android/web exports, Expo Prebuild, native autolinking, Gradle APK assembly and artifact upload).
- Artifact: `speakbuddy-android-debug` (artifact ID `15922187349`, 58,903,649 bytes).
- Code commit: `104f9e6441f9edefd3f5bcc5dd192dc6efc9549b` (FE-21 implementation; the subsequent FE-21 UI assertion and FE-22 source are undergoing separate validation).
- Artifact archive digest: `sha256:b9b1424125850a72d514a7ed5800eddb28b62210880dc07d2ebf510bea575383`.
- Artifact expiry: 12 December 2026.
- Earlier FE-17 artifact from workflow 47482054920 remains available separately until its own expiry.
- Application ID: com.speakbuddy.app.
- CI build and artifact upload are verified. Local installation, cold launch and real-device behavior are not.
- Execution instructions: Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md.

## Deferred Android Studio / SDK / emulator / physical-device tasks

| ID | Task | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-01 | Install APK, cold launch and smoke-test all learner routes | ADB + emulator or physical Android | DEFERRED | Device/API, tested commit, installation, launch and route defects |
| AND-02 | Review light/dark appearance on actual Android surfaces | Emulator or physical Android | DEFERRED | Route screenshots, theme and visual defects |
| AND-03 | Validate 200% font scale and display-size scaling | Emulator or physical Android | DEFERRED | System scale and overflow/clipping defects |
| AND-04 | Validate TalkBack names, roles, states, announcements and focus order | Android + TalkBack | DEFERRED | Route/control, announced text and expected/actual behavior |
| AND-05 | Validate keyboard overlap, Back behavior, safe areas and reduced motion | Emulator or physical Android | DEFERRED | Route, system preferences and reproduction steps |
| AND-06 | Run isolated SQLite persistence QA and force-stop/relaunch | Android development build + ADB | DEFERRED | Synthetic QA checkpoint before/after restart; never use learner DB |
| AND-07 | Test migration recovery, corrupt DB, low storage, airplane mode and lifecycle interruption | Android emulator/device | DEFERRED | Reproduction, recovery result and redacted logs |
| AND-08 | Test microphone permission denial, background stop and cleanup in dev-only capture spike | Android development build | DEFERRED | Permission/lifecycle outcome and numeric metadata only |
| AND-09 | Measure 16 kHz mono PCM on Tier L and Tier M devices; capture evidence for the supported-device matrix | Two physical Android devices | DEFERRED | Model/API/RAM, sample rate, channels, encoding, frame count, duration and stop reason |
| AND-10 | Compare Runtime Lab device diagnostics with Android Settings/ADB | Runtime Lab Android build + physical device | DEFERRED | Model/API/RAM/storage comparison without personal identifiers |
| AND-11 | Run Runtime Lab SHA-256 self-test and persistent registry restart check | Runtime Lab Android build | DEFERRED | Expected/measured digest, byte count and registry after restart |
| AND-12 | Test downloader Range resume, redirects, 200 reset, 206 Content-Range, 416 recovery and interruption | Runtime Lab Android build + controlled HTTPS host | DEFERRED | Headers, offsets, byte sizes and final hash |
| AND-13 | Test tampered-file rejection and model-removal ordering | Runtime Lab Android build | DEFERRED | Hash mismatch blocked, file cleanup and registry result |
| AND-14 | Inspect network traffic during normal learner flows for audio/transcript leakage | Emulator/device + local inspection tooling | DEFERRED | Redacted request inventory; never capture real speech |

## Separate product, policy and licensing decisions

These are not Android Studio tasks, and device testing alone cannot close them:

- Approve minimum Android API/device/RAM support matrix using measured hardware results.
- Finalize age eligibility, child privacy and consent policy.
- Pin exact model/voice versions, filenames, byte sizes, SHA-256 values and HTTPS sources.
- Complete artifact/voice redistribution and licensing review.
- Approve curriculum content, assessment rubric, scoring/confidence rules, vocabulary interval policy and mastery rules.
- Approve data retention, deletion and export semantics.

Track these in Docs/ROADMAP_BACKLOG.md and the authoritative product specifications. Keep model installs disabled until exact artifact metadata and licensing are approved.

## Working rule

The active development queue must not pause for AND-01 through AND-14. Continue source code, pure domain rules where the specification is sufficiently defined, tests, typecheck, lint, Expo exports and CI. Do not mark any deferred item tested until real device evidence is recorded. When Android Studio or hardware becomes available, execute this list using Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md.