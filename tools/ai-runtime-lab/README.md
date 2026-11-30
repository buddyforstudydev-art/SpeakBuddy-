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
- A model asset state machine with explicit planned, downloading, downloaded-unverified, verified, failed and removing states.
- A dedicated local SQLite database with schema versioning and transactional state changes.
- A registry API that cannot mark an asset verified from caller-provided digest data; it uses the Android native file-measurement module.
- A native SHA-256 measurement module restricted to the app's private internal files, cache and no-backup directories.
- A synthetic native integrity self-test screen and a local asset registry screen.
- Node tests for RAM-tier classification, manifest validation, integrity rules and asset state transitions.

**Not implemented**
- Persistent registry migration tests against a real Android SQLite runtime.
- Model downloads, resumable transfer, atomic installation or model loading.
- VAD inference, Whisper transcription, tutor LLM inference or TTS playback.
- Battery/thermal measurement or sustained-load testing.
- Any production learner workflow.

The manifest intentionally leaves exact artifact versions, filenames, byte sizes, SHA-256 digests and download URLs unset until distributable model files are selected and reviewed. Licence review remains open at artifact/voice level; the install API requires explicit approval and redistribution permission. The native modules and SQLite database are source code only until Android Prebuild, Gradle compilation and on-device checks pass.

See docs/MODEL_PACK_AND_ASSET_INTEGRITY.md for the manifest, registry, database and verification contract.

## Run source checks

From the repository root:

```powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo doctor
```

## Run on Android

```powershell
cd tools/ai-runtime-lab
npx expo run:android
```

Use an Android development build. Expo Go cannot load the local native modules. The first native build requires the Android SDK, JDK and Android build tools to be installed on the machine.

After the app starts, open **Model decisions → Run local SHA-256 self-test**. Then open **View local asset registry** to inspect persisted install metadata. A passing self-test checks the hashing path for a synthetic fixture; it does not verify a real model or inference.

For subsequent launches:

```powershell
cd tools/ai-runtime-lab
npx expo start
```

## Project boundary

- This directory is a standalone Expo project nested in the repository.
- Its node_modules, Android build output and Metro cache are local to this app.
- Do not add its dependencies to the root SpeakBuddy application.
- Do not import lab modules from the production app.
- Device diagnostics, registry access and integrity self-test request no runtime permissions.
- The integrity module accepts only file URIs inside app-private internal directories; it does not read arbitrary user files.
- No model file is downloaded or loaded by the current implementation.

## Device-tier interpretation

- **Tier L:** total RAM up to and including 4 GiB.
- **Tier M candidate:** 5 GiB to below 8 GiB. This is a lab heuristic for the product specification's “around 6 GB” tier, not an approved compatibility boundary.
- **Tier H:** 8 GiB or more.
- **Unclassified:** values outside those bands, unavailable values or invalid measurements.

A tier suggestion is not a certification that every selected model will fit or run acceptably. Model fit must be measured with actual runtime memory, latency, thermal and accuracy tests on the device.

## Privacy

Device metadata is read locally. The hashing module reads only an explicitly supplied file path that resolves under app-private internal storage directories. The SQLite registry stores model installation metadata only, not learner or audio data. No network request or microphone access is used by these increments.
