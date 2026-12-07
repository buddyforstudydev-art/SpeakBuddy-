# SpeakBuddy — API and Data Contracts

**Status:** [PROPOSED] typed contracts; no learner REST API is defined for MVP.

## 1. Contract boundaries

The MVP has two remote static-delivery resources: a manifest and versioned packs. Learner workflows, AI inference, plan generation, progress and reminders are local. No conventional learner API, cloud database, cloud authentication, cloud audio endpoint or synchronization protocol is defined.

| Boundary | Contract style | MVP |
|---|---|---|
| Manifest host | HTTPS static JSON | Yes |
| Pack host | HTTPS static binary/content assets | Yes |
| Local database | SQLite schema/repositories | Yes |
| Native AI adapters | Typed in-process interfaces | Yes |
| Learner REST/GraphQL | None specified | No |
| Auth/OAuth endpoints | Not specified | No |
| Admin/CMS APIs | Not specified | No |
| Peer matching/signaling | Separate design required | Phase 3 |

## 2. Manifest contract

[PROPOSED] Exact schema must be frozen before publisher implementation. Source pack requires schema version and each pack's ID, type, version, URL, size, SHA-256, minimum app version, minimum RAM, languages and dependencies.

Example shape (illustrative, not a current live endpoint):

```json
{
  "schemaVersion": 1,
  "manifestVersion": "2026-01",
  "generatedAt": "2026-01-01T00:00:00Z",
  "packs": [
    {
      "id": "en-core-a1",
      "type": "content",
      "version": "1.0.0",
      "url": "https://static.example.invalid/packs/en-core-a1.zip",
      "sizeBytes": 123456,
      "sha256": "64-hex-characters",
      "minAppVersion": "0.1.0",
      "minRamMb": 2048,
      "languages": ["en", "hi"],
      "dependencies": []
    }
  ]
}
```

The URL and values above are placeholders. Never ship the example host, example hash or example sizes.

### Validation
- Strict JSON schema and known schema version.
- Unique pack IDs within a manifest.
- Supported `type` enum and semantic version format.
- URL must be HTTPS and match approved host allowlist.
- `sizeBytes` positive and bounded by configured product limits.
- SHA-256 exactly 64 hexadecimal characters.
- Dependency IDs exist and dependency graph is acyclic.
- `minAppVersion` parseable and compatible.
- Languages drawn from approved language registry.
- Reject unknown critical fields/schema versions.
- Treat manifest as untrusted until integrity/authenticity is validated.

## 3. Download and installation state

Suggested state machine:

```text
QUEUED → DOWNLOADING → PAUSED → DOWNLOADING
                   ↘ FAILED
DOWNLOADING → VERIFYING → INSTALLING → INSTALLED
                         ↘ QUARANTINED
VERIFYING → RETRY_PENDING (once) → VERIFYING
```

Persist: task ID, pack ID/version, expected size/hash, byte ranges, last update time, retry count and state. Never persist credentials in this metadata.

Install only after full digest and schema validation; use a temp location and atomic rename. Preserve a previously installed compatible version until the new version is ready where disk constraints permit.


## 3.1 Pack-transfer execution policy — BL-15

**[APPROVED — product-owner design direction; implementation pending]**

- A learner explicitly starts each pack download. No first-launch auto-download, background prefetch or automatic pack updates.
- Long user-initiated transfers use Android UIDT JobScheduler on API 34+; WorkManager remains for shorter/interruptible work and the below-API-34 compatibility path, subject to the app's minimum SDK and target-SDK service declarations.
- Require an unmetered network by default. A one-transfer metered-data override requires explicit confirmation of the pack's estimated size.
- Serialize large pack transfers: one active transfer, remaining items queued.
- The durable state contract must distinguish QUEUED, DOWNLOADING, PAUSED, VERIFYING, INSTALLING, INSTALLED, FAILED and terminal CANCELLED. Pause preserves only a validated partial file; Cancel removes the partial file and stops the native scheduler job.
- A transfer record stores pack ID/version, manifest identity, expected bytes/hash, byte offset, ETag/Last-Modified validator when available, scheduler ID, retry count, network mode, state and last safe error category. Pack bytes remain in app-private filesystem staging, not SQLite.
- Retry only transient faults with a bounded exponential-backoff budget and jitter. Existing one-time integrity retry remains the maximum retry for a completed file with a hash/size mismatch.
- A transfer is not installed when bytes finish downloading. Verification, compatibility, dependency, rights/release eligibility and atomic installation must all pass first.
- System interruption/process death is reconciled on next launch. Do not promise completion after force-stop, uninstall, clear-data or OS refusal to run a task.
- No learner profile, progress, microphone audio or transcript is sent to a pack host.

This section defines execution policy only. It does not freeze the full pack manifest, database schema, HTTP downloader, installer or native Kotlin API. Those remain subject to BL-12–BL-14 and the pack-delivery implementation tasks. See ADR-015.

