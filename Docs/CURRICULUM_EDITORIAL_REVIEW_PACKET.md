# SpeakBuddy — Curriculum and English Editorial Review Packet

**Document ID:** SB-REV-CURRICULUM-001  
**Version:** 0.1 — review-ready; specialist sign-off pending  
**Prepared:** 7 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Related work:** Task 10 — canonical content schema and editorial lifecycle (BLOCKED)  
**Decision authority:** Product owner has accepted design direction DEC-01–DEC-10. This packet requests the independent curriculum/English editorial review required before Task 10 can close.

## 1. Purpose and requested outcome

This packet asks a qualified curriculum/English editorial reviewer to evaluate the product-owner-approved design baseline against SpeakBuddy's existing product, learning-system, curriculum, diagnostic and content-library sources.

The reviewer must decide whether the proposed learning hierarchy, CEFR alignment method, competency taxonomy, prerequisite model, MVP content entity scope and editorial lifecycle are educationally coherent, linguistically defensible and suitable for the intended learner population.

This is a review request, not a claim of expert approval. No reviewer identity, qualifications, review result or signature has been supplied.

## 2. Product and learner context

- Android-first, offline-first spoken-English learning product.
- Primary early learner segment: false beginners.
- Secondary early segment: regional-medium learners; Hindi is the first proposed help language.
- Product direction includes communicative learning, contextual language, listening and speaking, active recall and spaced review.
- The parent specification describes six MVP lesson activity patterns: Repeat, Read aloud, Sentence completion, Quick-fire Q&A, Listen-and-pick and Guided dialogue.
- The parent product target is a 3,000-word vocabulary system; the detailed CEFR allocation remains proposed and is not an approved corpus.
- Long-term curriculum direction spans Pre-A1 through C2. The MVP diagnostic target range is A1–B2, subject to validated assessment and teacher calibration.
- Lesson completion, engagement and time spent must remain separate from demonstrated mastery and proficiency.

## 3. Authority and sources to review

| Source | Relevant sections | Authority/status |
|---|---|---|
| `Docs/Product & Engineering Documentation Pack.md` | Product scope, target learners, MVP capabilities, privacy/offline constraints | Parent source; Draft v0.1 / for review |
| `Docs/Learning_System_Specification.md` | §§3–6, 11–12 | Conceptually established learning-model baseline; exact assessment and mastery policy still OPEN |
| `Docs/Learning_Methodology_and_Curriculum_Specification.md` | §§3–5, 9–12 | Proposed curriculum baseline; counts and content allocation remain proposed |
| `Docs/Diagnostic_Assessment_and_Learner_Placement_Specification.md` | §§2–7, 13–14 | Proposed assessment design; not a validated instrument |
| `Docs/Educational_Content_Library_Specification (1).md` | §§2–5, 13–18 | Proposed content/entity/editorial specification |
| `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` | §§2–7 | Traceability matrix and conflicts; not an approval document |
| `Docs/CONTENT_SCHEMA_APPROVAL_BRIEF.md` | DEC-01–DEC-10 | Product-owner decision baseline v0.2 |
| `Docs/DECISIONS/ADR-008` through `ADR-014` | Full decision records | Accepted product-owner design direction; specialist sign-offs remain pending |

A MUST/SHOULD statement in a proposed companion document does not automatically become an approved product requirement. Identify which proposals are suitable for adoption, which need revision and which must remain open.

## 4. Proposed baseline for review

### 4.1 Learning hierarchy and Activity/Task boundary — DEC-02

**Product-owner-approved direction**

```text
Learning Path
└── CEFR Level
    └── Unit
        └── Module (optional organizational grouping)
            └── Lesson
                └── Ordered Activity instances
```

Reusable vocabulary, word senses/forms, examples, phrases, grammar topics, dialogue/scenario, speaking-task, exercise and listening definitions are separate records referenced by lessons or activity instances.

An Activity instance is the ordered occurrence/configuration inside a lesson. A reusable task/exercise definition describes the task itself and may be referenced by one or more activity instances. It is not a second progression node.

**Known source discrepancy**

- The Learning System specification places Unit before optional Module.
- The Curriculum specification's current diagram places Module before Unit.
- The Educational Content Library diagram also places Module before Unit.
- The product-owner-approved direction selects Unit before optional Module to align with the Learning System specification.

