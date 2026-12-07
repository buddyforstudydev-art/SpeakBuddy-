# ADR-014 — Content-pack versioning and compatibility policy

**Status:** ACCEPTED — product-owner design direction; detailed manifest/signing contract remains a later engineering task  
**Date:** 7 December 2026  
**Decision:** DEC-10

## Context
Content records, content schemas, manifests, packs and installed app versions evolve independently. One version number cannot safely represent them all. Structural validation alone is not release/installation authorization.

## Decision

### Separate version dimensions
- contentSchemaVersion: SemVer 2.0.0 for the canonical content-record contract.
- manifestSchemaVersion: SemVer 2.0.0 for the pack-manifest contract.
- packId: immutable stable pack identity.
- packVersion: SemVer 2.0.0; a released pack version is immutable.
- record id/revision: immutable UUIDv7 plus append-only integer revision (ADR-008).
- appCompatibility: explicit minimum-inclusive and maximum-exclusive app-version bounds, parsed as SemVer.
- dependencies: explicit pack IDs and compatible version constraints; dependency graphs must be acyclic.

### Compatibility and validation
1. Each pack declares its supported content-schema version and app-compatibility range.
2. Reject unsupported schema/manifest major versions, incompatible app versions, unknown critical fields and unresolved required dependencies.
3. Prove compatibility with a tested matrix; do not infer it from numeric ordering alone.
4. Use JSON Schema Draft 2020-12 for structural validation after canonical schemas are approved. Declare the dialect and stable schema identifiers; business rules require additional validation.
5. Released packVersion is immutable. Use patch for backward-compatible content corrections, minor for backward-compatible additive content, major for incompatible schema/consumer expectations.
6. Every distributed asset declares byte size and SHA-256 digest. A digest checks file integrity relative to a trusted manifest; it does not authenticate the publisher.
7. Require an authenticated publisher/release manifest (digital signature and trusted-key policy) before installation. Algorithm, key bootstrap/rotation/revocation and exact fields are finalized in the dedicated pack-delivery task. HTTPS and SHA-256 alone are not publisher authentication.
8. A release manifest may include only content that passed editorial and applicable rights gates. ready_for_pack_build is not approved_for_release, published or installed.

## Rationale
SemVer provides consistent compatibility semantics for public contracts and immutable releases. JSON Schema 2020-12 is a published structural-validation dialect. Separating record revisions, schema versions, manifest versions and pack releases prevents version conflation. Signatures authenticate the release statement; hashes verify asset bytes.

## Required tests
- SemVer parsing and increment-policy tests for each version dimension.
- Compatibility matrix across app/schema/manifest versions.
- Unsupported major versions fail closed.
- Required references/dependencies resolve and dependency cycles are rejected.
- Released pack versions cannot be mutated.
- Asset hash mismatch prevents availability/installation.
- Missing, invalid or untrusted manifest signature prevents installation.
- Build readiness cannot bypass editorial, rights or release approval.

## Approval boundary
The product owner accepts this compatibility direction. Engineering/security must finalize manifest fields, signing key lifecycle, allowed origins, compatibility algorithm and migration behavior in the pack-delivery task. This ADR authorizes no downloader, publisher or installer.

## References
Semantic Versioning 2.0.0: https://semver.org/spec/v2.0.0.html
JSON Schema Draft 2020-12: https://json-schema.org/draft/2020-12/