## 4. Local domain contracts

The full SQL schema is a separate approved artifact. The following conceptual shapes are proposed; they are not approved DDL.

### Learner profile
```ts
type LearnerProfile = {
  id: string;
  goal: string;
  deadline: string;
  dailyMinutes: number;
  nativeLanguage: string;
  speakingComfort: string;
  createdAt: string;
  updatedAt: string;
};
```

### Diagnostic result
```ts
type DiagnosticResult = {
  attemptId: string;
  estimatedLevel?: "A1" | "A2" | "B1" | "B2";
  weakAreaTags: string[];
  evidenceRefs: string[];
  limitations: string[];
  completedAt: string;
};
```

Do not force a level when evidence is insufficient. Validate goal/deadline/comfort against the product-controlled choice sets; do not accept arbitrary object payloads.

### Learning plan
```ts
type LearningPlan = {
  id: string;
  version: number;
  startDate: string;
  endDate: string;
  placementLevel: "A1" | "A2" | "B1" | "B2";
  items: Array<{
    id: string;
    lessonId: string;
    order: number;
    reason: string;
    status: "planned" | "in_progress" | "completed" | "skipped";
  }>;
};
```

### Practice attempt
```ts
type PracticeAttempt = {
  id: string;
  activityId: string;
  startedAt: string;
  completedAt?: string;
  durationMs: number;
  score?: number;
  errorTags: string[];
  status: "completed" | "partial" | "abandoned";
};
```

### Speaking session (metadata only)
```ts
type SpeakingSession = {
  id: string;
  mode: "free_talk" | "role_play";
  scenarioId?: string;
  startedAt: string;
  endedAt?: string;
  status: "active" | "completed" | "partial" | "interrupted";
  turnCount: number;
};
```

Do not add raw audio or full transcript fields to these default contracts.

## 5. SQLite and migration contract

[PROPOSED]
- Use explicit monotonically increasing `user_version`.
- Each migration runs in a transaction where supported.
- Migration is repeat-safe or recorded as applied exactly once.
- Never reuse a removed column/ID with a new meaning.
- Keep content-pack schema version independent of SQLite schema version.
- Test every supported upgrade path and process kill during migration.
- Preserve learner records when content packs update or are removed.
- SQLCipher is optional; key lifecycle must be approved before enabling.

## 6. Native runtime contracts

```ts
type RecognitionResult = {
  text: string;
  words?: Array<{ token: string; startMs: number; endMs: number; confidence?: number }>;
  confidence?: number;
  language: "en";
};
interface SpeechRecognizer {
  transcribe(input: AudioUtteranceHandle, options: { language: "en" }): Promise<RecognitionResult>;
}
interface TutorEngine {
  respond(input: {
    learnerLevel: "A1" | "A2" | "B1" | "B2";
    policyVersion: string;
    scenarioId?: string;
    recentTurns: Array<{ role: "learner" | "tutor"; text: string }>;
    targetWords: string[];
  }): Promise<{ text: string; source: "model" | "script"; safe: boolean }>;
}
interface PackManager {
  getState(packId: string): Promise<"missing" | "queued" | "downloading" | "verifying" | "installed" | "failed">;
  download(packId: string): Promise<void>;
  delete(packId: string): Promise<void>;
}
```

These are boundary examples, not a binding framework/package decision. Audio handle must not expose arbitrary filesystem paths to UI. Tutor output is validated and sanitized before display or TTS.

## 7. Error contract

Use the shared envelope in `ERROR_HANDLING_AND_RECOVERY.md`. No raw native error strings or user content should cross into telemetry.

## 8. Content pack contract

Content schema must include stable IDs, schema version, locale, CEFR level, item type, content references, attribution/license metadata and integrity information. Exact item-level schema should be aligned with the Educational Content Library and Learning System documents; do not duplicate conflicting schemas here.

## 9. Future account/admin APIs

[OPEN] Authentication, account storage, sync and admin API are excluded from this MVP contract. Any future proposal must separately define:
- Identity provider and account lifecycle.
- Server-side authorization and roles.
- Token/session expiry and revocation.
- Device replacement and recovery.
- Consent and deletion implications.
- Offline behavior and conflict resolution.
- Rate limits, abuse controls, audit trail and breach response.

## 10. Contract verification

- [ ] JSON schema fixtures cover valid, invalid, oversized and unknown-version manifests.
- [ ] Every pack hash is verified before install.
- [ ] Dependency graph cycle and missing dependency tests exist.
- [ ] Local contract validation is strict at persistence boundaries.
- [ ] Migration compatibility tests exist.
- [ ] Native interfaces return typed failures.
- [ ] No audio/transcript field appears in remote event schema.
- [ ] Example URLs/hashes are never shipped as production values.
