# AI Runtime Lab — implementation status

Updated: 2026-11-30
Location: `tools/ai-runtime-lab/`
Branch: `feat/android-frontend-foundation`

## Increment 1 — Android device diagnostics

**Source implementation added**
- Standalone Expo SDK 54 app shell, isolated from the production app entry point.
- Android-only local module `speakbuddy-device-info`.
- Read-only device information: manufacturer/brand/model, Android release/API, logical cores, supported ABIs, total/available RAM, low-RAM flag, app memory class and data-partition storage.
- Dashboard with diagnostic snapshot and model catalogue link.
- RAM-based provisional Tier L / Tier M candidate / Tier H / Unclassified recommendation.
- Node tests for tier boundaries and byte formatting.
- Documentation for collected fields, privacy and manual validation.

**Not yet verified**
- Dependency installation and Expo Doctor from this nested project.
- TypeScript typecheck and Metro bundle.
- Expo native autolinking for the nested module.
- Android Prebuild / Gradle build.
- Device diagnostics on an emulator or physical Android device.
- Accuracy of reported memory/storage values against Android Settings or ADB.

No model runtime is integrated. Silero VAD, Whisper, Qwen3/Gemma and Kokoro/Piper remain catalogue decisions only.

## Acceptance checklist

- [ ] `npm install` completes inside this directory.
- [ ] `npm test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npx expo doctor` passes.
- [ ] Android Prebuild discovers `SpeakBuddyDeviceInfoModule`.
- [ ] Debug APK assembles with `npx expo run:android`.
- [ ] Dashboard reports the actual Android device and RAM/storage metadata.
- [ ] No permission prompt appears during device diagnostics.
- [ ] Reported device metadata is compared against Android Settings/ADB.

Do not mark this increment device-validated until the final five device checks are completed on real Android hardware.
