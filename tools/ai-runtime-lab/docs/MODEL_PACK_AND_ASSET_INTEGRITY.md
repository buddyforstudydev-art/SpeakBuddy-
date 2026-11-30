# Model-pack manifest and local asset integrity

Status: Manifest, registry gate and Android hashing adapter are implemented in source. Runtime verification and durable persistence are pending.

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

Exact model versions, filenames, byte sizes, SHA-256 digests and download URLs are intentionally null. The validator rejects partial download metadata. All five fields must be supplied together, and the URL must use HTTPS, before a pack can be considered configured for download. License entries remain marked needs-artifact-review, because licensing must be checked against the exact artifact and, for Piper/Kokoro, the selected voice.

## Local registry contract

Source: src/asset-registry.mjs

The pure registry core:
1. Creates a downloaded-unverified record only when expected version, filename, app-private file URI, SHA-256 and positive byte size are present.
2. Accepts measured file SHA-256 and byte size from the Android native file adapter.
3. Marks the record verified only when both values exactly match.
4. Marks mismatches or invalid measurements failed.
5. Allows a file to be considered loadable only when the registry record is verified and the stored expected/actual digest and byte size still match.

The registry is currently an in-memory contract. It is not yet persisted to SQLite or another durable store.

## Android file measurement

Native module: modules/speakbuddy-asset-integrity

The Android module measures a caller-supplied file URI asynchronously. It accepts only file:// URIs whose canonical paths are children of the app's internal files, cache or no-backup directories. It rejects arbitrary external paths, missing/empty/unreadable files, and a file that changes size or modification time during measurement.

The SHA-256 is calculated from the bytes read from the local file in 64 KiB chunks. The module returns only the digest and measured byte count. It does not upload content, read user-selected files or request storage permission.

The Model decisions screen includes a synthetic self-test. It writes a known 48-byte fixture inside the app-private files directory, measures it using the same native code, compares the digest and byte count, and removes the temporary file in a finally block.

## Important implementation boundary

The native adapter is source code only until it passes Expo autolinking, Gradle compilation and the on-device self-test. The self-test proves only the local hashing path on the tested build. It does not prove the integrity of a model download, model compatibility, model loading or inference.

The lab still does not download model files, persist registry records, load models, or run inference. A future downloader must independently verify the TLS-protected source and exact pinned metadata, install into app-private storage, then call the local native measurer. It must never pass a server-provided checksum as though it were a locally computed digest.

A failed or incomplete check must never fall back to a permissive load path. A file must not be moved into an inference runtime before verification succeeds.

## Tests and checks

Run from tools/ai-runtime-lab:

- npm test — manifest schema and asset registry contract tests.
- npm run typecheck — TypeScript checks for the lab.
- npx expo prebuild --platform android — generate the Android project and verify local module linking.
- npx expo run:android — build/install the development app, then open Model decisions → Run local SHA-256 self-test.

Pure tests do not validate Android filesystem access or native model execution. The native self-test must be run on a built Android app.

## Next implementation steps

1. Run source tests, TypeScript, Expo Doctor and Android autolinking/Gradle checks.
2. Add durable registry persistence and transaction-safe install states.
3. Pin exact model artifact metadata and verify licenses before implementing resumable download and atomic installation.
4. Integrate one VAD runtime only after the verified local-file path and selected Android runtime are ready.
