# SpeakBuddy — Error Handling and Recovery Specification

**Status:** [PROPOSED] recovery contract grounded in source-pack failure modes.

## 1. Principles

- Preserve learner work and local data before optimizing convenience.
- Every failure has a stable error code, user-safe message, recovery action and diagnostic classification.
- Never expose stack traces, model prompts, raw transcripts or sensitive paths to the learner.
- Do not loop retries indefinitely.
- Keep offline use available through cached manifest, installed packs and scripted fallbacks.
- Audio capture must stop and temporary buffers must be cleared on every abnormal exit.

## 2. Error envelope

[PROPOSED] Represent domain/runtime failures with:
- `code`: stable enum, e.g. `AUDIO_PERMISSION_DENIED`.
- `category`: permission, network, storage, content, model, database, lifecycle, safety.
- `recoverability`: retry, fallback, user_action, terminal_for_feature.
- `retryable`: boolean.
- `correlationId`: local random diagnostic ID, not a user identity.
- `safeMessageKey`: localized UI key.
- `context`: allowlisted non-sensitive metadata only.

Never place raw audio, full transcript, free-form learner content, tokens or personal information in the error context.

## 3. Failure matrix

| Failure | Detection | User behaviour | Recovery |
|---|---|---|---|
| Microphone permission denied | OS permission result | Explain why needed; speaking action unavailable | Offer settings guidance and typing/skip where supported |
| Permission revoked mid-session | Capture callback failure | Stop state immediately | Close mic, clear buffers, save checkpoint |
| Audio route disconnected | Audio subsystem event | Explain headset change | Reinitialize route; use half-duplex |
| Empty/low-confidence STT | Empty output or confidence under validated threshold | Ask to repeat without marking wrong | After two tries offer typing/skip |
| STT runtime crash | Adapter exception/native error | “Couldn’t hear that” | Reinitialize once; scripted or alternate activity |
| Tutor LLM too slow | First token >2.5 s or measured low token rate (source provisional) | Offer shorter/scripted exchange | Retry with shorter context once, then script |
| LLM malformed output | Schema/grammar validation fails | Hide malformed output | Retry once; scripted response |
| Unsafe tutor output | Safety validation fails | Do not display/play it | Refusal template and local safety event |
| TTS unavailable | Runtime error/no audio | Show captions and text | Piper/phone TTS fallback |
| Device overheating | Android thermal status | Suggest brief pause | Lower threads and generation complexity |
| Low memory / model load failure | OS callback or allocation failure | Explain reduced mode | Unload LLM; use scripted dialogue |
| Low storage | Free-space preflight fails | Show required/free space | Offer smaller tier or remove selected packs |
| Network unavailable | Download/manifest request fails | Show offline state | Use cached manifest and installed packs |
| Download interrupted | Network/process lifecycle | Keep progress | Resume with byte ranges after validation |
| Download hash mismatch | SHA-256 mismatch | Explain pack verification failed | Delete and retry once; then quarantine/report |
| Incompatible pack | Schema/app/RAM/version mismatch | Explain app update or alternative pack | Do not install; retain current pack |
| Atomic install failure | Rename/filesystem error | Keep old pack active | Clean temporary file; retry after storage check |
| Content missing | Content ID unresolved | Show unavailable lesson | Refresh manifest when online or skip |
| Corrupt content | Parser/schema validation | Prevent lesson execution | Quarantine pack; use known-good cached version |
| Database busy/locked | SQLite busy/timeout | Brief nontechnical message | Bounded retry with backoff; no unbounded spin |
| Database migration failure | Migration transaction fails | Block unsafe writes | Preserve DB copy, show recovery/support route |
| Database corruption | Integrity check fails | Avoid destructive auto-reset | Recover known-good backup if available; otherwise guided export/reset |
| Process killed | Lifecycle/process restart | Resume last committed point | Restore checkpoint; do not repeat completed work |
| Reminder scheduling failure | Platform scheduler error | Settings indicate reminder unavailable | Reconcile/retry on next launch |
| Duplicate submit | Idempotency key/attempt state | No duplicate credit | Return existing result |
| Local event log full | Storage threshold | No learner-facing interruption | Rotate bounded operational events; never discard core progress |

## 4. Retry policy

[PROPOSED]
- Retry transient network failures with bounded exponential backoff and jitter.
- User-initiated downloads may resume; never restart from zero when valid partial bytes exist.
- Retry pack hash mismatch once only.
- Retry malformed tutor output once; then scripted fallback.
- Retry native runtime initialization once; then degrade gracefully.
- Do not automatically retry permission denials or unsafe content.
- Use a circuit breaker for repeated native model failures during a single session.

## 5. Audio cleanup and session finalization

