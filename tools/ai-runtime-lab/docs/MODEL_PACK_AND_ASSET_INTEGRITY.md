# Model-pack manifest, asset integrity and local registry

Status: Manifest, integrity gate, Android hashing adapter and SQLite registry are implemented in source. Runtime verification and durable-state device tests are pending.

## Purpose

The AI Runtime Lab must not download or load an arbitrary model file based only on a display name. Every distributable model artifact must be pinned to an exact version, filename, byte size, HTTPS source and SHA-256 digest. A local file remains unavailable to inference until its measured digest and byte size match the manifest.

## Manifest

Source: src/model-pack-manifest.mjs

The manifest is versioned with schemaVersion 1. Each pack has a stable ID, category, role, provider, variant, target device tiers, runtime note, product note, artifact metadata and license review state.

The catalogue currently records:
- Silero VAD.
- Quantized Whisper Base for Tier L / Tier M and Whisper Small for Tier H.
- Qwen3-0.6B Q4 for Tier L and Qwen3-1.7B Q4 for Tier M / Tier H.
- Optional Gemma 3n E2B comparator.
- Kokoro-82M and a Piper English-voice fallback.

The model choices reflect the current SpeakBuddy product specification. They do not certify that a particular file, quantization, voice, runtime, model license or redistribution package has been approved.

Exact model versions, filenames, byte sizes, SHA-256 digests and download URLs are intentionally null. The validator rejects partial download metadata. All five fields must be supplied together, the filename must be a safe basename without path traversal, and the URL must use HTTPS before a pack can be considered configured for download. Licence metadata separately records an SPDX identifier or licence URL, redistribution permission and review status. Installation is blocked unless the exact artifact/voice licence review is approved and redistributionAllowed is explicitly true. Every current catalogue entry remains marked needs-artifact-review.

## Install state machine

Source: src/asset-install-state.mjs

The install lifecycle is:

- planned → downloading
- downloading → downloaded-unverified
- downloaded-unverified → verified
- any active/verified state may fail or enter removal where allowed by the transition table
- failed → planned is the explicit retry path
- removing → failed records an unsuccessful cleanup

The transition helper rejects skipped verification and reverse progress. The database additionally requires a failure reason when entering failed state.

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

A composite pack/version primary key prevents duplicate active records for the same exact artifact. Registry writes and transitions use exclusive SQLite transactions. The database is separate from the production learner database.

The createInstallRecord method reads exact artifact metadata from the checked-in model manifest. It refuses to create a downloadable install record until the exact model artifact is pinned, the filename/URL/checksum are valid, and the artifact/voice licence is approved for redistribution. The current manifest does not meet those conditions, so no install record can currently be created.

## Verification enforcement

Source: modules/speakbuddy-asset-integrity and src/asset-registry-database.ts

The Android module measures a caller-supplied file URI asynchronously. It accepts only file:// URIs whose canonical paths are children of the app's internal files, cache or no-backup directories. It rejects arbitrary external paths, missing/empty/unreadable files, and a file that changes size or modification time during measurement.

SHA-256 is calculated from the bytes read from the local file in 64 KiB chunks. The module returns only the digest and measured byte count. It does not upload content, read user-selected files or request storage permission.

The database API does not accept a caller-provided digest to mark an asset verified. verifyInstallRecord reads the actual local file through the native module, compares its digest and byte count with the manifest-pinned values and only then changes the database state to verified. A mismatch or read error moves the record to failed.

getVerifiedInstallForLoad re-measures a verified file immediately before a future loader uses it. It checks both manifest expectations and the previously stored measured values. A missing or changed file is demoted to failed and is not returned as loadable.

The Model decisions screen includes a synthetic native self-test. It writes a known fixture inside the app-private files directory, measures it using the same native code, compares the digest and byte count, and removes the temporary file in a finally block.

## Important implementation boundary

The native adapter and SQLite registry are source code only until they pass Expo autolinking, Gradle compilation and on-device checks. The self-test proves only the local hashing path on the tested build. It does not prove the integrity of a model download, model compatibility, model loading or inference.

The lab still does not download model files or run inference. Atomic file installation and cleanup coordinated with the registry are not implemented. A future downloader must independently verify the TLS-protected source and exact pinned metadata, install into app-private storage, then call the local native measurer. It must never pass a server-provided checksum as though it were a locally computed digest.

A failed or incomplete check must never fall back to a permissive load path. A file must not be moved into an inference runtime before verification succeeds.

## Tests and checks

Run from tools/ai-runtime-lab:

- npm test — manifest schema, asset integrity and install-state transition tests.
- npm run typecheck — TypeScript checks for the lab.
- npx expo prebuild --platform android — generate the Android project and verify local module linking.
- npx expo run:android — build/install the development app, then open Model decisions → Run local SHA-256 self-test and View local asset registry.
- On-device follow-up: register a pinned artifact, validate state persistence after force-stop/relaunch, verify tamper rejection, and only then connect an inference loader.

Pure Node tests do not validate Android SQLite or file-system behavior. The native self-test and registry persistence must be run on a built Android app.

## Next implementation steps

1. Run source tests, TypeScript, Expo Doctor and Android autolinking/Gradle checks.
2. Add a safe downloader with resumable transfer, temporary-file handling and atomic install only after exact artifact metadata and license review are complete.
3. Coordinate file deletion with the removing state and database cleanup.
4. Integrate one VAD runtime only after the verified local-file path and selected Android runtime are ready.
