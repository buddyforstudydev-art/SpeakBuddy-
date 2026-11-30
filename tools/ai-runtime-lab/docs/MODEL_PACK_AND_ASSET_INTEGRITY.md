# Model-pack manifest and local asset integrity

Status: Core contract implemented; native file hashing and persistent storage are not implemented.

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
1. Creates a downloaded-unverified record only when expected version, filename, local URI, SHA-256 and positive byte size are present.
2. Accepts measured file SHA-256 and byte size from a future local file adapter.
3. Marks the record verified only when both values exactly match.
4. Marks mismatches or invalid measurements failed.
5. Allows a file to be considered loadable only when the registry record is verified and the stored expected/actual digest and byte size still match.

The registry is currently an in-memory contract. It is not yet persisted to SQLite or another durable store.

## Important implementation boundary

The lab does not yet download model files, read local file contents, calculate SHA-256 from disk, persist registry records, or load a model. verifyAssetIntegrity compares measurements supplied by its caller; it is not itself a file hashing implementation. A future Android file adapter must read the completed local file, calculate a cryptographic SHA-256 digest, obtain the exact byte size, and pass those measurements into this gate. It must not pass a server-provided checksum as though it were a locally computed digest.

A failed or incomplete check must never fall back to a permissive load path. A file must not be moved into an inference runtime before verification succeeds.

## Tests

Run from tools/ai-runtime-lab:

- npm test — manifest schema and asset registry contract tests.
- npm run typecheck — TypeScript checks for the lab.

Tests cover duplicate IDs, incomplete artifact metadata, insecure URLs, malformed hashes, pre-verification load blocking, matching hashes and sizes, and mismatch rejection. These are pure logic tests; they do not validate Android filesystem access or native model execution.

## Next implementation steps

1. Add a durable local registry adapter and transaction-safe install states.
2. Add an Android file hashing adapter that computes SHA-256 from the actual local file.
3. Add resumable download and atomic install only after artifact/version/license metadata is pinned.
4. Integrate one VAD runtime after its model pack can be verified and loaded.
