# ADR-008 — Immutable content identity and revision policy

**Status:** ACCEPTED — product-owner design direction; canonical schema implementation remains gated  
**Date:** 7 December 2026  
**Decision:** DEC-04

## Context
Reusable records are referenced by lessons, activities, vocabulary and practice. Editing a published record in place can change the meaning of historical learner attempts and make prior learning evidence irreproducible.

## Decision
1. Assign each reusable content record one immutable UUIDv7 ID at the trusted authoring/import boundary.
2. Add an independently increasing positive integer revision, starting at 1. The logical revision key is the pair (id, revision).
3. Published revisions are immutable. Corrections create a new revision under the same record ID; they never overwrite a prior snapshot.
4. Lessons, pack releases and learner attempts pin the exact record ID and revision they consumed. Historical references never resolve through a mutable latest alias.
5. Human-readable slugs and external source IDs are secondary aliases, not primary keys. Preserve external IDs as provenance and map them to an internal ID.
6. Keep content-schema version, record revision and pack version as separate version dimensions.
7. Material changes to meaning, instructional correctness, rights or assessment interpretation trigger the relevant review gates again.
8. Enforce database uniqueness for IDs and (id, revision). UUIDs are identifiers, never secrets or authorization tokens.

## Example (illustrative, not a canonical schema)
    {
      "schemaVersion": "1.0.0",
      "recordType": "lesson",
      "id": "0195b8d4-1234-7abc-8def-123456789012",
      "revision": 3
    }

An attempt referencing revision 1 must continue to resolve revision 1 after revision 3 is published.

## Rationale and trade-offs
RFC 9562 standardizes UUIDv7, combining a Unix-millisecond time component with random uniqueness bits. This suits distributed authoring/import and supports time-ordered indexing. Its embedded creation time is acceptable for public content identifiers, but UUIDv7 must never be used as a security capability. Append-only revisions improve auditability, rollback and reproducible learning history. The cost is retaining prior revisions and validating immutable references.

## Required tests
- UUID version/variant/format validation and database uniqueness.
- Positive revision validation and unique (id, revision) constraint.
- Duplicate import/replay is idempotent only when identity and content digest agree; conflicting content for the same revision fails closed.
- Published revisions cannot be mutated.
- Historical attempts retain their exact revision after a new revision is published.
- Retirement does not cascade-delete historical attempt evidence.
- Revision creation records an actor, timestamp and reason.

## Approval boundary
The product owner accepts this design direction. Curriculum/editorial reviewers must confirm that revision pinning preserves intended pedagogical and assessment history. Implementation remains gated by Task 10.

## Reference
RFC 9562 — UUIDs, especially UUIDv7: https://www.rfc-editor.org/rfc/rfc9562