Reviewer questions:
1. Is Unit → optional Module → Lesson pedagogically coherent for a spoken-English curriculum?
2. Should Module group units, be omitted entirely or be used only for organization/presentation?
3. Does ordered Activity under Lesson represent the correct executable lesson structure?
4. Is the separation between Activity instances and reusable task/exercise definitions clear enough for authors, teachers and content editors?
5. What exceptions are needed for review, supplemental practice, assessment or activities that do not belong to a strict four-lesson unit pattern?

### 4.2 CEFR coverage and descriptor mapping — DEC-05

**Product-owner-approved direction**

- Use the Council of Europe's CEFR Companion Volume (2020) and its published descriptor scales as the reference.
- Support base curriculum bands Pre-A1, A1, A2, B1, B2, C1 and C2.
- Plus-level nuance (A2+, B1+, B2+) may be represented as optional descriptor-band metadata; it must not silently become a separate overall learner-placement scale.
- Curriculum target level/range describes intended content, not the learner's attained proficiency.
- Preserve the distinction between long-term Pre-A1–C2 curriculum coverage and MVP A1–B2 diagnostic intent.
- Do not force below-range or above-range learners into A1 or B2.

**Important interpretation**

CEFR is a descriptor-based reference framework for communicative activities, strategies and competences. It is not a ready-made SpeakBuddy lesson syllabus or a single score. The SpeakBuddy competency taxonomy below is product-specific; it is not asserted to be the Council of Europe's official competency taxonomy.

Reviewer questions:
1. Which CEFR descriptor scales are relevant to spoken-English learning outcomes (for example, oral comprehension, oral production, spoken interaction, phonological control, coherence/cohesion, sociolinguistic appropriateness and strategies)?
2. Are descriptors selected at the correct level and in the correct communicative context for Indian false beginners and regional-medium learners?
3. What source edition/descriptor references and stable citation scheme should content authors record?
4. Is optional plus-level descriptor nuance appropriate, and what evidence is needed before applying it?
5. Are Pre-A1 learner support and below-A1 routing represented without treating Pre-A1 as failure?
6. Which descriptors are unsuitable for MVP and should be deferred?

**Required output**

A reviewer-approved mapping method, not a bulk invented mapping. Each adopted objective should later reference the exact descriptor scale/reference, intended band, communicative mode/context and rationale. Actual objective-level mappings should be authored and reviewed with the curriculum corpus.

### 4.3 Seven SpeakBuddy competencies — DEC-05

The product taxonomy currently contains:

1. Listening comprehension
2. Speaking fluency
3. Pronunciation and intelligibility
4. Grammar in use
5. Vocabulary
6. Interaction
7. Discourse and coherence

**Product-owner-approved direction**

- Keep these as seven separate product-owned competency identifiers.
- Map learning objectives and activity/task definitions to one or more competencies using explicit many-to-many relationships.
- Keep intended competency coverage separate from learner evidence, proficiency estimate, mastery and assessment score.
- Do not invent competency weights or arithmetic CEFR aggregation.
- A learner may have different evidence/estimates across competencies.

Reviewer questions:
1. Are the seven dimensions educationally distinct enough for MVP, or are any overlapping/duplicative?
2. Are "speaking fluency" and "interaction" sufficiently distinguished in definitions and evidence?
3. Does "pronunciation and intelligibility" prioritize intelligibility and successful communication rather than accent reduction/native-like pronunciation?
4. Should discourse/coherence be a distinct product dimension, and what observable spoken evidence supports it?
5. What descriptors/examples define each competency at Pre-A1, A1, A2, B1 and B2 for MVP authoring?
6. Which competencies can one activity legitimately target, and what prevents one short response being over-interpreted as evidence for every mapped competency?

**Boundary:** This review does not approve learner scoring, CEFR placement, confidence thresholds, mastery thresholds, weights or automated progression.

### 4.4 Prerequisite relationships — DEC-05

**Product-owner-approved direction**

- Store prerequisites as explicit directed references between stable content IDs/revisions.
- Each edge is either `hard` or `recommended`.
- The prerequisite graph must be acyclic; self-links and missing references are invalid.
- A "hard" edge expresses a potential eligibility gate, but does not itself authorize the app to block a learner. Enforcement requires a separate progression-policy decision.
- Prerequisites must not be inferred solely from CEFR labels.