All exit paths—normal finish, cancel, permission loss, route change, app pause/kill, exception—must:
1. Stop microphone capture.
2. Stop playback when appropriate.
3. Detach audio callbacks.
4. Release native buffers and temporary files.
5. Persist last complete turn and session status transactionally.
6. Mark session complete, partial or interrupted accurately.
7. Prevent incomplete speech from receiving completion credit.

## 6. Storage and download recovery

- Preflight enough disk space for download plus temporary install overhead.
- Keep current good pack active until new pack passes hash/schema checks.
- Persist task ID, pack ID/version, completed byte ranges and expected hash.
- Verify the server response and final digest.
- Atomic rename is the only point at which new version becomes active.
- Clean stale temporary files on launch without deleting active packs.
- Ask before deleting packs; explain affected offline features.
- If storage fills during download, pause and preserve verified partial progress where safe.

## 7. Device resource recovery

- On moderate thermal status, lower inference threads and shorten response budget.
- On low memory, unload LLM first and switch to script; retain lessons that do not need LLM.
- If STT is unavailable, offer typed answers or non-speaking activities where supported.
- Do not silently change a learner's placement or score because the device degraded.
- Reassess device tier only through an explicit safe process, not during an active session.

## 8. Offline and stale manifest behaviour

- Cached manifest is used when remote refresh fails.
- Installed packs remain available independent of network.
- Do not start a download using a malformed or incompatible manifest.
- Show a non-blocking stale-manifest notice only when it affects available updates.
- Core learner progress and local plan are never gated on network availability.

## 9. Recovery UX rules

Messages should say what happened, whether progress is safe, and the next action. Avoid internal codes and blame.

Examples:
- “We couldn’t hear that clearly. Try once more, or choose typing.”
- “Your download paused. It will continue when the connection is available.”
- “This model needs more memory on this device. We’ll switch to guided practice.”
- “Your lesson was saved up to the last completed activity.”
- “The downloaded pack failed verification. It was not installed.”

## 10. Testing and acceptance

- [ ] Inject each failure in the matrix.
- [ ] Verify retry count and backoff.
- [ ] Verify no data loss and no duplicate scoring.
- [ ] Verify microphone closes on every exit.
- [ ] Verify no audio/transcript leak into logs or telemetry.
- [ ] Kill process during every major transaction and verify recovery.
- [ ] Interrupt download at multiple offsets and verify byte-range resume.
- [ ] Corrupt pack bytes and verify install is blocked.
- [ ] Fill storage during download and install.
- [ ] Simulate low memory and thermal pressure.
- [ ] Test offline launch, stale manifest and airplane mode.
- [ ] Verify DB corruption does not trigger silent destructive reset.


## Lesson-attempt persisted-state recovery boundary — 5 December 2026

- [TESTED] The lesson-attempt repository validates persisted snapshots before returning or transitioning them. Invalid JSON or structurally/lifecycle-invalid state produces DATABASE_CORRUPT with safe message key storage.lessonAttemptCorrupt and feature-only context.
- Corrupt rows are preserved. Reads do not delete, reset, overwrite or silently skip corrupt records. Recovery must follow a separately approved backup/export/reset policy; FE-24 does not implement one.
- Receipt fingerprints are replayed through the existing lifecycle reducer; this validates the snapshot against current event semantics but does not replace Android SQLite integrity or process-restart checks.
- [OPEN] Learner-facing recovery copy, export/reset workflow and physical corruption acceptance remain separate product/device decisions.


## Async-resource and Progress corruption recovery — 5 December 2026

- [TESTED] Async-resource failures retain only an immutable safe ApplicationError snapshot accepted by the runtime guard. Raw Error objects and arbitrary rejection values are not stored.
- [TESTED] Progress does not offer Retry for DATABASE_CORRUPT or typed non-retryable errors. Unknown failures and explicitly retryable application errors retain Retry.
- [TESTED] Workflow `47524747556` completed successfully, including the focused recovery suite and Android debug APK artifact upload.
- [DEFERRED] Real-device SQLite corruption and process-restart acceptance remain separate from source/automated-CI validation.


## FE-26 — learner-profile persisted-row validation

- Persisted SQLite profile rows are parsed from `unknown` and validated against the existing schema/value domains before application mapping.
- Invalid rows map to a safe, terminal-for-feature `DATABASE_CORRUPT` error with feature-only context; profile values, SQL, language content and raw exceptions are not copied into the error.
- Repository reads do not repair, overwrite, reset or delete malformed rows.
- Focused validation and existing onboarding transaction suites passed in workflow `47527286422`; the full Android foundation workflow and APK artifact upload completed successfully.
- The typed corruption state must remain terminal for this feature and must not be presented with a Retry action. Physical SQLite corruption/restart acceptance remains a separate Android device gate.
