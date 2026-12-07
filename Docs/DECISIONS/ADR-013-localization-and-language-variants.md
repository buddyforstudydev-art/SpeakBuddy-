# ADR-013 — Localization and accepted language variants

**Status:** ACCEPTED — product-owner design direction; language review remains required  
**Date:** 7 December 2026  
**Decision:** DEC-09

## Context
SpeakBuddy serves Indian learners with different native languages and regional speech patterns. A free-form language string or presumed accent target cannot support consistent localization and fair accepted-variant handling.

## Decision
1. Identify localized content with IETF BCP 47 language tags (RFC 5646 and RFC 4647 matching), e.g. en, en-IN or hi-IN only where that locale has actually been authored and reviewed.
2. Separate authored/source language, learner UI locale and regional pronunciation/lexical variant.
3. Store localized fields as explicit language-tagged values. Do not silently machine-translate missing fields at runtime.
4. Use deterministic fallback: exact language tag → approved language-only fallback → explicitly configured product fallback. If none exists, show a safe source-language or unavailable state.
5. Store accepted spelling, lexical or pronunciation variants as separately reviewed records with variant type, language tag, region/context, evidence/source and reviewer.
6. Preserve the original authored form. Unicode normalization may be used for comparison/indexing, but must not rewrite source/display text.
7. Do not define one native accent as the target. Speech acceptance should prioritize intelligibility and approved linguistic evidence; pronunciation scoring remains blocked by assessment/speech gates.
8. Validate language tags against the IANA registry; private-use tags require an explicit product policy.

## Rationale
BCP 47 is the IETF Best Current Practice for identifying and matching language tags. It supports language/region distinctions without a private locale format. Explicit variant records make review and validation auditable.

## Required tests
- BCP 47 syntax/registry validation and deterministic fallback.
- Unreviewed machine translation is never exposed as approved localization.
- Duplicate/conflicting localization values are detected.
- Variant type, language tag and reviewer/source evidence are validated.
- Original source content is preserved through import/export.
- No accent target, pronunciation grade or CEFR change is inferred from localization metadata.

## Approval boundary
The product owner accepts the localization model. Hindi and other relevant language reviewers must approve actual translations, accepted forms and spoken-variant guidance. This ADR does not claim any Hindi content has been reviewed.

## References
IETF BCP 47: https://www.rfc-editor.org/info/bcp47/
RFC 5646: https://www.rfc-editor.org/rfc/rfc5646
