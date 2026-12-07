# SpeakBuddy — BL-15 Pack-transfer execution policy

**Branch:** feat/android-frontend-foundation  
**Backlog ID:** BL-15  
**Status:** IMPLEMENTED — NOT VERIFIED  
**ADR:** Docs/DECISIONS/ADR-015-pack-transfer-execution-policy.md  
**Scope:** Decide Android execution API, user initiation, pause/cancel/resume, retry, battery/network preferences and durable state. No downloader implementation.

## Context and dependencies

- Android-first React Native + Expo SDK 54 application with existing Kotlin native-module capability.
- Pack delivery uses a static HTTPS manifest and versioned packs; no general learner backend or cloud queue.
- Existing architecture specifies WorkManager/foreground work but leaves concurrency, retries, cancellation and network constraints open.
- BL-14 (resumable HTTP downloader with controlled HTTPS host), BL-12/13 (real pinned artifacts and rights) and the finalized pack contract remain prerequisites for end-to-end implementation.
- Current Pack Manager is a truthful availability/preview surface; do not add fake download controls or sample URLs.

## Approved design direction

1. API 34+ long-running, explicitly user-started pack transfers prefer Android UIDT JobScheduler jobs.
2. Short/interruptible or deferrable work uses WorkManager. below API 34 (within the app's declared minimum supported SDK) long user-started fallback uses WorkManager long-running work with foreground notification and target-SDK-correct service declarations.
3. One large pack transfer is active at a time; other selected packs remain queued.
4. Downloads are user-initiated only; no first-launch auto-download, background prefetch or automatic pack updates.
5. Unmetered/Wi-Fi is the default network constraint. A metered/mobile-data override requires a visible one-transfer size confirmation.
6. User can Pause, Resume and Cancel. Pause retains a validated partial checkpoint and needs explicit resume; Cancel terminates the job and removes partial staging bytes.
7. Persist transfer metadata in SQLite; keep partial and installed pack bytes in app-private filesystem storage.
8. Retry transient faults with a finite exponential-backoff budget and jitter. Integrity mismatch permits one clean redownload only. Permanent validation/security/rights failures fail closed.
9. Verification and atomic installation are separate from download completion; previous known-good packs remain available until replacement succeeds.
10. Process-death recovery reconciles system scheduler and local state. Do not promise completion after force-stop or OS refusal.
11. No server-side worker fleet, remote learner backend, account, audio upload or transcript upload is introduced.

## Ordered checklist

1. [IMPLEMENTED — NOT VERIFIED] Inspect technical architecture background-work section, API/data contract, pack flow and device acceptance gates.
2. [IMPLEMENTED — NOT VERIFIED] Verify current Android official guidance for WorkManager vs UIDT, including Android 14/API 34 introduction and Android 16 quota note.
3. [IMPLEMENTED — NOT VERIFIED] Record API-version-aware execution choice and preserve WorkManager compatibility for short/interrupted work and older Android.
4. [IMPLEMENTED — NOT VERIFIED] Decide explicit user initiation, queue concurrency and foreground notification behavior.
5. [IMPLEMENTED — NOT VERIFIED] Define default unmetered network behavior and per-transfer metered-data override.
6. [IMPLEMENTED — NOT VERIFIED] Define pause/resume/cancel, process death/force-stop behavior and durable transfer metadata.
7. [IMPLEMENTED — NOT VERIFIED] Define retry classification/backoff and integrity-retry behavior.
8. [IMPLEMENTED — NOT VERIFIED] Record future test coverage and native/device acceptance gates.
9. [IMPLEMENTED — NOT VERIFIED] Add ADR-015 and synchronize the backlog, technical architecture, API/data contracts, status, changelog, README, branch checklist and AI handoff.
10. [NOT STARTED] Implement the Android scheduler adapter only after BL-12/13, BL-14 and approved manifest/artifact contracts are ready.
11. [NOT STARTED] Add deterministic API-selection, queue, pause/resume/cancel, retry, metered-network and process-interruption tests.
12. [DEFERRED] Verify notification, force-stop, interruption, Wi-Fi/metered policy, battery and accessibility on representative Android devices/API tiers.

## Acceptance criteria for the decision

- Android API-level selection is explicit and cites current official Android guidance.
- Downloads are visibly user-initiated; no hidden/automatic transfer is authorized.
- Network cost defaults and override are explicit.
- Pause differs from Cancel and system interruption differs from user pause.
- Local state and filesystem roles are separated.
- Integrity verification/atomic installation is not conflated with transfer completion.
- No cloud worker/server/backend cost is added.
- All future implementation prerequisites and tests are documented.

## Verification boundary and next exact action

The architecture decision is documented, but no native scheduler/downloader code or tests were added. Status remains **IMPLEMENTED — NOT VERIFIED** and BL-15 does not change the 50-task completion count (**11/50**).

Next exact engineering step when dependencies are available: complete BL-14 against a controlled HTTPS host, then implement the native API-version-aware scheduling adapter defined by ADR-015. Until a real host/artifact and approved pack manifest exist, retain the existing honest Pack Manager availability UI.
