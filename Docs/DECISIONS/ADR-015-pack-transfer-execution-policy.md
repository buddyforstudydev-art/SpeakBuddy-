# ADR-015 — Android pack-transfer execution, pause/cancel and network policy

**Status:** ACCEPTED — product-owner design direction; native implementation and device verification pending  
**Date:** 7 December 2026  
**Backlog item:** BL-15  
**Scope:** Android-first local content/model pack downloads only

## Context

SpeakBuddy is offline-first. Its only planned remote learner-facing traffic is retrieval of static manifests and versioned content/model packs over HTTPS. Learner profiles, learning progress, microphone audio, transcripts and AI inference remain local. The existing architecture names WorkManager and a foreground service for pack transfers, but leaves concurrency, retry, battery/network constraints and cancellation open.

Android's current background-transfer guidance distinguishes user-initiated, long-running downloads from short/interruptible background work. User-Initiated Data Transfer (UIDT) jobs were introduced in Android 14 (API 34). Android 16 also warns that long-running WorkManager workers using foreground services can exhaust the app's job quota.

## Decision

### 1. Execution strategy — version-aware native adapter

Expose one application-facing transfer contract; select the native scheduler behind the Android adapter using the runtime API level and transfer characteristics.

| Situation | Execution policy |
|---|---|
| User starts a long-running pack download on API 34+ | Prefer a JobScheduler User-Initiated Data Transfer (UIDT) job. Start it while the app is visible, provide estimated payload bytes when known, and publish a user-visible progress notification. |
| Short/interruptible or deferrable background work | Use WorkManager with explicit constraints and unique work identity. Do not use UIDT for routine short tasks. |
| Long user-started transfer on below API 34 (within the app's declared minimum supported SDK) | Use a WorkManager long-running worker with foreground notification and the correct foreground-service type/permissions for the app's target SDK. Keep interruption, cancellation and bounded recovery explicit. |
| Hashing, manifest validation, atomic registration and cleanup | Run locally, off the UI thread, with bounded resource usage. No network scheduler is needed. |

The adapter must not select an API solely from a fixed Android version constant. It must check runtime SDK level, app target SDK, required permissions/service declarations, transfer size/duration and current platform restrictions. The exact minimum supported Android API and target-SDK compatibility matrix must be verified during implementation.

Do not run multiple large pack transfers concurrently in the MVP. Maintain a FIFO queue and one active transfer to limit battery, memory, storage and metered-data pressure. This is a SpeakBuddy resource policy even though Android UIDT technically supports concurrent jobs.

### 2. User initiation and lifecycle

- Every pack download is explicitly initiated by the learner from Pack Manager or another clearly labelled download action.
- No automatic pack download at first launch, no automatic update download, no periodic prefetch and no hidden background transfer.
- If an installed pack has an update, show its version, estimated size and compatibility before the learner starts it.
- A queued transfer does not begin until its network constraints and storage preflight pass.
- The app may continue a user-started transfer when backgrounded if the selected Android scheduler permits it; show persistent, meaningful progress and a notification with a Cancel action.
- Pause is an explicit user action. Stop/cancel the active native job, persist PAUSED state and the verified partial-file checkpoint, and do not resume until the learner explicitly selects Resume.
- Cancel is terminal for that transfer attempt. Cancel the native job, close streams, remove its temporary partial file and persist CANCELLED. Keep any previously installed compatible pack untouched.
- Process death/system interruption is recoverable: reconcile the durable scheduler task and local transfer record at next app start; validate the partial checkpoint before resuming.
- Do not promise uninterrupted recovery after the user force-stops the app, uninstalls it, clears app data or the OS refuses execution. Surface a resumable interrupted state when the learner next opens SpeakBuddy.

### 3. Network and data-cost policy

- Default to an unmetered network requirement (Wi-Fi-friendly) for content/model packs.
- If the learner explicitly chooses mobile data for one transfer, show the pack size and a one-transfer confirmation. Do not silently turn this into a permanent global mobile-data preference.
- Do not use cellular data automatically because Wi-Fi is unavailable.
- Persist the chosen network mode with the transfer for audit/recovery. A paused transfer must not change network policy on its own.
- No cloud queue, cloud worker, learner API, upload endpoint, audio upload or transcript upload is introduced. WorkManager/UIDT execute on the learner's Android device; they are not a paid server worker fleet.

### 4. Durable transfer state and filesystem boundary

Persist transfer metadata in the local application database; keep pack bytes outside SQLite in app-private staging/pack storage.

At minimum the future implementation must retain:
- transfer ID, pack ID/type/version and the exact manifest identity/version;
- expected byte count and SHA-256;
- current byte offset and last durable partial-file checkpoint;
- ETag/Last-Modified validator when supplied by the host;
- scheduler/work ID, attempt count, network mode and timestamps;
- state and the last safe, user-displayable failure category.

Never persist credentials in transfer metadata. Do not treat a byte offset alone as proof that a partial file is valid. On resume, validate the partial file and use HTTP Range/If-Range semantics; handle a server returning 200 (restart from zero), 206 (validate Content-Range) and 416 (reconcile/reset) according to the downloader contract in BL-14.

### 5. Retry and integrity policy

- Retry only transient network failures, timeouts, throttling and retryable server responses.
- Use bounded exponential backoff with jitter and a finite retry budget; do not retry forever or spin while offline.
- Invalid manifests, unsupported schema/app compatibility, untrusted origins, authorization failures, missing assets and malformed responses fail without automatic retry.
- A completed download enters VERIFYING. It cannot become installed/available until size, SHA-256, pack schema, dependencies, rights/release eligibility and compatibility checks pass.
- Retain the existing one-time integrity re-download policy: on integrity mismatch, discard the failed staging file and retry once; a second mismatch fails closed.
- Installation uses same-filesystem staging and atomic promotion. Preserve the last known-good compatible pack until replacement is fully verified and installed.

### 6. User experience and accessibility

- Pack Manager and system notification report a truthful state: queued, waiting for Wi-Fi, downloading, paused, verifying, installing, installed, failed or cancelled.
- Show transferred bytes/percentage only when expected size is trustworthy; otherwise use indeterminate progress.
- Provide Pause, Resume and Cancel with accessible labels, stable focus and confirmation only where destructive cleanup needs it.
- Distinguish "Pause" (keep safe partial progress) from "Cancel" (delete the partial transfer). Do not use ambiguous Stop/Close controls.
- If notification permission or OS constraints prevent a notification/progress behavior required by the chosen API, surface a safe limitation rather than silently running a hidden transfer.

## Consequences

- This refines, rather than replaces, the existing source architecture requirement for WorkManager/foreground work. WorkManager remains the compatibility/short-work scheduler; UIDT is preferred for long user-initiated transfers on API 34+.
- The app needs a small native Kotlin scheduling adapter and JS/TypeScript application boundary when pack delivery is implemented. No React component may call WorkManager or JobScheduler directly.
- Native scheduling is intentionally not implemented now: BL-14 (resumable downloader against a controlled HTTPS host), BL-12/13 (real artifacts and rights), and the approved pack manifest/compatibility contract must exist before an end-to-end transfer can be implemented and tested.
- The default unmetered policy protects learners from unexpected mobile-data costs but requires an explicit one-transfer override for mobile data.
- Background execution is best-effort under Android system constraints; the UI must never promise a transfer will finish by a fixed time.

## Required implementation tests (future BL-14 / pack-delivery work)

1. API-level adapter selection: below API 34 (within the app's declared minimum supported SDK) WorkManager fallback; API 34+ UIDT for long user-initiated transfer; short/interruptible work uses WorkManager.
2. UIDT is scheduled only from a visible/user-initiated flow and publishes a notification with progress and cancellation.
3. WorkManager constraints enforce unmetered-by-default and unique-work/idempotent queue behavior.
4. Explicit per-download metered-data override is persisted for only that transfer.
5. Pause persists a safe partial checkpoint and does not resume automatically.
6. Resume validates ETag/If-Range and handles 200, 206 and 416 correctly.
7. Cancel stops the native task, closes streams, deletes partial staging data and preserves installed packs.
8. Process death/system interruption reconciles scheduler state without duplicate transfers or false INSTALLED state.
9. Force-stop behavior is honest and recoverable on next user launch; no claim of guaranteed background execution.
10. Retry budget, backoff, transient/permanent error classification and one-time integrity retry are deterministic and tested.
11. Hash/schema/dependency/rights/compatibility failure prevents install; old known-good pack remains usable.
12. TalkBack, notification actions, focus order, large-font and cancellation races are tested on representative Android API/device tiers.

## Approval and verification boundary

The product owner accepts this execution and network policy direction. This ADR does not implement a downloader, create an HTTPS origin, approve actual content/model artifacts or licenses, or prove Android device behavior. BL-15 is documented as **IMPLEMENTED — NOT VERIFIED**. End-to-end implementation remains dependent on the approved pack contracts, real artifact metadata/rights and BL-14's resumable downloader.

## References

- Android Developers — User-initiated data transfer jobs (API 34+): https://developer.android.com/develop/background-work/background-tasks/uidt
- Android Developers — Data transfer background task options: https://developer.android.com/develop/background-work/background-tasks/data-transfer-options
- Android Developers — Long-running WorkManager workers and Android 16 job-quota guidance: https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/long-running
