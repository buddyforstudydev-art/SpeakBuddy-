# ADR-010 — Content editorial lifecycle and release gates

**Status:** ACCEPTED — product-owner design direction; review roles require specialist sign-off  
**Date:** 7 December 2026  
**Decision:** DEC-06

## Context
A structurally valid record is not necessarily linguistically correct, pedagogically sound, licensed, safe or releasable. One generic approved flag cannot prove that each required review occurred.

## Decision
Use a controlled state machine with explicit transitions and per-gate review evidence.

Recommended lifecycle:
proposed → drafted → linguistic_review → pedagogical_review → localization_review (when applicable) → rights_review (when external material/assets are involved) → schema_qa → approved_for_release → published.

Exception/terminal states: changes_requested, rejected, withdrawn and archived.

Each review gate records:
- gate and policy version;
- outcome: pending, passed, failed or not_applicable;
- reviewer identity and role;
- RFC 3339 decision timestamp;
- rationale and evidence reference;
- for not_applicable, a mandatory reason and authorized approver.

Release controls:
1. Publish only when every mandatory gate for that record type/revision has passed.
2. External material/assets require a passed rights gate. Unknown, missing or expired evidence blocks publication and pack inclusion.
3. Schema QA is structural automation; it cannot replace linguistic, pedagogical, localization or rights review.
4. Authors cannot approve their own release-critical review gates. Independent review is required.
5. Published revisions are immutable. A material edit creates a new revision and reruns applicable gates.
6. Rights challenges, safety defects or material correctness issues can withdraw a published revision; future pack builds must honor withdrawal.
7. Transitions are authorized and audited. Arbitrary status changes fail closed.

## Rationale
A state machine makes invalid transitions testable. Per-gate evidence prevents a single status field from impersonating a complete review. Independent review reduces self-approval risk. Immutable revisions retain exactly what was reviewed and released.

## Required tests
- Transition table and role authorization.
- Mandatory gate matrix by record and asset type.
- No publication with missing, failed, pending or expired evidence.
- not_applicable requires a reason and authorized reviewer.
- Author self-approval is rejected.
- New revisions return to required review stages.
- Withdrawn/revoked items are excluded from new release manifests.
- Append-only audit history and RFC 3339 timestamps.

## Approval boundary
The product owner accepts this release-control direction. Curriculum/English editorial, Hindi language and legal/licensing reviewers must approve their respective roles, gates and exceptions before implementation/release. This does not create an admin console or remote editorial backend.

## Reference
RFC 3339 timestamps: https://www.rfc-editor.org/rfc/rfc3339
