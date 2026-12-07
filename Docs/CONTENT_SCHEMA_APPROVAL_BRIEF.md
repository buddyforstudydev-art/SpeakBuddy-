# SpeakBuddy canonical content schema — approval brief

**Document ID:** SB-DEC-CONTENT-001  
**Version:** 0.2 — product-owner design direction recorded; specialist review pending  
**Prepared:** 7 December 2026  
**Related tasks:** Task 09 (requirements reconciliation — TESTED); Task 10 (canonical schema/editorial lifecycle — BLOCKED pending approval)  
**Decision status:** NOT APPROVED — no canonical schema is established by this brief

## 1. Decision requested

Approve, reject or revise the proposed baseline for the MVP content schema and editorial lifecycle so engineering can implement one consistent contract. This decision must be made with product-owner and curriculum/editorial review. Legal/licensing review remains a separate required gate for externally sourced records/assets.

This brief is a decision aid. It does not itself approve schema fields, CEFR mappings, assessment rules, content licenses or a production curriculum.

## 2. Current constraints that must be preserved

The parent `Docs/Product & Engineering Documentation Pack.md` is Draft v0.1 / for review, and remains the parent source document. Companion specifications contain useful proposals, but their own authority labels still apply.

The reconciled baseline preserves these constraints:

- Android-first, offline-first spoken-English product for false beginners, with regional-medium learners as the secondary early segment.
- MVP diagnostic target range A1–B2; the longer-term curriculum direction spans Pre-A1–C2. These are different scope horizons, not a single placement guarantee.
- Seven competencies remain separate: listening comprehension, speaking fluency, pronunciation/intelligibility, grammar in use, vocabulary, interaction, and discourse/coherence.
- Lesson completion is distinct from mastery and CEFR progression. No activity count, streak, single quiz or single AI conversation can promote a learner.
- Core MVP activities: Repeat, Read aloud, Sentence completion, Quick-fire Q&A, Listen-and-pick and Guided dialogue.
- Parent requires a 3,000-word vocabulary system. The proposed 200/400/600/800/1,000 level distribution is not an official CEFR standard and is not approved by this brief.
- Audio remains on-device; content/model packs must support offline use after installation. Third-party content, audio, datasets, voices and models require asset-specific rights review.

## 3. Proposed decisions for review

The following are review recommendations grounded in the existing specifications. Each remains **PROPOSED** until accepted by the required reviewers.

