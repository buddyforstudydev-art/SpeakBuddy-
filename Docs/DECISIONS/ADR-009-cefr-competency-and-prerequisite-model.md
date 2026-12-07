# ADR-009 — CEFR, competency and prerequisite metadata model

**Status:** ACCEPTED — product-owner design direction; curriculum/editorial validation remains required  
**Date:** 7 December 2026  
**Decision:** DEC-05

## Context
SpeakBuddy must support long-term Pre-A1–C2 curriculum coverage while preserving a narrower MVP diagnostic scope and seven separate learning competencies. Curriculum metadata must not be mistaken for learner proficiency, assessment or mastery.

## Decision

### CEFR metadata
1. Use stable identifiers for the base bands: pre-a1, a1, a2, b1, b2, c1 and c2; display labels are separate presentation values.
2. Reference the Council of Europe's CEFR Companion Volume (2020) and descriptor identifiers/edition rather than inventing numerical CEFR scores or a private descriptor taxonomy.
3. If a reviewed curriculum needs plus-level nuance (A2+, B1+, B2+), store it as optional descriptor-band metadata, not as a new overall learner level or automatic placement state.
4. Target bands/ranges are curriculum metadata only. They do not establish a learner's actual level.
5. Keep MVP diagnostic target scope A1–B2 distinct from long-term curriculum coverage Pre-A1–C2. Never force out-of-range learners into A1 or B2.

### Competency mapping
1. Preserve the seven SpeakBuddy competencies as a product-owned taxonomy: listening comprehension, speaking fluency, pronunciation/intelligibility, grammar in use, vocabulary, interaction, and discourse/coherence.
2. Model explicit many-to-many mappings between learning objectives, activities/tasks and (when separately approved) assessment definitions.
3. Each mapping identifies the competency and instructional objective/context. Do not store one opaque overall competency label.
4. Competency tags express intended instructional coverage, not learner attainment, mastery or weights.

### Prerequisites
1. Model prerequisites as explicit directed references between stable content IDs/revisions, with relation kind hard or recommended.
2. A hard edge expresses a possible eligibility gate; a recommended edge expresses instructional ordering only.
3. Validate the graph as acyclic; reject self-reference, missing references and cycles.
4. Metadata alone does not authorize learner-facing blocking. Enforcement requires separate progression-policy approval.
5. Record editorial rationale and provenance; do not infer prerequisite edges from CEFR labels.

## Rationale
The Council of Europe CEFR is descriptor-based and describes communicative contexts, tasks and competences, not one numerical score. Pre-A1 was introduced in the Companion Volume. SpeakBuddy's seven competencies remain a separate product taxonomy. Explicit prerequisite edges are testable, while cycle checks prevent impossible paths.

## Required tests
- Strict enum and descriptor-reference validation.
- No placement/mastery side effect from curriculum metadata.
- Many-to-many mapping uniqueness.
- Prerequisite references resolve to immutable revisions.
- Cycle, self-edge, missing-node and hard/recommended behavior tests.
- Out-of-range placement is not coerced to a curriculum endpoint.

## Approval boundary
The product owner accepts this model. Curriculum/English editorial review must validate competency definitions, descriptor references, target bands and actual prerequisite relationships. No scoring threshold, weight or learner gating policy is approved.

## References
Council of Europe CEFR descriptors: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors
CEFR Companion Volume: https://www.coe.int/en/web/education/-/common-european-framework-of-reference-for-languages-learning-teaching-assessment-14
