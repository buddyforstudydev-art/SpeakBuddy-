# Model-pack manifest, integrity, install and local registry

Status: Manifest, readiness gate, Android hashing adapter, SQLite registry and guarded installer are implemented in source. Runtime verification and device tests are pending.

## Purpose

The AI Runtime Lab must not download or load an arbitrary model file based only on a display name. Every distributable model artifact must be pinned to an exact version, filename, byte size, HTTPS source and SHA-256 digest. A local file remains unavailable to inference until its measured digest and byte size match the manifest.

## Manifest

Source: src/model-pack-manifest.mjs

The manifest is versioned with schemaVersion 1. Each pack has a stable ID, category, role, provider, variant, target device tiers, runtime note, product note, artifact metadata and licence review state.

The catalogue currently records:
- Silero VAD.
- Quantized Whisper Base for Tier L / Tier M and Whisper Small for Tier H.
- Qwen3-0.6B Q4 for Tier L and Qwen3-1.7B Q4 for Tier M / Tier H.
- Optional Gemma 3n E2B comparator.
- Kokoro-82M and a Piper English-voice fallback.

The model choices reflect the current SpeakBuddy product specification. They do not certify that a particular file, quantization, voice, runtime, model licence or redistribution package has been approved.

Exact model versions, filenames, byte sizes, SHA-256 digests and download URLs are intentionally null. The validator rejects partial download metadata. All five fields must be supplied together, the filename must be a safe basename without path traversal, and the URL must use HTTPS before a pack can be considered configured for download. Artifact download URLs and licence-reference URLs must not contain embedded username/password credentials; this matches the Android downloader's native preflight and rejects the URL before the UI can offer installation. Signed HTTPS URLs may still use query parameters. Licence metadata separately records an SPDX identifier or licence URL, redistribution permission and review status. Installation is blocked unless the exact artifact/voice licence review is approved and redistributionAllowed is explicitly true. Every current catalogue entry remains marked needs-artifact-review.

## Shared readiness gate

Source: src/model-pack-readiness.mjs

getModelPackReadiness is used by both the UI and the installer. It validates the manifest, finds the exact pack ID, and reports blockers when:
- exact artifact version, safe filename, byte size, SHA-256 digest or HTTPS URL are missing/invalid;
- the exact artifact/voice licence review is not approved; or
- redistributionAllowed is not explicitly true.

The checked-in catalogue currently blocks all packs. This is intentional. The UI displays the actual blockers and does not show an install action for a blocked pack. Even if a pack later passes metadata and licence review, the action remains disabled in web preview because model installation requires the Android native integrity module. The installer calls requireInstallableModelPack again; it does not trust UI visibility or button state as an authorization check.

## Install state machine

Source: src/asset-install-state.mjs

The install lifecycle is:
- planned → downloading
- downloading → downloaded-unverified
- downloaded-unverified → verified
- active/verified states may fail or enter removal where allowed by the transition table
- failed → planned is the explicit retry path
- removing → failed records an unsuccessful cleanup

The transition helper rejects skipped verification and reverse progress. The database additionally requires a failure reason when entering failed state. Only verifyInstallRecord can commit verified state.

## Local SQLite registry

Source: src/asset-registry-database.ts

Database file: speakbuddy-runtime-lab.db

Schema version 1 is tracked with PRAGMA user_version. The database enables WAL mode and foreign keys. It stores:
- pack ID and exact model version;
- target filename and app-private file URI;
- expected SHA-256 and byte size;
- measured SHA-256 and byte size;
- lifecycle state and failure reason;
- created/updated timestamps.

A composite pack/version primary key prevents duplicate records for the same exact artifact. Registry writes and transitions use exclusive SQLite transactions. The database is separate from the production learner database.

createInstallRecord reads exact artifact metadata from the shared readiness helper. It refuses to create an install record while artifact metadata or licence approval are incomplete.

## Guarded download and installation

Source: src/model-pack-installer.ts

installModelPack re-runs the shared readiness check, creates or recovers the SQLite install record, then:
1. Creates an app-private model directory under Expo document storage.
2. Checks available internal storage against the pinned byte size and downloads to a same-directory part file.
3. Requires the completed file's byte size to equal the pinned manifest size.
4. Renames the completed part file to its final model filename.
5. Moves the registry state to downloaded-unverified.
6. Calls verifyInstallRecord, which asks the Android native module to compute SHA-256 from the final local file.
7. Returns an install record only after the database has committed verified state.

On failure, the installer removes non-verified partial/final files and records the failure. A same-pack in-process request reuses the currently active install promise. Interrupted states can be returned to planned through the explicit failed retry transition.

The Android transfer implementation is resumable across retries when the model host supports HTTP Range. Source: modules/speakbuddy-model-downloader.

