# ADR-012 — Assessment metadata boundary

**Status:** ACCEPTED — product-owner design direction; rubric and calibration remain unapproved  
**Date:** 7 December 2026  
**Decision:** DEC-08

## Context
Content records need to describe which tasks may participate in future assessment. They must not embed unvalidated scoring, confidence or CEFR placement policies.

## Decision
Assessment-definition records may reference:
- stable assessment-definition ID and immutable revision;
- task/activity IDs and exact revisions;
- SpeakBuddy competency IDs;
- rubric ID and immutable rubric version (reference only until approved);
- evidence-requirement schema/version and supported evidence categories;
- retry/attempt-policy ID and version;
- assessment purpose and curriculum scope;
- provenance and reviewer records.

Exclude from the canonical content baseline until separate assessment-policy approval:
- CEFR cut scores or level-conversion formulae;
- competency weights or aggregation formulae;
- confidence thresholds, minimum evidence counts or mastery thresholds;
- automatic promotion/demotion and plan-replanning thresholds;
- unsupported phoneme/word-level pronunciation grades.

Assessment content, evidence capture, evaluation policy and learner result are separate contracts. A task's competency mapping does not prove learner attainment. No raw audio, transcript or new remote assessment endpoint is introduced. Any future evidence retention requires an explicit privacy/data-minimization decision.

## Rationale
This boundary permits assessment relationships to be authored without silently making educational measurement policy. Versioned references preserve reproducibility and allow future rubric changes without rewriting historical attempts.

## Required tests
- Assessment references resolve to immutable definitions/task revisions.
- Competency IDs belong to the approved taxonomy.
- Missing/unapproved rubric references cannot be used for scoring.
- Structural metadata alone cannot generate CEFR level, mastery or learner progression.
- Any future attempt retains the exact assessment/content versions.
- Unapproved evidence modalities/retention are rejected.

## Approval boundary
The product owner accepts the metadata boundary. Curriculum/assessment specialists and teacher-calibration reviewers must approve actual rubrics, task validity, confidence rules and progression policy before production assessment or placement implementation.