| Decision ID | Area | Proposed baseline to accept, reject or revise | Consequence if left open |
|---|---|---|---|
| DEC-01 | Canonical authoring/interchange | Use versioned JSON records as the canonical structured interchange and pack-build input. CSV may be an optional flat-table editing aid. The application may use validated runtime types/normalized local representations, but these must preserve the same record contract. | Importers, validators, pack builders and admin tools can diverge into incompatible models. |
| DEC-02 | Curriculum hierarchy | Adopt the Learning System ordering: Learning Path → CEFR Level → Unit → optional Module → Lesson → ordered Activity instances. Reusable task/exercise definitions are referenced by Activity rather than forming a competing progression hierarchy. Treat the Content Library's Curriculum → CEFR Level → Module → Unit → Lesson diagram as an alternative presentation hierarchy, not a competing progression model. | Module/unit ordering and stable parent references remain inconsistent across sources. |
| DEC-03 | Reusable entity scope | Keep reusable entities separate from lessons: vocabulary entry, word sense, word form, example sentence, phrase, grammar topic, pronunciation item, listening item/asset, conversation scenario, dialogue, speaking task, exercise, assessment definition, content source and content revision. Confirm which are required in the first MVP pack and which may be optional/Phase 2. | Validators may hard-require fields or entities that are not needed for the approved MVP. |
| DEC-04 | Stable identity and revision | Give each reusable record a stable unique ID; represent content corrections as explicit revisions/versions. A lesson/attempt must retain the exact content version used so later edits cannot silently rewrite historical learner results. Decide the ID character set/namespace and version format during schema design. | Duplicate identity, broken references and non-reproducible historical attempts. |
| DEC-05 | CEFR and competencies | Support CEFR labels Pre-A1, A1, A2, B1, B2, C1 and C2 as curriculum metadata; support the seven competency IDs as separate many-to-many mappings from objectives/tasks/assessment definitions. Keep MVP diagnostic range A1–B2 distinct from long-term curriculum coverage. | Lessons, tasks and evidence cannot be compared consistently; accidental overall scores may be invented. |
| DEC-06 | Editorial lifecycle | Use the review sequence proposed in the Content Library: Proposed → Drafted → Linguistically reviewed → Level/pedagogy reviewed → Hindi reviewed where applicable → Licensing cleared → Schema/automated QA passed → Approved for release → Published in a content pack. Any non-applicable review stage must have a recorded reason; external-content licensing review cannot be skipped. Approve or revise exact state identifiers and role permissions. | A record may appear production-ready without complete language, level, translation, rights or QA review. |
| DEC-07 | Provenance and rights | Each external source/asset must identify its exact resource, provider/creator, license/version, license evidence, commercial-use, modification and redistribution status, attribution and share-alike obligations, model/voice/dataset restrictions where applicable, review date, reviewer and affected record IDs. Unclear commercial or redistribution rights block release. | Attribution may be mistaken for permission; unlicensed assets could enter commercial packs. |
| DEC-08 | Assessment metadata boundary | Allow assessment records to reference task IDs, competency IDs, rubric ID/version, evidence requirements and retry policy. Do not encode CEFR cut scores, confidence thresholds, mastery thresholds or competency weights until the separate assessment/teacher-calibration decision is approved. | A content schema could accidentally hard-code unvalidated scoring rules. |
| DEC-09 | Localization and accepted variants | Store authored Hindi explanations and other approved localized fields as explicitly localized content; preserve accepted language/pronunciation variants as structured reviewed values. Do not treat a single “native accent” as the target. | Localization, accepted variants and intelligibility guidance become inconsistent or culturally narrow. |
| DEC-10 | Pack compatibility | A pack must declare schema version, content version, compatibility range, stable IDs/references, source/rights status, asset hashes and release status. Exact manifest field names, signing policy, origin and compatibility algorithm remain subject to the pack-delivery approval task. | Schema and delivery contracts become coupled without compatibility guarantees. |

## 4. Source conflicts requiring an explicit resolution

| Conflict | What the source documents currently say | Proposed resolution for approval |
|---|---|---|
| Hierarchy | Learning System places Unit before optional Module; Content Library diagram places Module before Unit. | Use Unit as the curriculum/progression grouping and Module as optional organizational grouping. |
| Curriculum range | Curriculum proposal covers Pre-A1–C2; MVP diagnostic estimates A1–B2. | Support all seven levels in the model; initially target reviewed MVP content/placement within the approved MVP scope. Do not force out-of-range learners into A1 or B2. |
| Vocabulary allocation | Parent calls for a 3,000-word system; curriculum proposes level allocation 200/400/600/800/1,000. | Approve the 3,000-entry system direction separately from the proposed allocation. The allocation needs linguistic/corpus review before use. |
| Completion and mastery | Lesson lifecycle can record completion; Learning System says mastery needs sufficient defined competency evidence. | Keep separate fields/states and do not derive mastery from completion. Leave thresholds configurable and unset until assessment approval. |
| Content field authority | Content Library specifies many SHOULD/MUST fields but is itself proposed for approval. | Accept/revise the record contract here; until signed off, current validators remain structural safeguards, not canonical schema approval. |
| JSON and pack contract | Content Library recommends JSON; pack granularity/origin/compatibility are still proposals/open decisions. | Decide JSON authoring interchange here; keep manifest delivery fields and static origin as a separate decision. |

## 5. MVP schema boundary recommendation

For review, separate the schema into four logical groups:

1. **Curriculum records:** learning path, CEFR level, unit, optional module, lesson, measurable objective, competency reference, prerequisite and supplemental/required classification.
2. **Reusable learning content:** vocabulary entry/sense/form, example, phrase, grammar topic, pronunciation item, listening asset, dialogue, scenario, speaking task, exercise and assessment definition.
3. **Governance records:** content source, asset rights/provenance, revision/version, review state, reviewer/approval evidence and correction/withdrawal history.
4. **Pack/build records:** schema and content version, record references, asset IDs/hashes, compatibility metadata and release state.

