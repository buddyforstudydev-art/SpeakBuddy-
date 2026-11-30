# AI Runtime Lab — implementation status

Updated: 2026-11-30
Location: tools/ai-runtime-lab/
Branch: feat/android-frontend-foundation

## Increment 1 — Android device diagnostics

**Source implementation added**
- Standalone Expo SDK 54 app shell, isolated from the production app entry point.
- Android-only local module speakbuddy-device-info.
- Read-only device information: manufacturer/brand/model, Android release/API, logical cores, supported ABIs, total/available RAM, low-RAM flag, app memory class and data-partition storage.
- Dashboard with diagnostic snapshot and model catalogue link.
- RAM-based provisional Tier L / Tier M candidate / Tier H / Unclassified recommendation.
- Documentation for collected fields, privacy and manual validation.

**Not yet verified**
- Dependency installation and Expo Doctor from this nested project.
- TypeScript typecheck and Metro bundle.
- Expo native autolinking for the nested module.
- Android Prebuild / Gradle build.
- Device diagnostics on an emulator or physical Android device.
- Accuracy of reported memory/storage values against Android Settings or ADB.

## Increment 2 — Model-pack manifest and asset-integrity core

**Source implementation added**
- Versioned schema v1 manifest for the selected Silero VAD, Whisper Base/Small, Qwen3-0.6B/1.7B, optional Gemma 3n E2B, Kokoro-82M and Piper voice choices.
- Stable IDs, categories, roles, target tiers and runtime notes.
- Exact model versions, filenames, byte sizes, SHA-256 digests and download URLs intentionally remain unset.
- Manifest validator rejects duplicate IDs, incomplete artifact metadata, malformed checksums and non-HTTPS download URLs.
- Pure local registry record creation and integrity gate.
- Registry only marks an asset verified when measured SHA-256 and file size match the expected values.
- Inference loading is blocked for unverified, failed or altered registry records.
- Model catalogue UI now reads the manifest rather than duplicating its model choices.
- Dedicated documentation at docs/MODEL_PACK_AND_ASSET_INTEGRITY.md.

**Not implemented in this increment**
- Local filesystem hashing adapter. The registry receives a measured digest from a future adapter; it does not read or hash a file itself.
- SQLite persistence for registry records.
- Model download, resume, atomic install, model loading or inference.
- Artifact/voice-specific license clearance.

## Verification state

No local install, Node test, TypeScript, Expo Doctor, Prebuild, Gradle build or physical-device run has been executed for these new changes in this session. The test suites are committed as source but must be run from the nested project.

## Commands

From the repository root:

```powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo doctor
```

Android build, once the Android SDK/JDK are configured:

```powershell
npx expo run:android
```

## Acceptance checklist

- [ ] npm install completes inside this directory.
- [ ] All Node test suites pass.
- [ ] TypeScript typecheck passes.
- [ ] Expo Doctor passes.
- [ ] Android Prebuild discovers SpeakBuddyDeviceInfoModule.
- [ ] Debug APK assembles with npx expo run:android.
- [ ] Dashboard reports the actual Android device and RAM/storage metadata.
- [ ] No permission prompt appears during device diagnostics.
- [ ] Reported device metadata is compared against Android Settings/ADB.
- [ ] Android file adapter calculates SHA-256 from actual local file contents.
- [ ] Registry persistence survives process restart.
- [ ] No model is loaded before integrity verification passes.

Do not mark this increment device-validated until the Android build and physical-device checks are completed. Do not claim model inference or download support until their native implementations are tested.
