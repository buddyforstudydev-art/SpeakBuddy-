# SpeakBuddy — Architecture and product decision log

**Branch:** feat/android-frontend-foundation  
**Last updated:** 7 December 2026  
**Authority:** Product-owner decisions and approved architecture records. This log does not replace curriculum/editorial, language, legal/licensing or security review.

## Content schema and lifecycle decisions

| ID | Product-owner status | Approved design direction | Independent review / implementation gate |
|---|---|---|---|
| DEC-01 | ACCEPTED | Versioned JSON is the canonical structured interchange and pack-build input; CSV is optional for flat-table editing. | Exact schema/fields remain in Task 10; structural validation is required. |
| DEC-02 | ACCEPTED | Learning Path → CEFR Level → Unit → optional Module → Lesson → ordered Activity instances. Reusable task/exercise/speaking-task definitions are referenced by Activity, not a competing progression hierarchy. | Curriculum/English editorial lead validates hierarchy and Activity/Task terminology. |
| DEC-03 | ACCEPTED | Reusable entities remain separate from lessons. MVP foundation includes vocabulary entries/senses/forms, examples/phrases, grammar topics, dialogues/scenarios, speaking-task and exercise definitions, listening items/assets, and source/revision governance. Advanced pronunciation entities optional; detailed assessment/rubrics deferred. | Curriculum/editorial validates required/optional MVP entities. |
| DEC-04 | ACCEPTED | Immutable UUIDv7 identity plus append-only positive integer revision. Historical lessons/attempts pin exact (id, revision). | Editorial review of historical reproducibility; implementation gated by Task 10. |
| DEC-05 | ACCEPTED | Council of Europe CEFR descriptors; base bands Pre-A1–C2; optional plus-level descriptor nuance. Seven product competencies are separate many-to-many tags. Prerequisites are explicit hard/recommended edges in an acyclic graph; hard gating needs separate progression approval. | Curriculum/English editorial validates mappings and prerequisites; no learner score/weight approved. |
| DEC-06 | ACCEPTED | Auditable editorial state machine with per-gate reviewer evidence, independent review, justified not-applicable decisions, revision re-review and fail-closed publication. | Curriculum/editorial, language and legal reviewers confirm their gates and roles. |
| DEC-07 | ACCEPTED | W3C PROV-style entity/activity/agent provenance; per-source/per-asset rights evidence; SPDX expression where applicable; unknown/ambiguous/expired rights block release. | Legal/licensing reviewer approves each external source/asset; no asset is cleared by this decision. |
| DEC-08 | ACCEPTED | Assessment records contain versioned references to tasks, competencies, rubric/evidence schemas and attempt policy only. No CEFR cut score, weight, confidence/mastery threshold or automatic progression rule is approved. | Assessment/teacher-calibration review before scoring, placement or mastery implementation. |
| DEC-09 | ACCEPTED | BCP 47 language tags, deterministic reviewed fallback, structured reviewed regional/spelling/lexical/pronunciation variants and no single accent target. | Hindi and other language reviewers approve actual translations/variants. |
| DEC-10 | ACCEPTED | Separate SemVer dimensions for content schema, manifest schema and immutable packs; tested app/schema compatibility; JSON Schema 2020-12 structural validation; signed release manifest plus per-asset SHA-256 integrity checks. | Engineering/security finalizes manifest, origin allowlist, signature/key lifecycle and compatibility matrix in pack-delivery work. |

## Superseding note — DEC-02 Activity/Task boundary

The earlier DEC-02 record was partial because Activity/Task placement had not been resolved. Under the product owner's 7 December standing direction to apply the recommended production-grade model, the progression hierarchy is now accepted through ordered Activity instances under Lesson. Reusable exercise, speaking-task and other task definitions remain separate entities referenced by activity instances. This resolves the hierarchy ambiguity without introducing a second course hierarchy.

## Approval semantics

- ACCEPTED means the product owner approved the design direction.
- It does not mean the curriculum/English editorial lead, Hindi reviewer, legal/licensing reviewer, assessment-calibration reviewer or engineering/security reviewer has signed off.
- Task 10 remains BLOCKED until required curriculum/editorial sign-off is recorded and the canonical schema can be finalized.
- Legal review remains specific to each external source, model, voice, dataset, audio file or other asset.
- No vocabulary corpus, assessment threshold, CEFR learner mapping, score, external license or asset is approved solely by this log.
- Canonical schema implementation, production content import, publishing, download and installation remain gated.

## Architecture decision records
- ADR-008 — Immutable content identity and revision policy.
- ADR-009 — CEFR, competency and prerequisite metadata model.
- ADR-010 — Content editorial lifecycle and release gates.
- ADR-011 — Content provenance, attribution and redistribution rights.
- ADR-012 — Assessment metadata boundary.
- ADR-013 — Localization and accepted language variants.
- ADR-014 — Content-pack versioning and compatibility policy.

## Standards references
- RFC 9562 UUIDs: https://www.rfc-editor.org/rfc/rfc9562
- Council of Europe CEFR descriptors: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors
- W3C PROV-DM: https://www.w3.org/TR/prov-dm/
- IETF BCP 47: https://www.rfc-editor.org/info/bcp47/
- SPDX License List: https://spdx.org/licenses/
- Semantic Versioning 2.0.0: https://semver.org/spec/v2.0.0.html
- JSON Schema Draft 2020-12: https://json-schema.org/draft/2020-12/


## BL-15 — Android pack-transfer execution policy

| Item | Product-owner status | Accepted direction | Implementation / verification boundary |
|---|---|---|---|
| BL-15 | ACCEPTED — policy direction | API 34+ long user-initiated downloads use UIDT; WorkManager remains for short/interruptible work and the below-API-34 compatibility path; one active pack transfer; user initiation only; unmetered by default with one-transfer metered override; explicit pause/resume/cancel; bounded retry; local durable state and atomic verified install. | ADR-015. Policy documentation is IMPLEMENTED — NOT VERIFIED. Native implementation is gated by BL-12/13/14 and the approved pack manifest/artifact contract. |

The platform scheduler runs on the learner's device. This decision does not introduce a paid server worker, backend queue, cloud learner API or audio/transcript upload.

## Architecture decision records — pack delivery
- ADR-015 — Android pack-transfer execution, pause/cancel and network policy.