This grouping is a conceptual recommendation, not a final table or JSON schema. Task 10 should approve required/optional fields and relationships; Task 11 must separately approve stable identifiers, CEFR/competency mappings and prerequisite rules; Task 12 must separately approve provenance/rights metadata and review evidence.

## 6. Explicitly out of scope for this approval

This decision must not silently approve:

- A final Core-3000 list, word-sense inventory or CEFR distribution.
- Numerical lesson, unit, mastery, confidence, diagnostic or CEFR promotion thresholds.
- The diagnostic rubric's calibration or the parent 80%-within-one-band provisional target as achieved.
- A VAD, STT, LLM, TTS, pronunciation model, vendor, voice or device performance target.
- Commercial use of any dictionary, corpus, audio, dataset, model or voice without resource-specific rights evidence.
- A cloud learner backend, audio/transcript upload, cloud AI or mandatory account/sync system.
- Production Debate or Group Discussion; current routes remain scripted text-only previews and Phase 2 approval is separate.
- An admin editor implementation or a released content pack.

## 7. Review outcome and sign-off record

Record one outcome for each decision ID in Section 3: **ACCEPT**, **REVISE** (with replacement wording), or **REJECT**. The product owner has now given standing direction to use the recommended production-grade baseline for all remaining decisions. Specialist review and implementation gates remain separate.

### Product-owner decision log (7 December 2026)

| Decision ID | Status | Recorded outcome | Remaining boundary |
|---|---|---|---|
| DEC-01 | **ACCEPTED** | Versioned JSON is the canonical structured interchange and pack-build input; CSV remains an optional flat-table editing aid. | Exact schema/fields are finalized only after specialist review. |
| DEC-02 | **ACCEPTED** | Learning Path → CEFR Level → Unit → optional Module → Lesson → ordered Activity instances. Reusable exercise/speaking-task definitions are referenced by Activity rather than creating a second progression hierarchy. | Curriculum/English editorial lead must validate hierarchy and Activity/Task terminology. |
| DEC-03 | **ACCEPTED** | Reusable content entities remain separate from lessons. MVP foundation includes vocabulary entries/senses/forms, examples/phrases, grammar topics, dialogue/scenario, speaking-task and exercise definitions, listening items/assets, plus source/revision governance. Advanced pronunciation entities are optional initially; detailed assessment/rubrics are deferred. | Curriculum/editorial review must confirm required/optional entities. |
| DEC-04 | **ACCEPTED** | Immutable UUIDv7 record ID plus append-only positive integer revision. Historical lessons/attempts pin exact (id, revision). | Curriculum/editorial review of reproducibility; implementation remains gated. |
| DEC-05 | **ACCEPTED** | Council of Europe CEFR descriptor references, Pre-A1–C2 base bands, optional plus-level descriptor nuance, separate many-to-many competency mappings, and explicit acyclic hard/recommended prerequisite edges. | Curriculum/English editorial must approve actual mappings/prerequisites. No learner scores, weights or hard progression gates are approved. |
| DEC-06 | **ACCEPTED** | Auditable editorial state machine with per-gate reviewer evidence, independent review, justified not-applicable decisions, revision re-review and fail-closed publication. | Curriculum/editorial, language and legal reviewers must approve their gate definitions and roles. |
| DEC-07 | **ACCEPTED** | W3C PROV-style entity/activity/agent provenance, per-source/per-asset rights evidence, SPDX expression where applicable, and fail-closed treatment of unknown/ambiguous/expired rights. | Legal/licensing review remains mandatory for each external source and asset. No asset is cleared by this decision. |
| DEC-08 | **ACCEPTED** | Assessment records contain versioned references to tasks, competencies, rubric/evidence schemas and attempt policy only. No CEFR cut score, weight, confidence/mastery threshold or automatic progression is approved. | Assessment/teacher-calibration review is required before scoring, placement or mastery implementation. |
| DEC-09 | **ACCEPTED** | BCP 47 language tags, deterministic reviewed fallback, structured reviewed regional/spelling/lexical/pronunciation variants and no single accent target. | Hindi and other language reviewers must approve actual translations and variants. |
| DEC-10 | **ACCEPTED** | Separate SemVer dimensions for content schema, manifest schema and immutable packs; tested app/schema compatibility; JSON Schema Draft 2020-12 validation; signed release manifest and per-asset SHA-256 integrity checks. | Engineering/security must finalize manifest fields, allowed origins, signing/key lifecycle and compatibility matrix in pack-delivery work. |