Reviewer questions:
1. What constitutes a genuine pedagogical prerequisite rather than a recommended learning order?
2. Which examples in this curriculum justify a hard prerequisite?
3. Can learners reasonably bypass or revisit a lesson without harming learning?
4. What should happen when prerequisite content is unavailable offline or is later withdrawn?
5. Should prerequisite evidence refer to lesson completion, assessed competency or another explicit condition? Do not assume mastery thresholds; those require separate assessment approval.

### 4.5 MVP content entity scope — DEC-03

**Product-owner-approved foundation**

- Vocabulary entry, word sense and word form
- Example sentence and phrase entry
- Grammar topic
- Dialogue and conversation scenario
- Speaking-task definition
- Exercise definition
- Listening item and audio asset
- Content source/provenance and revision governance records

Advanced pronunciation structures are optional initially. Detailed assessment definitions and scoring rubrics are deferred until separate assessment policy approval. Word-level pronunciation/intelligibility remains a stated product requirement, but production inference and scoring are not approved by this entity-scope decision.

Reviewer questions:
1. Is any essential MVP authoring entity missing for the six parent lesson activity patterns?
2. Which entities need to be first-class reusable records versus structured fields within another record?
3. Are word sense, word form and phrase distinctions sufficient for accurate learner-facing explanations and review?
4. Is word-level pronunciation/accepted-variant metadata sufficient for MVP, while phoneme-level analysis stays Phase 2?
5. Are listening items and audio assets represented separately enough to support independent provenance, licensing and offline packaging?
6. Which assessment-related fields are safe as references only, without implementing score/rubric policy?

**Vocabulary warning:** The proposed distribution of 200 / 400 / 600 / 800 / 1,000 entries across Pre-A1 through B2 is a planning proposal, not an official CEFR vocabulary-count standard. Do not approve it as linguistically validated by accepting the entity model. Actual Core-3000 selection, senses, frequency rationale and level assignment are a separate curation task.

### 4.6 Editorial lifecycle and review responsibilities — DEC-06

**Product-owner-approved direction**

Recommended states:

`proposed → drafted → linguistic_review → pedagogical_review → localization_review (when applicable) → rights_review (when external material/assets are involved) → schema_qa → approved_for_release → published`

Exception/terminal states: `changes_requested`, `rejected`, `withdrawn`, `archived`.

Each applicable review gate records policy version, outcome, reviewer identity/role, RFC 3339 timestamp, rationale and evidence reference. A `not_applicable` gate requires a reason and authorized reviewer. Authors cannot approve their own release-critical linguistic/pedagogical/legal gate. Published revisions are immutable; material corrections create a new revision and repeat applicable reviews. Publication fails closed when mandatory evidence is missing, failed, unknown or expired.

Reviewer questions:
1. Are linguistic and pedagogical review separate gates, and what minimum qualifications should reviewers have?
2. Which records require Hindi localization review?
3. When is pronunciation/audio review mandatory?
4. Which lifecycle gates are mandatory by entity and asset type?
5. What constitutes sufficient evidence for a reviewer decision?
6. Are the exception/withdrawal states sufficient for educational corrections, safety issues and rights challenges?
7. Can independent review be operationally achieved with the current team, and what minimum two-person controls are necessary before public release?

**Boundary:** Engineering/security must later implement the state machine and authorization rules. This packet does not approve an admin console or remote editorial backend.

## 5. Explicitly excluded from this review approval

The reviewer must not infer approval of any of the following unless separately documented with evidence:

- The proposed two-modules/six-units/24-lessons-per-level counts or 168-lesson long-term inventory.
- The proposed 3,000-word level allocation or any completed vocabulary corpus.
- A validated three-minute diagnostic, proposed four-point rubrics or placement accuracy.
- CEFR cut scores, overall-level aggregation, competency weights, confidence or mastery thresholds.
- The parent provisional target of 80% within one CEFR band of two teachers as an achieved result.
- Specific external dictionary definitions, example sentences, corpora, audio, voices, models or datasets as licensed for redistribution.
- Production speech recognition, pronunciation scoring, LLM, TTS or adaptive-plan behavior.
- Hard prerequisite enforcement in learner routes.
- Production Debate/Group Discussion; those remain a separate Phase 2 approval gate.

