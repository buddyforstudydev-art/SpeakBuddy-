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

## Increment 2 — Model-pack manifest and asset-integrity core

**Source implementation added**
- Versioned schema v1 manifest for Silero VAD, Whisper Base/Small, Qwen3-0.6B/1.7B, optional Gemma 3n E2B, Kokoro-82M and Piper English-voice fallback.
- Stable IDs, categories, roles, target tiers and runtime notes.
- Exact model versions, filenames, byte sizes, SHA-256 digests and download URLs intentionally remain unset.
- Manifest validator rejects duplicate IDs, incomplete artifact metadata, malformed checksums, non-HTTPS URLs and unsafe filenames.
- Licence metadata records the identified licence, review status and redistribution permission; install creation is blocked until redistribution is explicitly approved.
- Pure registry integrity gate blocks loading until measured SHA-256 and byte size match expected values.
- Model catalogue UI reads the manifest instead of duplicating model choices.

## Increment 3 — Android app-private file hashing adapter

**Source implementation added**
- Android-only Expo module speakbuddy-asset-integrity.
- Async SHA-256 measurement in bounded 64 KiB chunks.
- Restricts file URIs to app-private files, cache and no-backup directories after canonical-path resolution.
- Rejects external paths, non-file URIs, missing/empty/unreadable files and files that change during measurement.
- Returns only the computed SHA-256 and measured byte count.
- Synthetic native self-test creates a known fixture in app-private storage, measures it and deletes it.
- Model catalogue links to the self-test screen.
- No Android permission or network capability added to the hashing module.

## Increment 4 — Persistent model asset registry

**Source implementation added**
- Expo SQLite dependency pinned to the SDK 54 compatible version.
- Separate database file: speakbuddy-runtime-lab.db.
- SQLite schema version 1 and PRAGMA user_version migration.
- WAL mode and exclusive transactions for registry state changes.
- Composite pack/version key, expected and measured integrity metadata, lifecycle state, failure reason and timestamps.
- Install lifecycle: planned → downloading → downloaded-unverified → verified, with failed/removing paths and an explicit failed → planned retry.
- Only the dedicated verifyInstallRecord operation can commit verified state, after the native Android module measures the actual app-private file.
- getVerifiedInstallForLoad re-hashes the file before returning an install to a future model loader; a mismatch or missing file marks the record failed.
- Record deletion is blocked unless the record is already in removing state.
- Local registry UI to inspect persisted model installation records.
- Pure Node tests cover legal and illegal lifecycle transitions.

## Increment 5 — Model readiness and guarded install/remove flow

**Source implementation added**
- Pure model-pack-readiness module used by both the catalogue and database installer gate.
- Explicit blocker reporting for incomplete artifact metadata and missing artifact/voice redistribution approval.
- Readiness tests cover current blocked catalogue entries, unknown pack IDs, complete approved metadata and invalid filenames.
- installModelPack uses the shared readiness guard, so no unapproved/unpinned model can download.
- Checks available internal storage against the pinned artifact size before starting.
- Download goes to a same-directory part file under app-private document storage.
- Completed transfer must have the exact manifest byte size; the temporary file is then renamed to the final filename.
- SQLite moves to downloaded-unverified and calls native file hashing on the final file. Only the database verification operation can commit verified.
- Failure cleanup removes partial/final files for any non-verified install and records the failure.
- In-process duplicate install requests for the same pack reuse the active promise.
- Existing interrupted install states are recovered through the failed → planned retry path.
- removeInstalledModelPack transitions through removing, removes the app-private file and partial sibling, then deletes the database row.
- Model catalogue displays actual install blockers and shows Install locally only when readiness passes and Android native integrity support is available.
- Web preview labels eligible packs as Android build required and disables the install action.
- Local asset registry screen exposes model removal.

**Not implemented or not yet verified**
- No current model pack can install. Exact artifact metadata and redistribution approvals remain intentionally unset.
- Resumable transfer, background downloads and pause/resume.
- Atomic replacement semantics beyond the same-directory file rename; Android behavior must be validated.
- Runtime tests for download failure cleanup, file tamper rejection, removal and SQLite persistence.
- VAD, STT, LLM or TTS inference.

## Verification state

No local install, Node test, TypeScript, Expo Doctor, Prebuild, Gradle build or physical-device run has been executed for the new Runtime Lab changes in this session. Test suites, SQLite migrations, installer and native self-tests are committed as source but still require execution.

The native modules, installer and SQLite database must not be considered validated until the Android build and device checks pass.

## Commands

From the repository root:

\`\`\`powershell
cd tools/ai-runtime-lab
npm install
npm test
npm run typecheck
npx expo-doctor
\`\`\`

Android build, once the Android SDK/JDK are configured:

\`\`\`powershell
npx expo run:android
\`\`\`

## Acceptance checklist

- [ ] npm install completes inside this directory.
- [ ] All Node test suites pass.
- [ ] TypeScript typecheck passes.
- [ ] Expo Doctor passes.
- [ ] The Expo SDK autolinking resolver lists SpeakBuddyDeviceInfoModule and SpeakBuddyAssetIntegrityModule.
- [ ] Android Prebuild discovers both local modules.
- [ ] Debug APK assembles with npx expo run:android.
- [ ] Dashboard reports the actual Android device and RAM/storage metadata.
- [ ] No permission prompt appears during device diagnostics or integrity self-test.
- [ ] Reported device metadata is compared against Android Settings/ADB.
- [ ] Native self-test displays matching expected/measured SHA-256 and byte count.
- [ ] SQLite schema initializes and lists registry records.
- [ ] A registry record survives Android force-stop/relaunch.
- [ ] Native verification blocks mismatched/modified local files.
- [ ] Failed transfers remove partial files and preserve a failure record.
- [ ] Model removal deletes the app-private file and then its registry row.
- [ ] Install action is unavailable outside the Android native development build.
- [ ] No model is loaded before integrity verification passes.

Do not mark these increments device-validated until the Android build and physical-device checks are completed. Do not claim model inference or downloads are working until actual approved artifacts are installed and tested.
