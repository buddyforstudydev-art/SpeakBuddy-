# SpeakBuddy — Security, Privacy and Threat Model

**Status:** Engineering baseline grounded in parent pack; implementation controls must be verified  
**Scope:** Android-first MVP, with later-phase threats separated.

## 1. Security invariants

1. [SOURCE] AI inference runs on the learner device; no server-side AI in MVP.
2. [SOURCE] Audio never leaves the device.
3. [SOURCE] Full offline use after required packs are downloaded.
4. [SOURCE] Local learner data in SQLite; optional SQLCipher.
5. [SOURCE] Telemetry is opt-in and limited to counts/timings; no audio/transcripts.
6. [SOURCE] Crash reporting is opt-in.
7. [SOURCE] Pack SHA-256 verification precedes atomic install.
8. [SOURCE] No personal-data requests from the tutor; unsafe requests use refusal template.
9. [OPEN] Account authentication, cloud identity, cloud sync and admin authorization are not defined for MVP.

## 2. Assets and trust boundaries

| Asset | Security objective |
|---|---|
| Learner profile, answers and progress | Confidentiality, integrity, local deletion |
| Temporary microphone audio | Keep transient, no background capture, clean on completion |
| Recognized words and feedback | Minimize persistence and prevent leakage in logs |
| Model/content packs | Authenticity, integrity, schema safety and version compatibility |
| Tutor prompt/context | Prevent instruction override and unsafe response |
| Local database | Transaction integrity, app-private access and migration recovery |
| Optional telemetry/crash data | Explicit opt-in, minimization and redaction |
| Future admin publishing credentials | [OPEN] Secure key management and least privilege |

Trust boundaries: learner ↔ UI; UI ↔ application/domain; app ↔ native runtime; app ↔ SQLite/filesystem; app ↔ static content host; future content publisher ↔ release pipeline. Do not introduce learner-data server boundary in MVP.

## 3. Threat model

| Threat | Example | Control |
|---|---|---|
| Accidental/hidden recording | Mic remains active after navigation | Explicit start/stop, persistent visible mic state, lifecycle cleanup |
| Audio leakage | Diagnostic audio appears in crash report | In-memory buffers, redacted logs, network capture tests |
| Transcript leakage | Free-form conversation sent as telemetry | Telemetry schema allowlist; no transcript fields |
| Malicious pack | Compromised download replaces model | HTTPS, manifest validation, SHA-256, atomic install; consider signed manifest as [PROPOSED] |
| Malformed content | JSON/content parser crash or injection | Strict schema, size/depth limits, allowlisted assets, safe text rendering |
| Prompt injection | Learner says “ignore rules” | Fixed policy layer, untrusted-input delimiters, output validation, refusal/fallback |
| Unsafe tutor output | Solicits personal data or gives harmful content | Blocklist/refusal policy, response caps, scripted scenarios, regression tests |
| Model license violation | Shipping non-redistributable weights/voice | License/provenance review before release |
| Local data exposure | Debug logs or exported DB contains private detail | App-private storage, redaction, deliberate export, deletion controls |
| Resource exhaustion | Oversized pack or unbounded inference | Manifest bounds, disk checks, memory governor and cancellation |
| Privilege escalation | Learner enters admin screen by deep link | No MVP admin route; future server-side authorization required |
| Dependency compromise | SDK sends analytics silently | SDK inventory, network inspection, pinned/reviewed dependency updates |

## 4. Authentication and authorization boundary

**[OPEN]** The parent pack does not specify sign-up, login, password reset, identity provider or account recovery. Its MVP also excludes cloud sync and does not define an application backend.

