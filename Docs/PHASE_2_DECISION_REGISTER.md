# SpeakBuddy — Phase 2 Decision Register

**Updated:** 5 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Status:** Review preparation; no unresolved policy, curriculum or assessment decision is approved by this register  
**Related:** `PHASE_2_DEBATE_AND_GROUP_DISCUSSION_PRODUCT_BRIEF.md`, `PHASE_2_DEBATE_AND_GROUP_DISCUSSION_UX_FLOW_INVENTORY.md`

## 1. Purpose and authority

This register prepares the separate review required by roadmap step 16. The parent Product & Engineering Documentation Pack remains Draft v0.1 and authoritative for source requirements. Proposed companion-document behavior stays proposed until explicitly reviewed.

This register distinguishes:
- **SOURCE:** explicitly established by the parent pack or its accepted architecture.
- **PLANNING DEFAULT:** selected to guide UX/design planning; not a legal, curriculum or assessment approval.
- **OPEN:** requires a named decision/reviewer before production implementation.
- **GATE:** evidence/dependency that must pass before feature implementation or release.

## 2. Confirmed planning defaults

| ID | Planning default | Status / boundary |
|---|---|---|
| P2-D01 | Deliver both AI Debate and simulated AI Group Discussion | Planning default aligned with FR-13; Phase 2 only |
| P2-D02 | Group discussion contains three AI participants plus the learner | Planning default; not a source requirement |
| P2-D03 | Voice-first interaction with a complete text fallback | Planning default; voice depends on a verified on-device speech runtime |
| P2-D04 | Detailed feedback after the session | Planning default; no numeric score without approved rubric |
| P2-D05 | Start from a reviewed offline topic library | Planning default; topic corpus and review still open |
| P2-D06 | AI turns are sequential and clearly simulated | Planning default aligned with the specification's anti-overlap and transparency principles |
| P2-D07 | Keep the existing five-tab navigation; surface both experiences under Practice | UX planning default; route placement requires design review |
| P2-D08 | Keep real-person rooms out of scope; they remain Phase 3 | Source boundary |

## 3. Source requirements that must be preserved

| ID | Requirement | Source |
|---|---|---|
| P2-S01 | AI debate and group discussion are Phase 2 and unlock at about B1 | Parent PRD FR-13 |
| P2-S02 | AI inference remains on-device; audio never leaves the device | Parent architecture/security requirements |
| P2-S03 | Offline use after required packs are installed; every AI feature has a scripted fallback | Parent architecture |
| P2-S04 | Simulated AI participants must not be represented as real people | Specialized Learning spec §5.5 [PROPOSED behavior, retained as product safety requirement for this plan] |
| P2-S05 | No simultaneous AI voices; keep disagreement respectful and invite quieter learners | Specialized Learning spec §5.5 [PROPOSED] |
| P2-S06 | Debate must be balanced, age-appropriate, challenge reasoning rather than the learner, and not score ideology | Specialized Learning spec §5.6 [PROPOSED] |
| P2-S07 | Language performance and reasoning quality are separate dimensions | Specialized Learning spec §§5.5–5.6 [PROPOSED] |
| P2-S08 | A single debate result must not assign general CEFR placement | Specialized Learning spec §5.6 [PROPOSED] |
| P2-S09 | Low-confidence speech recognition must request a repeat, not produce unreliable correction | Parent AI/security specifications |
| P2-S10 | No cloud AI, cloud speech processing or learner audio/transcript upload | Parent architecture and privacy requirements |

## 4. Product, curriculum and UX decisions still open

