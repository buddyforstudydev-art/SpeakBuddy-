# SpeakBuddy AI Runtime Lab

An isolated Android-first Expo application for evaluating the on-device AI stack selected for SpeakBuddy. This app lives inside the main repository but has its own package manifest, Expo configuration, routes and native modules. It does not change the production app entry point or learner database.

## Current scope

**Implemented in this increment**
- Android device diagnostics from a local Expo native module.
- RAM, available RAM, Android version/API level, CPU logical core count, supported ABIs, Android low-RAM flag and data-partition storage.
- A provisional device-tier recommendation based on the agreed Tier L/M/H bands.
- A read-only model catalogue reflecting the current product choices.
- Unit tests for the RAM-tier classifier.

**Not implemented**
- VAD inference, Whisper transcription, tutor LLM inference or TTS playback.
- Model downloads, pack installation, benchmarking or accuracy measurement.
- Battery/thermal measurement or sustained-load testing.
- Any production learner workflow.

The UI must show a capability as unavailable until a real native runtime is integrated. Never present simulated model output or invented benchmark data.

## Run on Android

From the repository root:

```powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo doctor
npx expo run:android
```

Use an Android development build. Expo Go cannot load the local `speakbuddy-device-info` native module. The first native build requires the Android SDK, JDK and Android build tools to be installed on the machine.

For subsequent launches:

```powershell
cd tools/ai-runtime-lab
npx expo start
```

## Project boundary

- This directory is a standalone Expo project nested in the repository.
- Its `node_modules`, Android build output and Metro cache are local to this app.
- Do not add its dependencies to the root SpeakBuddy application.
- Do not import lab modules from the production app.
- No microphone permission is declared or requested by this diagnostics increment.

## Device-tier interpretation

- **Tier L:** total RAM up to and including 4 GiB.
- **Tier M candidate:** 5 GiB to below 8 GiB. This is a lab heuristic for the product specification's “around 6 GB” tier, not an approved compatibility boundary.
- **Tier H:** 8 GiB or more.
- **Unclassified:** values outside those bands, unavailable values or invalid measurements.

A tier suggestion is not a certification that every selected model will fit or run acceptably. Model fit must be measured with actual runtime memory, latency, thermal and accuracy tests on the device.

## Privacy

Device information is read locally on the Android device. This module requests no permissions, performs no network requests, does not read personal files, and does not access the microphone. The lab currently does not persist or upload diagnostic results.
