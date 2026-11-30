# SpeakBuddy AI Runtime Lab

An isolated Android-first Expo application for evaluating the on-device AI stack selected for SpeakBuddy. This app lives inside the main repository but has its own package manifest, Expo configuration, routes and native modules. It does not change the production app entry point or learner database.

## Current scope

**Implemented in source**
- Android device diagnostics from a local Expo native module.
- RAM, available RAM, Android version/API level, CPU logical core count, supported ABIs, Android low-RAM flag and data-partition storage.
- A provisional device-tier recommendation based on the agreed Tier L/M/H bands.
- A versioned model-pack manifest covering the selected VAD, STT, LLM and TTS model families and tier variants.
- Manifest validation that blocks partial artifact metadata and non-HTTPS download sources.
- A local asset-registry core that blocks model loading until measured SHA-256 and byte size match the pinned manifest values.
- Node tests for RAM-tier classification, manifest validation and asset-integrity decisions.

**Not implemented**
- Native file hashing from the local filesystem.
- Persistent registry storage, model downloads, resumable transfer or atomic installation.
- VAD inference, Whisper transcription, tutor LLM inference or TTS playback.
- Battery/thermal measurement or sustained-load testing.
- Any production learner workflow.

The manifest intentionally leaves exact artifact versions, filenames, byte sizes, SHA-256 digests and download URLs unset until the distributable model files are selected and reviewed. License review remains open at artifact/voice level. The UI must show a capability as unavailable until a real native runtime is integrated. Never present simulated model output or invented benchmark data.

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

Use an Android development build. Expo Go cannot load the local speakbuddy-device-info native module. The first native build requires the Android SDK, JDK and Android build tools to be installed on the machine.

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
- No microphone permission is declared or requested by the device-diagnostics increment.
- No model file is downloaded or loaded by the manifest/registry increment.

## Device-tier interpretation

- **Tier L:** total RAM up to and including 4 GiB.
- **Tier M candidate:** 5 GiB to below 8 GiB. This is a lab heuristic for the product specification's “around 6 GB” tier, not an approved compatibility boundary.
- **Tier H:** 8 GiB or more.
- **Unclassified:** values outside those bands, unavailable values or invalid measurements.

A tier suggestion is not a certification that every selected model will fit or run acceptably. Model fit must be measured with actual runtime memory, latency, thermal and accuracy tests on the device.

## Privacy

Device information is read locally on the Android device. The diagnostics module requests no permissions, performs no network requests, does not read personal files, and does not access the microphone. The current model-pack manifest and pure registry core do not transmit or persist learner data.
