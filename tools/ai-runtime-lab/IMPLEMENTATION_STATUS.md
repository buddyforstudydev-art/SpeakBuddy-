# AI Runtime Lab — implementation status

Updated: 9 December 2026
Location: tools/ai-runtime-lab/
Branch: feat/android-frontend-foundation

## Source implementation

Increments 1–6 are implemented in source: Android device diagnostics, versioned model-pack manifest/readiness, app-private SHA-256 measurement, persistent SQLite asset registry, guarded installation/removal and resumable Android HTTP Range downloading.

The Runtime Lab is isolated from the production learner app and uses its own Expo configuration, database and native modules. Do not import Lab modules into the learner app.

## Current product and security gates

- No model artifact is currently downloadable. Exact version, filename, byte size, SHA-256, HTTPS source and redistribution approval are intentionally unset.
- The manifest readiness gate must remain closed until the exact artifact/voice licence and redistribution rights are approved.
- VAD, STT, tutor LLM, TTS and pronunciation inference are not integrated.
- A successful build does not prove downloader resume semantics, database restart, memory use, thermal behavior, model accuracy or physical device compatibility.

## Automated source/build verification

The independent workflow is .github/workflows/ai-runtime-lab.yml. On changes under tools/ai-runtime-lab it runs:

1. Node test suites.
2. TypeScript typecheck.
3. Expo Doctor.
4. Android Expo-module autolinking checks for all three local modules.
5. Expo Prebuild.
6. Android Gradle debug APK assembly.

Use the latest SpeakBuddy AI Runtime Lab workflow run on this branch for current evidence. The previously successful run 46476536829 validated an older baseline commit a53ddc8e83622789e0883c609ac86be26e1cb76a and must not be treated as verification of later Runtime Lab changes.

## Device-only acceptance — deferred

These tasks are kept separate in Docs/ANDROID_STUDIO_DEFERRED_WORK.md:

- Compare device diagnostics with Android Settings/ADB.
- Run native app-private SHA-256 self-test and verify registry persistence after force-stop/relaunch.
- Exercise HTTP Range resume, redirects, 416 recovery, interruption and cleanup against a controlled host.
- Verify tamper rejection and model removal on Android.
- Measure memory, battery, thermal, latency and model quality on representative devices.

## Commands

From the repository root:

```powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo-doctor
```

For native execution, use an Android development build, not Expo Go:

```powershell
npx expo run:android
```

Do not mark runtime behavior as validated until the corresponding device evidence has been recorded. Do not claim that a model downloads or runs until an exact approved artifact has been installed and measured.

## Security hardening increment 7 — manifest URL credential parity

**Status: IMPLEMENTED — NOT VERIFIED (CI pending)**

- Manifest preflight now rejects HTTPS artifact and licence URLs containing embedded username/password credentials.
- The shared validator is used by the model readiness gate, so invalid URLs are blocked before the UI exposes installation and before the installer is invoked.
- Query parameters remain supported for signed HTTPS delivery URLs; no artifact source or redistribution approval has been added.
- The Android native downloader's existing HTTPS/user-info check remains defence in depth.
- Regression tests cover both validator errors and the shared readiness/install-action gate.
- This increment does not change the closed artifact/licence readiness gate, production learner app, content schema or model catalogue decisions.
