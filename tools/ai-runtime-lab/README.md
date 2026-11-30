# SpeakBuddy AI Runtime Lab

An isolated Android-first Expo application for evaluating the on-device AI stack selected for SpeakBuddy. This app lives inside the main repository but has its own package manifest, Expo configuration, routes and native modules. It does not change the production app entry point or learner database.

## Current scope

**Implemented in source**
- Android device diagnostics from a local Expo native module.
- RAM, available RAM, Android version/API level, CPU logical core count, supported ABIs, Android low-RAM flag and data-partition storage.
- A provisional device-tier recommendation based on the agreed Tier L/M/H bands.
- A versioned model-pack manifest for the selected VAD, STT, LLM and TTS choices.
- Manifest validation that blocks partial artifact metadata and non-HTTPS download sources.
- A local asset-registry gate that blocks model loading until measured SHA-256 and byte size match the pinned values.
- An Android native SHA-256 file measurement module restricted to the app's private internal files, cache and no-backup directories.
- A synthetic native integrity self-test screen. It creates a temporary test file inside app-private storage and deletes it after measurement.
- Node tests for RAM-tier classification, manifest validation and registry integrity decisions.

**Not implemented**
- Persistent registry storage.
- Model downloads, resumable transfer, atomic installation or model loading.
- VAD inference, Whisper transcription, tutor LLM inference or TTS playback.
- Battery/thermal measurement or sustained-load testing.
- Any production learner workflow.

The manifest intentionally leaves exact artifact versions, filenames, byte sizes, SHA-256 digests and download URLs unset until the distributable model files are selected and reviewed. License review remains open at artifact/voice level. The native hashing module is source code only until Android Prebuild, Gradle and on-device self-test pass.

See docs/MODEL_PACK_AND_ASSET_INTEGRITY.md for the manifest and registry contract.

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

After the app starts, open Model decisions → Run local SHA-256 self-test. A passing result checks the native file measurement code against a small fixed test fixture. It does not verify a real model or inference.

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
- Device diagnostics and the integrity self-test request no runtime permissions.
- The integrity module accepts only file URIs inside app-private internal directories; it does not read arbitrary user files.
- No model file is downloaded or loaded by the current implementation.

## Device-tier interpretation

- **Tier L:** total RAM up to and including 4 GiB.
- **Tier M candidate:** 5 GiB to below 8 GiB. This is a lab heuristic for the product specification's “around 6 GB” tier, not an approved compatibility boundary.
- **Tier H:** 8 GiB or more.
- **Unclassified:** values outside those bands, unavailable values or invalid measurements.

A tier suggestion is not a certification that every selected model will fit or run acceptably. Model fit must be measured with actual runtime memory, latency, thermal and accuracy tests on the device.

## Privacy

Device metadata is read locally. The hashing module reads only an explicitly supplied file path that resolves under the app-private internal storage directories. It performs no network requests and requests no storage or microphone permission. Its self-test uses synthetic bytes only and deletes the temporary file after use.