The native downloader:
- Requires HTTPS and manually checks every redirect remains HTTPS.
- Stores partial data in the pack-specific app-private .part file.
- Sends Range: bytes=<saved-offset>- when a partial file exists.
- Accepts HTTP 206 only when Content-Range begins at the saved offset and declares the pinned total size.
- If the server ignores Range and responds with HTTP 200, truncates the partial file and restarts from byte zero.
- On HTTP 416, resets and retries once from byte zero.
- Streams in bounded 64 KiB chunks, emits progress events and syncs the file descriptor.
- Rejects a transfer that exceeds the pinned size. An incomplete transfer retains the partial file so a later retry can continue.
- Returns immediately without a network request when the .part file already has the exact pinned size; the installer still promotes it and runs the independent native SHA-256 gate.

The catalogue displays percentage and resume offset through native progress events. The installer preserves only partial files whose sizes are within the expected bounds. On the next attempt, it checks free space only for the remaining bytes.

This is resumable foreground transfer, not Android background scheduling. Pause/cancel controls, persistent WorkManager tasks and network policy settings are not implemented. Range handling, CDN redirects, HTTP 416 recovery and process-death resume remain unverified until tested against real hosts on Android.

The same-directory rename promotes a completed file; its behavior and failure cleanup must still be verified on Android. Do not describe it as a proven crash-safe atomic installer until that validation is complete.

removeInstalledModelPack transitions the record to removing, removes the final and partial files under the Runtime Lab model directory, then deletes the SQLite record. If file cleanup fails, the registry is moved to failed rather than silently deleting the record.

## Verification enforcement

Sources: modules/speakbuddy-asset-integrity, modules/speakbuddy-model-downloader and src/asset-registry-database.ts

The Android module measures a caller-supplied file URI asynchronously. It accepts only file:// URIs whose canonical paths are children of Expo's persistentFilesDirectory, Expo's cacheDirectory, Android filesDir or noBackupFilesDir. It rejects arbitrary external paths, missing/empty/unreadable files, and a file that changes size or modification time during measurement.

SHA-256 is calculated from the bytes read from the local file in 64 KiB chunks. The module returns only the digest and measured byte count. It does not upload content, read user-selected files or request storage permission.

The database API does not accept a caller-provided digest to mark an asset verified. verifyInstallRecord reads the actual local file through the native module, compares its digest and byte count with the manifest-pinned values and only then changes the database state to verified. A mismatch or read error moves the record to failed.

getVerifiedInstallForLoad re-measures a verified file immediately before a future loader uses it. It checks both manifest expectations and the previously stored measured values. A missing or changed file is demoted to failed and is not returned as loadable.

The Model decisions screen includes a synthetic native self-test. It writes a known fixture inside the app-private files directory, measures it using the same native code, compares the digest and byte count, and removes the temporary file in a finally block.

## Important implementation boundary

The native adapter, installer and SQLite registry are source code only until they pass Expo autolinking, Gradle compilation and on-device checks. The synthetic self-test proves only the local hashing path on the tested build. It does not prove the integrity of a model download, model compatibility, model loading or inference.

The source installer has not downloaded a model because all current packs intentionally fail readiness checks. No model inference is implemented. Resumable transfer and background downloading are not implemented. A future model runtime must call getVerifiedInstallForLoad immediately before mapping/loading a model file.

A failed or incomplete check must never fall back to a permissive load path. No model file may be loaded into an inference runtime before verification succeeds.

## Tests and checks

Run from tools/ai-runtime-lab:
- npm test — RAM/device tier, manifest schema, model readiness, asset integrity and install-state transition tests.
- npm run typecheck — TypeScript checks for the lab.
- npx expo-doctor — Expo configuration diagnostics.
- npx expo prebuild --platform android — generate the Android project and verify local module linking.
- npx expo run:android — build/install the development app, then open Model decisions → Run local SHA-256 self-test and View local asset registry.

After an exact artifact is approved, test successful download, Range resume after interrupted transfer and process restart, Range-ignored HTTP 200 restart, HTTP 416 recovery, malformed Content-Range rejection, HTTPS redirect policy, size mismatch, hash mismatch, same-directory rename, database persistence after force-stop/relaunch, removal and tamper rejection on Android.

Pure Node tests do not validate Android SQLite, native hashing, file-system rename semantics or model inference. The native self-test and registry persistence must be run on a built Android app.

## Next implementation steps

1. Run source tests, TypeScript, Expo Doctor and Android autolinking/Gradle checks.
2. Add resumable download and robust crash recovery only after the current one-shot installer is verified.
3. Pin exact distributable model artifacts and review their licences/voice rights.
4. Integrate one VAD runtime after the verified local-file path and selected Android runtime are ready.