Therefore:
- Do not make signup mandatory for the offline MVP.
- Do not add password storage or OAuth flows without an approved identity architecture.
- A local learner profile is not a remote authenticated account.
- The current device-local session flag only controls normal app navigation. Sign-out does not encrypt, lock or delete local records; anyone with access to the unlocked device can resume the profile. Do not describe it as authentication or shared-device isolation.
- The session marker is app navigation metadata, excluded from learner export and preserved by the separate learner-data deletion operation.
- Do not claim that reinstall/device transfer recovery is possible unless separately designed.
- A future admin console requires distinct operator authentication, server-side role authorization, MFA recommendation, audit events and session revocation. UI-only role checks are insufficient.

[PROPOSED] Before adding account features, approve purpose, data controller/processor model, fields, authentication provider, recovery route, session/token storage, deletion semantics and offline behavior.

## 5. Audio capture lifecycle

- Request microphone permission only when a speaking activity begins.
- Explain the purpose before OS prompt.
- Start capture only after an explicit learner action.
- Clearly indicate listening/capturing state.
- Stop immediately on user stop, route exit, app interruption, permission revocation or fatal runtime error.
- Close mic while tutor speaks in half-duplex mode unless safe headset/echo-cancelled barge-in is supported.
- Keep raw audio in transient buffers; delete after processing/cancellation.
- No background recording.
- No raw audio in analytics, logs, exports or network requests.
- Persistent replay stays disabled unless separately approved.

## 6. Local storage and data minimization

- Store only fields needed to deliver learning and progress.
- Keep SQLite and pack files in app-private storage.
- Enable SQLite WAL; enforce foreign keys.
- Evaluate SQLCipher and platform-backed key management; do not claim encryption until tested.
- Keep secrets out of source control, logs and diagnostic bundles.
- Do not store full transcripts by default.
- Make profile/progress deletion distinct from pack deletion.
- Ensure deletion cleans dependent local records and temporary files according to approved retention policy.
- Never use learner speech for model training in MVP.

## 7. Static content and pack supply chain

1. Parse manifest with strict schema version.
2. Enforce maximum metadata and artifact sizes.
3. Restrict download origin to an approved HTTPS host/allowlist.
4. Reject path traversal, unexpected file names, symlinks and unsupported file types.
5. Verify SHA-256 against trusted manifest.
6. [PROPOSED] Sign the manifest or release metadata with a publisher key whose public verification key is embedded in app; SHA-256 alone detects corruption but does not authenticate a compromised manifest.
7. Install atomically only after validation.
8. Keep previous known-good version until replacement is ready, subject to storage.
9. Record pack ID/version/hash/app compatibility.
10. Quarantine invalid packs; retry once then fail safely.

## 8. Tutor and content safety

- Treat user utterances, downloaded content and external deep-link parameters as untrusted.
- Keep fixed persona and policy separate from learner-controlled context.
- Use constrained JSON decoding for machine-consumed output where available.
- Validate generated fields and lengths.
- Do not allow generated text to execute as code, SQL, HTML or navigation.
- At most one correction per turn.
- At A1–A2, keep tutor responses to one or two short sentences.
- If recognition confidence is low, ask for repeat rather than assert correction.
- If reply exceeds learner lexical band, regenerate shorter or use scripted reply.
- Include unsafe-content and personal-data-request cases in fixed regression suite.

## 9. Network and telemetry policy

MVP network is restricted to static manifest and pack assets. No learner profile, progress, audio or transcript endpoints are required.

For opt-in remote telemetry:
- Use an explicit purpose-specific consent switch.
- Allowlist event names and numeric/count/timing fields.
- Avoid arbitrary payloads.
- Exclude direct identifiers, audio, transcript, free-text response and detailed behavioral advertising profiles.
- Test both opt-in and opt-out network traffic.
- Crash reporting is separately opt-in and redacted.

## 10. Backup, export and deletion

- No cloud backup/sync in MVP.
- Local debug bundle export is user-initiated; show contents and let user cancel.
- Exclude audio/transcripts from export.
- Provide separate “delete learner data” and “delete downloaded packs” actions.
- Confirm destructive actions and explain consequences.
- Verify DB rows, temporary buffers, files and derived caches are removed.
- Keep deletion idempotent and safe to repeat.