## 6. Required reviewer response

Complete one response for every row. Use one of:

- **ACCEPT** — approve the described curriculum/editorial direction.
- **REVISE** — provide replacement wording or the required change.
- **REJECT** — explain why the proposal is not suitable.
- **NOT APPLICABLE** — explain why and identify who authorized that exception.

| Review item | Outcome | Rationale / required change | Evidence or source reference |
|---|---|---|---|
| R1 — Learning hierarchy and Activity/Task boundary | PENDING |  |  |
| R2 — CEFR descriptor selection and level coverage | PENDING |  |  |
| R3 — Seven competency definitions and mapping | PENDING |  |  |
| R4 — Prerequisite semantics and progression implications | PENDING |  |  |
| R5 — MVP content entity scope | PENDING |  |  |
| R6 — Editorial lifecycle and reviewer responsibilities | PENDING |  |  |
| R7 — Learner-population suitability (false beginners / regional-medium learners) | PENDING |  |  |
| R8 — Explicit exclusions and unresolved educational policy | PENDING |  |  |

### Reviewer identity and sign-off

- Reviewer name: **PENDING**
- Professional role / relevant qualifications: **PENDING**
- Institution / affiliation (optional): **PENDING**
- Date and review version: **PENDING**
- Evidence reviewed (documents, descriptor references, examples): **PENDING**
- Overall result: **PENDING**
- Conditions or limitations: **PENDING**
- Reviewer confirmation/signature or traceable approval reference: **PENDING**

A review is not complete until the reviewer is identified, each applicable row has an outcome, required revisions are recorded and the reviewer supplies a traceable confirmation. Do not invent the reviewer or signature.

## 7. Acceptance criteria for the Task 10 curriculum/editorial gate

The curriculum/English editorial gate can be marked **TESTED** only when:

1. Reviewer identity and relevant role/qualifications are recorded.
2. R1–R8 have explicit outcomes and rationale/evidence.
3. The Unit/Module hierarchy conflict is explicitly resolved against the source specifications.
4. The chosen CEFR descriptor reference/edition and mapping method are explicit.
5. Seven competency definitions are accepted or revised, with no implication that they are the official CEFR taxonomy.
6. Prerequisite semantics distinguish recommendation from enforced learner eligibility.
7. Required/optional/deferred MVP entities are confirmed.
8. Editorial stages and independent reviewer roles are accepted or revised.
9. Changes have been incorporated into source specifications, decision log and ADRs without elevating unrelated proposals.
10. Legal/licensing, Hindi-language and assessment-calibration gates remain separately recorded.

Even after this review, legal review remains specific to each external source/asset, assessment calibration remains required before scoring/placement, and engineering/security still need to finalize the exact schema/manifest implementation.

## 8. Status and next action

**Packet status:** IMPLEMENTED — NOT VERIFIED (review request prepared; no specialist response recorded).  
**Task 10 status:** BLOCKED.  
**Overall backend completion:** 11/50 (22%); unchanged.

**Next exact action:** Obtain a response from a qualified curriculum/English editorial reviewer against R1–R8. Record the reviewer and evidence before changing any specialist gate to ACCEPTED/TESTED or starting canonical schema implementation.

## 9. Standards and reference material

- Council of Europe — CEFR Descriptors: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors
- Council of Europe — searchable CEFR descriptors: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search
- Council of Europe — CEFR Companion Volume, 2020: https://book.coe.int/en/education-and-modern-languages/8150-common-european-framework-of-reference-for-languages-learning-teaching-assessment-companion-volume.html
- Council of Europe — CEFR descriptive scheme: https://www.coe.int/en/web/common-european-framework-reference-languages/descriptive-scheme
- Council of Europe — CEFR and learner profiles: https://www.coe.int/en/web/lang-migrants/cefr-and-profiles

The Council of Europe describes the CEFR as a flexible reference framework whose descriptors must be selected and adapted to the learner group and context. Use validated descriptors as a reference, not as a ready-made SpeakBuddy syllabus or an automatically calibrated diagnostic.

## 10. Revision history

- v0.1 — 7 December 2026: prepared the curriculum/English editorial review packet from current repository specifications and product-owner decisions DEC-01–DEC-10. Specialist review pending.