| ID | Decision required | Proposed safe default for review | Decision authority / evidence |
|---|---|---|---|
| P2-O01 | Exact B1 eligibility/unlock rule | Do not hardcode a score or unlock automatically until a validated placement/access rule exists; use a clearly labelled preview or gated state | Product owner + assessment/curriculum reviewer |
| P2-O02 | Topic selection and approved topic inventory | Small, teacher-reviewed, neutral offline starter set; no unconstrained generated topics as default | Product owner + curriculum reviewer |
| P2-O03 | Debate format, time limits, number of turns and retry rules | Short structured stages with optional preparation; exact limits remain undecided | Product owner + curriculum reviewer |
| P2-O04 | Side assignment | Let learner choose when balanced sides are reviewed; otherwise explain assigned side and allow a skip | Product owner + curriculum reviewer |
| P2-O05 | Group discussion length and turn budget | Sequential turns, one active speaker, explicit learner summary; numeric limits remain undecided | Product owner + curriculum reviewer |
| P2-O06 | AI participant naming, visual identities and voices | Use neutral role labels first; no human-like biography or identity claims | Product owner + UX/accessibility reviewer |
| P2-O07 | Topic age classification and prohibited/sensitive topics | Restrict the initial topic set to reviewed, age-appropriate everyday/educational subjects; exact policy requires approval | Product owner + legal/safety reviewer |
| P2-O08 | Help-language support | English-first task; Hindi explanations only where authored/reviewed and consistent with the existing product scope | Product owner + curriculum reviewer |
| P2-O09 | Text fallback parity | Typing must allow a complete session path, not merely display transcript | Product owner + accessibility reviewer |
| P2-O10 | Session interruption/resume | Stop microphone on interruption; resume only from a safe, deterministic turn checkpoint | Engineering + privacy reviewer |

## 5. Assessment and feedback decisions still open

| ID | Decision required | Safe interim behavior | Decision authority / evidence |
|---|---|---|---|
| P2-A01 | Teacher-reviewed debate rubric | Qualitative observations only; no numeric score | Curriculum/assessment reviewer |
| P2-A02 | Teacher-reviewed group discussion rubric | Qualitative observations only; no numeric score | Curriculum/assessment reviewer |
| P2-A03 | Evidence sufficiency and STT confidence thresholds | If transcript confidence is insufficient, request repeat or mark evidence unavailable | ML/assessment reviewer; validation dataset |
| P2-A04 | Numeric score, bands or skill-progress contribution | Disabled until rubric calibration, inter-rater evidence and false-positive analysis are approved | Product owner + assessment reviewer |
| P2-A05 | Language vs reasoning dimensions | Present separately; never combine into a single proficiency/CEFR result | Curriculum/assessment reviewer |
| P2-A06 | Corrections per learner turn | Respect existing at-most-one-correction tutor rule where applicable; session summary can prioritize a small number of evidence-backed items | Curriculum/assessment reviewer |
| P2-A07 | CEFR impact | No placement change from one debate or group discussion | Product owner + assessment reviewer |

## 6. Privacy, safety and legal decisions still open

| ID | Decision required | Interim boundary | Decision authority / evidence |
|---|---|---|---|
| P2-P01 | Minimum age, age eligibility and child-specific experience | Do not infer eligibility; follow the existing blocked age/child privacy backlog item | Product owner + qualified legal/privacy reviewer |
| P2-P02 | Consent and microphone notice for Phase 2 practice | Explicit just-in-time permission rationale; do not record in background | Product owner + privacy reviewer |
| P2-P03 | Transcript persistence and retention | Do not persist full transcripts by default; session transcript remains transient unless retention/deletion policy is approved | Product owner + privacy reviewer |
| P2-P04 | Session metadata persistence | Store only fields required for approved learning behavior; data contract and deletion semantics must precede schema changes | Product owner + engineering/privacy reviewer |
| P2-P05 | Topic licensing and attribution | No topic pack release until provenance, licence and redistribution rights are checked | Content owner + legal reviewer |
| P2-P06 | AI-generated topic or argument safeguards | Reviewed content first; constrain generation to approved topic context; scripted fallback | Product owner + safety/curriculum reviewer |
| P2-P07 | Telemetry and crash reporting | No audio, transcript or free-text event payloads; optional telemetry remains consented and minimized | Privacy/security reviewer |

