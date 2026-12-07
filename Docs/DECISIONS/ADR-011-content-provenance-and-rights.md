# ADR-011 — Content provenance, attribution and redistribution rights

**Status:** ACCEPTED — product-owner design direction; legal/licensing approval remains mandatory per source and asset  
**Date:** 7 December 2026  
**Decision:** DEC-07

## Context
Content may be internally authored, adapted from third-party sources or distributed with media/model assets. Attribution alone does not establish permission for commercial use, modification, offline redistribution or inclusion in an application pack.

## Decision

### Provenance model
Use the W3C PROV conceptual model:
- Entity: source resource, imported record, derived record, media asset or released pack.
- Activity: retrieval, transcription, translation, adaptation, editing, review, validation or packaging.
- Agent: author, provider, creator, editor, reviewer, rightsholder or publisher.

Record explicit derivation links from source entities to resulting records/assets. Preserve source snapshots or durable evidence references.

### Minimum per-source/per-asset evidence
- stable internal source/asset ID;
- exact source URI, provider, creator and rightsholder where known;
- source title/identifier/version/publication date where available;
- retrieval/creation timestamp and responsible agent;
- immutable source snapshot reference or evidence URI plus SHA-256 digest where legally permissible;
- derivation links to affected content records and distributed assets;
- license name, exact version and canonical license URL/terms reference;
- SPDX license identifier/expression when the license is listed by SPDX; otherwise a reviewed LicenseRef or proprietary-terms reference without inventing a match;
- exact attribution/notice text and share-alike obligations;
- reviewed permissions for commercial use, modification/adaptation, redistribution, offline distribution, sublicensing and required notices;
- restrictions, territory, term/expiry, review date, reviewer and decision evidence.

### Fail-closed release gate
1. Assess rights per source and per asset; never infer them from a website or collection.
2. Rights state distinguishes unknown, approved, restricted, denied and expired.
3. Unknown, ambiguous, non-commercial-only or non-redistributable rights block commercial pack release unless legal counsel records a specific permitted-use decision.
4. Attribution is not permission. An SPDX identifier/license URL records the declared license; it does not prove SpeakBuddy's intended distribution complies.
5. Rights changes/challenges trigger re-review and may require withdrawal from future packs. Installed-copy remediation is a separate policy.
6. Internally authored records still retain creator, creation and revision history. Third-party fields may be not_applicable with a reason.

## Rationale
W3C PROV separates entities, activities and agents for source-to-output traceability. SPDX license expressions describe known single or compound licenses. Creative Commons distinguishes attribution, non-commercial, share-alike and no-derivatives conditions; these must be evaluated against the intended distribution.

## Required tests
- Mandatory provenance for external records/assets.
- URI, timestamp, digest and rights-state validation.
- SPDX expression validation against a pinned list version.
- Unknown/missing license never defaults to permissive.
- Distribution preflight for unknown, expired, NC, ND, SA, denied and non-redistributable cases.
- Derivation references resolve; rights evidence changes invalidate cached release readiness.

## Approval boundary
The product owner approves this metadata and fail-closed policy direction. A qualified legal/licensing reviewer must approve actual rights for each external source, model, voice, dataset, audio file or other asset. No asset is cleared by this ADR.

## References
W3C PROV-DM: https://www.w3.org/TR/prov-dm/
SPDX License List: https://spdx.org/licenses/
SPDX License Expressions: https://spdx.github.io/spdx-spec/v3.0/annexes/SPDX-license-expressions/
Creative Commons: https://creativecommons.org/chooser/
