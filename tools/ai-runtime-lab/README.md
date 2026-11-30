# SpeakBuddy AI Runtime Lab

An isolated Android-first Expo application for evaluating the on-device AI stack selected for SpeakBuddy. This app lives inside the main repository but has its own package manifest, Expo configuration, routes and native modules. It does not change the production app entry point or learner database.

## Current scope

**Implemented in source**
- Android device diagnostics from a local Expo native module.
- RAM, available RAM, Android version/API level, CPU logical core count, supported ABIs, Android low-RAM flag and data-partition storage.
- A provisional device-tier recommendation based on the agreed Tier L/M/H bands.
- A versioned model-pack manifest for the selected VAD, STT, LLM and TTS choices.
- Manifest validation that blocks partial artifact metadata, non-HTTPS sources and unsafe filenames.
- Artifact-specific licence metadata; installation is blocked until the exact model/voice licence approves redistribution.
- A single model-readiness API shared by the catalogue UI and installer.
- A model asset state machine with explicit planned, downloading, downloaded-unverified, verified, failed and removing states.
- A dedicated local SQLite database with schema versioning and transactional state changes.
- A registry API that cannot mark an asset verified from caller-provided digest data; it uses the Android native file-measurement module.
- An Android-only SHA-256 measurement module restricted to the app's private internal files, cache and no-backup directories.
- An Android-only resumable HTTP Range downloader with HTTPS redirect checks, Content-Range validation, bounded streaming, retry-safe partial files and progress events.
- A synthetic native integrity self-test screen and a local asset registry screen.
- A guarded resumable model-pack installer: downloads into a same-directory part file, resumes valid partial bytes on retry/relaunch, checks byte size, renames to the final filename, and asks native code to hash the final file before SQLite records it as verified.
- Model catalogue download progress UI with percentage and resumed-byte offset.
- A model removal path that enters the removing state, deletes app-private model/partial files, then deletes the registry row.
- Catalogue install actions appear only when exact artifact metadata and redistribution approval pass the shared readiness check.
- Node tests for RAM-tier classification, manifest validation, install readiness, integrity rules and asset state transitions.

**Not implemented or not yet verified**
- No model artifact is currently downloadable: all manifest entries still lack exact version, filename, byte size, SHA-256 and URL metadata, and all licence reviews remain pending.
- Runtime verification of Range resume behavior, redirect handling, same-directory rename, partial-file retention/cleanup and removal on Android.
- Background downloads, pause/cancel controls and process-independent transfer scheduling.
- Persistent SQLite migration tests on a real Android runtime or after force-stop/relaunch.
- VAD inference, Whisper transcription, tutor LLM inference or TTS playback.
- Battery/thermal measurement or sustained-load testing.
- Any production learner workflow.

The installer is source code, not evidence that a model has already been downloaded or tested. It refuses every current model pack until both exact artifact metadata and artifact/voice redistribution approval are complete. The native modules and SQLite database remain unverified until Android Prebuild, Gradle compilation and on-device checks pass.

See docs/MODEL_PACK_AND_ASSET_INTEGRITY.md for the manifest, readiness rules, installer, registry and verification contract.

## Run source checks

From the repository root:

\`\`\`powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo-doctor
\`\`\`

## Run on Android

\`\`\`powershell
cd tools/ai-runtime-lab
npx expo run:android
\`\`\`

Use an Android development build. Expo Go cannot load the local native modules. The first native build requires the Android SDK, JDK and Android build tools to be installed on the machine.

After the app starts:
1. Open **Model decisions → Run local SHA-256 self-test**.
2. Open **View local asset registry** to inspect persisted install metadata.
3. Review each model card's install blockers. No install action should appear until that model's exact artifact metadata and redistribution approval are complete.
4. Once a pack is approved, its **Install locally** action runs the guarded resumable download and native verification flow. If a transfer is interrupted, retrying the same pack resumes from the retained partial file when the server honors HTTP Range.

A passing synthetic self-test checks the local hashing path; it does not verify a real model or inference.

For subsequent launches:

\`\`\`powershell
cd tools/ai-runtime-lab
npx expo start
\`\`\`

## Project boundary

- This directory is a standalone Expo project nested in the repository.
- Its node_modules, Android build output and Metro cache are local to this app.
- Do not add its dependencies to the root SpeakBuddy application.
- Do not import lab modules from the production app.
- Device diagnostics, registry access and integrity self-test request no runtime permissions.
- The integrity module accepts only file URIs inside app-private internal directories; it does not read arbitrary user files.
- Model downloads, when a pack is approved, are static model assets only. Learner speech, raw audio and learner records are not uploaded by the installer.

## Device-tier interpretation

- **Tier L:** total RAM up to and including 4 GiB.
- **Tier M candidate:** 5 GiB to below 8 GiB. This is a lab heuristic for the product specification's “around 6 GB” tier, not an approved compatibility boundary.
- **Tier H:** 8 GiB or more.
- **Unclassified:** values outside those bands, unavailable values or invalid measurements.

A tier suggestion is not a certification that every selected model will fit or run acceptably. Model fit must be measured with actual runtime memory, latency, thermal and accuracy tests on the device.

## Privacy

Device metadata is read locally. The hashing module reads only an explicitly supplied file path that resolves under app-private internal storage directories. The SQLite registry stores model installation metadata only, not learner or audio data. The guarded installer downloads only the approved static model artifact from its pinned HTTPS URL; it does not upload learner data or audio.