### Specialist review register

| Reviewer | Required confirmation | Outcome |
|---|---|---|
| Product owner | Product direction and decisions DEC-01–DEC-10 | **RECORDED — ACCEPTED** |
| Curriculum / English editorial lead | Hierarchy, objectives, competency mapping, CEFR metadata, prerequisites, content entities and lifecycle | **PENDING** |
| Hindi language reviewer (where localization is included) | Hindi explanations, translations and accepted language variants | **PENDING** |
| Assessment / teacher-calibration reviewer | Assessment task validity, rubric, evidence sufficiency and scoring policy | **PENDING** |
| Legal/licensing reviewer | Rights evidence and commercial redistribution for each external source/asset | **PENDING — PER ASSET** |
| Engineering / security owner | Schema feasibility, versioning, validation, compatibility and signing implementation | **PENDING — IMPLEMENTATION DESIGN** |

**Task 10 remains BLOCKED.** Product-owner design direction is recorded for DEC-01–DEC-10, but curriculum/English editorial sign-off is still required before a canonical schema is finalized or implemented. Hindi review applies to localized content. Assessment calibration remains a separate gate. Legal/licensing clearance remains asset-specific and mandatory before distribution.

## 8. Related source and traceability documents

- `Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md` — SB-TRACE-001 v0.1.
- `Docs/Product & Engineering Documentation Pack.md` — parent product source, Draft v0.1 / for review.
- `Docs/Learning_System_Specification.md` — conceptual learning model; assessment/mastery thresholds OPEN.
- `Docs/Learning_Methodology_and_Curriculum_Specification.md` — proposed curriculum hierarchy and counts.
- `Docs/Diagnostic_Assessment_and_Learner_Placement_Specification.md` — proposed diagnostic and placement rules.
- `Docs/Educational_Content_Library_Specification (1).md` — proposed content entities, JSON, rights and editorial workflow.
- `Docs/AI_Learning_and_Intelligence_System_Specification.md` — proposed on-device AI runtime.
- `Docs/Personalization_and_Progress_Tracking_Specification.md` — draft personalization and progress rules.
- `Docs/PHASE_2_DECISION_REGISTER.md` — separate Debate/Group Discussion and Phase 2 approval gates.
- `Docs/DECISIONS/DECISION_LOG.md` — superseding product-owner decisions DEC-01–DEC-10.
- `Docs/CURRICULUM_EDITORIAL_REVIEW_PACKET.md` — required R1–R8 curriculum/English editorial review and sign-off record (pending).
- ADR-008 through ADR-014 — identity, curriculum metadata, editorial lifecycle, provenance, assessment boundary, localization and pack compatibility.


## 9. Superseding product-owner design baseline — 7 December 2026

The product owner gave standing direction: use the engineering recommendation for all remaining decisions, provided recommendations follow established, production-grade practice. This is recorded as product-owner approval of the design direction for DEC-04 through DEC-10 and resolves the remaining DEC-02 Activity/Task hierarchy choice. It does not grant specialist sign-off.

### DEC-02 — accepted hierarchy detail
The accepted progression hierarchy is Learning Path → CEFR Level → Unit → optional Module → Lesson → ordered Activity instances. Reusable task/exercise/speaking-task definitions remain separate entities referenced by activity instances. This avoids conflating curriculum progression nodes with reusable exercise definitions.

### DEC-04 — stable identity and immutable revisions
- Immutable UUIDv7 IDs per RFC 9562.
- Append-only positive integer record revisions; uniqueness of (id, revision).
- Published revision snapshots are immutable.
- Lesson releases and learner attempts pin exact record revisions.
- External IDs/slugs are aliases and provenance, not primary keys.
- See ADR-008.