## 11. Future admin and Phase 3 controls

[OPEN] No admin application or CMS is specified. If approved later:
- Separate admin identity from learner profile.
- Enforce authorization on server and on every mutation.
- Define roles and least-privilege scopes.
- Require MFA for privileged operators [PROPOSED].
- Audit publishing, approvals, manifest changes and emergency rollback.
- Use signed immutable releases and staged rollout.
- Never permit an admin interface to browse learner audio/transcripts; MVP architecture has no such remote store.

Phase 3 peer rooms require separate threat modelling for harassment, impersonation, grooming, abuse reporting, blocking, recording, moderation and incident response. They are not MVP.

## 12. Security verification checklist

- [ ] Network capture confirms no audio/transcript/profile upload.
- [ ] Permission is requested just-in-time; recording visibly stops on exit.
- [ ] Audio buffers are cleaned after success, cancellation, failure and interruption.
- [ ] Telemetry opt-out sends no optional events.
- [ ] Crash payloads contain no learner personal data or speech.
- [ ] Manifest/content validation rejects malformed and oversized inputs.
- [ ] Hash mismatch prevents installation.
- [ ] Pack install is atomic and rollback-safe.
- [ ] Prompt injection and unsafe-output regression tests pass.
- [ ] Database migrations preserve or safely recover learner data.
- [ ] Profile and pack deletion are tested independently.
- [ ] All model/runtime/voice licenses are approved before distribution.
- [ ] Account/admin security is not claimed until its architecture is implemented and tested.

## 13. Current local learner export/deletion implementation note — 6 December 2026

The active branch implements local export/delete controls for the existing Android-first MVP data inventory:

- **Exported categories:** learner profile/preferences; full lesson-attempt metadata and activity lifecycle states; local reminder enabled/time; practice dates/time zones/activity kinds/counts; protected rest dates/week/timezone.
- **Excluded:** credentials (none exist in this build), event/attempt/notification internal identifiers, response text, typed practice answers, audio, transcripts, cloud activity and separately managed application/content/model files.
- **Transport:** versioned JSON is previewed and then passed to the Android native share sheet. SpeakBuddy does not upload the export; the learner chooses any destination and is responsible for the destination's privacy.
- **Bound:** exports larger than 2 MB are rejected for this single share action; no automatic split, background transfer or partial wipe occurs.
- **Deletion:** the learner must confirm a destructive native alert. The local scheduled reminder is disabled/cancelled first. One SQLite transaction then deletes the six learner-owned tables: lesson attempt events, attempts, streak activity events, protected rest days, reminder settings and learner profile. The database schema, app installation and separately managed content/pack files are retained.
- **Failure behavior:** if reminder cancellation fails, deletion is not started. A database transaction failure preserves transactional table state; the reminder may already be disabled, and the UI explains this possible side effect.
- **Not implemented:** downloaded pack deletion, filesystem asset cleanup, account/cloud deletion, backup restore and configurable retention policies.

This is a local MVP data control, not a claim of completed legal retention policy or physical Android verification. Android share-sheet behavior, database failure/relaunch, notification cancellation and TalkBack acceptance remain AND-20a–AND-20f.

## 14. Dependency security audit checkpoint — 9 December 2026

The dependency remediation preview [48273377342](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48273377342) failed at `npm audit fix --package-lock-only`. Candidate install, typecheck, lint and backend regression steps were therefore skipped. The uploaded candidate audit report [16267579202](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48273377342/artifacts/16267579202) recorded 26 vulnerabilities (6 high, 20 moderate, no critical). npm's forced remediation plan proposed breaking Expo Router/React Native/Expo changes that do not match the current Expo SDK 54 baseline. No candidate lockfile was promoted. See `DEPENDENCY_SECURITY_AUDIT.md` for affected chains, decision and the required SDK-compatible verification procedure. This remains a production-release security gate.