## 7. Runtime and platform gates

| ID | Gate | Current evidence/status | Required exit evidence |
|---|---|---|---|
| P2-G01 | MVP stability and separate Phase 2 authorization | NOT MET / not signed | Product owner accepts MVP stability and explicitly authorizes Phase 2 implementation |
| P2-G02 | Physical Tier L/Tier M microphone capture | DEFERRED under AND-09 | Measured device metadata, sample format, lifecycle and permission results on both physical devices |
| P2-G03 | On-device STT and confidence handling | NOT IMPLEMENTED | Pinned licensed model/runtime, offline test corpus, WER/latency/confidence evaluation and safe repeat behavior |
| P2-G04 | On-device tutor generation and scripted fallback | NOT IMPLEMENTED in learner flow | Local runtime benchmark, constrained output, prompt-injection/safety tests and deterministic fallback |
| P2-G05 | On-device TTS and voice licensing | NOT IMPLEMENTED in learner flow | Pinned voice artifacts, rights review, intelligibility and device tests |
| P2-G06 | Session data and recovery contract | OPEN | Approved schema, transaction/checkpoint behavior, process-kill and deletion tests |
| P2-G07 | Accessibility/device acceptance | DEFERRED | TalkBack, large font, keyboard, safe-area, interruption and physical-device evidence |
| P2-G08 | Topic pack validation and release governance | NOT READY | Approved schema, reviewed content, provenance/licensing, validation and integrity metadata |
| P2-G09 | Teacher-rated evaluation dataset | NOT READY | Consented/licensed samples, rubric labels, reviewer protocol and deletion controls |

## 8. Phase 2 scope clarification

The parent roadmap's Phase 2 bundle also mentions streaming captions and phoneme-level pronunciation scoring. The AI specification independently identifies streaming STT/live captions as Phase 2 and CTC/GOP phoneme scoring as Phase 2.

The current planning workstream covers only FR-13 Debate and Group Discussion. It does not approve or implement:
- FR-14 phoneme-level pronunciation scoring;
- streaming STT/live captions;
- fine-tuned Whisper or any new model;
- Phase 3 real-person rooms.

These items require separate acceptance criteria and runtime/data gates. They must not be silently pulled into the Debate/GD implementation scope.

## 9. P2-01 review checklist

### Review preparation completed
- [x] Reconciled FR-13 and the Phase 2 roadmap boundary.
- [x] Reviewed the specialized feature workflows and their [PROPOSED] status.
- [x] Reconciled on-device/offline/audio privacy constraints.
- [x] Recorded user-selected planning defaults.
- [x] Separated source requirements from planning defaults and unresolved decisions.
- [x] Identified runtime, device, curriculum, assessment and legal gates.
- [x] Clarified that streaming captions and phoneme scoring are separate Phase 2 workstreams.

### Still required before P2-01 can be marked approved
- [ ] Product owner approves the initial feature scope and remaining product defaults.
- [ ] Curriculum/assessment reviewer is identified and signs the learning outcomes, topic policy and rubric.
- [ ] Legal/privacy reviewer signs age eligibility, consent, transcript retention and content rights.
- [ ] Exact topic inventory and provenance/licensing records are reviewed.
- [ ] MVP stability and device/runtime exit criteria are met or explicitly accepted with documented exceptions.
- [ ] Product owner signs Phase 2 acceptance and authorizes implementation.

## 10. Change control

Any change to audio processing location, cloud data, model stack, age eligibility, consent, transcript persistence, scoring, CEFR placement or Phase 2/3 boundary requires a recorded decision, privacy/security impact assessment, updated architecture/data contracts and tests.

No item in this register is marked approved solely because it appears as a proposed default. Update each row with reviewer, date, rationale and evidence when a real approval is obtained.