### DEC-05 — CEFR, competencies and prerequisites
- Use Council of Europe CEFR descriptor references and stable Pre-A1, A1, A2, B1, B2, C1 and C2 band identifiers.
- Keep plus-level descriptors optional metadata, not independent overall learner placement.
- Preserve the seven SpeakBuddy competencies as a separate many-to-many taxonomy.
- Model prerequisite edges as hard or recommended and require an acyclic graph. Hard gating still needs an explicit progression-policy approval.
- Do not infer learner level, score, mastery, confidence or weights from curriculum tags.
- See ADR-009.

### DEC-06 — editorial lifecycle
Use the auditable workflow proposed in ADR-010: proposed, drafted, linguistic review, pedagogical review, localization review where applicable, rights review where external material is involved, schema QA, approved for release and published; plus changes-requested, rejected, withdrawn and archived states. Each applicable gate retains reviewer, policy version, timestamp, outcome, rationale and evidence. Independent release-critical review is required. A new revision re-enters the relevant gates. Publication fails closed when required evidence is absent.

### DEC-07 — provenance and rights
Use the W3C PROV Entity/Activity/Agent concepts. Preserve exact source references, creator/provider, source version, retrieval date, derived-from links, immutable evidence reference/digest, exact license/version/URL, attribution and share-alike terms, explicit commercial/modification/redistribution/offline rights, territory/expiry, reviewer and decision evidence. Use SPDX identifiers/expressions only where a valid SPDX match exists. Unknown or ambiguous rights block release. Attribution alone is not permission. See ADR-011.

### DEC-08 — assessment metadata boundary
Content definitions may reference task revisions, competency IDs, rubric ID/version, evidence-schema version and attempt/retry-policy version. They may not introduce CEFR thresholds, confidence cutoffs, competency weights, mastery thresholds or automatic placement/replanning. Assessment policy and teacher calibration must be approved separately. No new audio/transcript retention is authorized. See ADR-012.

### DEC-09 — localization and variants
Use IETF BCP 47 language tags; separate authored language, UI locale and regional variant. Resolve content via exact locale, approved language-only fallback, then explicitly configured product fallback. Do not silently machine-translate. Keep reviewed spelling/lexical/pronunciation variants as separate records with region, source and reviewer. Do not define one native accent as the target. See ADR-013.

### DEC-10 — pack compatibility
Keep content-schema version, manifest-schema version, pack version and record revision distinct. Use SemVer 2.0.0 for public schema/manifest/pack releases; released pack versions are immutable. Use JSON Schema Draft 2020-12 for structural validation after schema approval. Declare explicit app/schema compatibility and prove it with a tested matrix. Require signed release manifests plus per-asset SHA-256 integrity checks; hashes alone do not authenticate the publisher. Exact signature/key lifecycle and manifest contract remain for the pack-delivery task. See ADR-014.

### Standards foundation
The design recommendations use published specifications: RFC 9562 (UUIDv7); Council of Europe CEFR Companion Volume descriptors; W3C PROV-DM; IETF BCP 47 (RFC 5646/4647); SPDX License List/Expressions; Creative Commons license conditions; Semantic Versioning 2.0.0; JSON Schema Draft 2020-12; and RFC 3339 timestamps. See ADRs and standards references in Docs/DECISIONS/DECISION_LOG.md.

### Implementation and approval boundary
These are accepted product-owner design directions, not a completed canonical schema. No production content import, new content schema, publishing workflow, pack downloader/installer, diagnostic scoring, CEFR placement or speech AI is authorized by these decisions alone. Task 10 remains BLOCKED until the curriculum/English editorial lead signs off. Legal/licensing review is per asset; assessment calibration and language review remain separate gates.

### Revision history
- v0.1 — initial decision brief and proposed DEC-01–DEC-10 baselines.
- v0.2 — recorded product-owner standing approval for the recommended DEC-04–DEC-10 baselines; resolved DEC-02 Activity/Task hierarchy; added ADR-008–ADR-014 and explicit specialist-review gates.
