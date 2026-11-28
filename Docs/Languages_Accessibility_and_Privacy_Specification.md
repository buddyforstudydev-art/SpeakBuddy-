# SpeakBuddy — Languages, Accessibility and Privacy Specification

**Document:** 11 — Languages, Accessibility and Privacy  
**Status:** Draft for review  
**Source baseline:** Speak Buddy — Product & Engineering Documentation Pack, Draft v0.1, 24 November 2026  
**Legal research date:** 28 November 2026  
**Primary jurisdiction assumed:** India

> **Decision labels:** [SOURCE] explicitly stated in the parent pack; [PROPOSED] recommendation requiring approval; [OPEN] undecided; [M]/[2]/[3] MVP/Phase 2/Phase 3. This is a product and engineering specification, not legal advice. Obtain review from qualified Indian privacy counsel before launch and recheck the law and commencement notifications.

---

## 1. Purpose

Define the language support, English accent policy, accessibility baseline, microphone consent, audio and personal-data retention, AI data-sharing boundaries, and applicable privacy/child-safety requirements.

The specification preserves the parent pack’s offline-first architecture: AI inference is on-device, audio never leaves the device, telemetry is opt-in and limited to counts/timings, and no audio or transcripts are included in telemetry. [SOURCE]

## 2. Source-aligned constraints

| Area | Parent-pack decision | Status |
|---|---|---|
| Audience | Indian learners; false beginners are primary, regional-medium starters secondary | [SOURCE] |
| Help language | Hindi first; more than one help language is an MVP non-goal | [SOURCE] |
| Lesson explanations | Human-written Hindi explanations stored with each lesson | [SOURCE] |
| Free-form help | ML Kit on-device translation; IndicTrans2 distilled is an alternative for more Indian languages | [SOURCE] |
| AI tutor | English conversation; do not rely on the small LLM to explain in Indian languages | [SOURCE] |
| Speech recognition | Whisper Base quantized via whisper.cpp; Whisper Small for Tier H; Moonshine Base is an alternative | [SOURCE] |
| TTS | Kokoro-82M English voices; Piper voices or phone TTS fallback | [SOURCE] |
| Accent goal | Intelligibility, not accent reduction; accept common Indian English variants | [SOURCE] |
| Audio | Never leaves the device | [SOURCE] |
| Accessibility | Adjustable text size, captions for all tutor speech, slow-speech option | [SOURCE] |
| Telemetry | Opt-in counts and timings only; no audio or transcripts | [SOURCE] |
| Crash reporting | Opt-in | [SOURCE] |
| MVP operation | All MVP features work offline after required packs are downloaded | [SOURCE] |

### Non-goals

- No cloud speech recognition, cloud LLM inference or audio upload in MVP.
- No background or hidden microphone recording.
- No persistent audio recording by default.
- No child-targeted advertising or behavioral profiling.
- No public voice rooms in MVP; real-person rooms remain Phase 3.
- No claim of legal compliance based only on publishing a privacy policy.

## 3. Language support decisions

Distinguish three separate layers:

1. **Interface language:** navigation, buttons, settings and system messages.
2. **Learning support language:** reviewed explanations that help learners understand English.
3. **AI conversation language:** language used by the tutor during speaking practice.

A selected native language does not automatically mean that the entire interface, all content and AI tutor support that language.

### 3.1 Proposed rollout

| Layer | MVP | Phase 2 | Phase 3 |
|---|---|---|---|
| Interface | English [PROPOSED] | Hindi interface after localization QA | Additional Indian languages based on demand |
| Lesson explanations | Human-written Hindi explanations [SOURCE] | Additional reviewed regional-language explanations | Broader language coverage |
| Free-form help | On-device ML Kit translation where supported; label machine translation | Evaluate IndicTrans2 distilled and more languages | Expand after quality/device testing |
| AI conversation | English tutor [SOURCE] | Optional limited Hindi clarification only if separately validated | Further languages only after model evaluation |
| Vocabulary | English target words/phrases with Hindi support where authored | More regional-language glosses | Broader language library |
| Listening | One consistent, clear English teaching voice | Controlled exposure to additional English varieties | Wider accent variety if pedagogically useful |

**[PROPOSED] MVP interface decision:** English UI with Hindi learning explanations. The parent pack does not explicitly decide the interface language, so this requires approval. Keep all UI strings in localization resources so Hindi UI can be added without rewriting components.

### 3.2 Hindi and regional languages

- Collect the learner’s native language during onboarding. [SOURCE]
- MVP provides one reviewed help language: Hindi first. [SOURCE]
- Do not claim reviewed support for a language that has not been authored and quality-checked.
- A learner whose native language is not Hindi must be told what help is actually available.
- Free-form translation must run on-device and be labelled as machine-translated.
- Reviewed lesson explanations take precedence over machine translation.
- Do not ask the small tutor LLM to invent Hindi grammar explanations.

**[PROPOSED] Regional-language decision:** do not promise full regional-language support at MVP launch. Prioritize Phase 2 languages using learner demand, qualified reviewer availability, translation quality, speech-recognition performance, device constraints and content licensing.

The parent pack’s proposed Learner Speech Set v1 includes speakers with Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati and other first-language backgrounds. This is an evaluation sampling plan, not a promise that the app UI or explanations support all these languages.

### 3.3 Language fallback

| Situation | Behavior |
|---|---|
| Reviewed Hindi explanation exists | Show it |
| Reviewed explanation is unavailable | Show the English explanation and state that Hindi help is unavailable for this item |
| On-device translation is available | Offer it with a machine-translation label |
| Translation fails or model is unavailable | Fall back to reviewed content or simple English |
| Learner selects an unsupported language | Preserve it as learner context but explain current support limits |
| Device is offline | Use downloaded reviewed resources; do not require network translation |

## 4. English accent and voice policy

### 4.1 Teaching principle

**[SOURCE]** The goal is intelligibility, not accent reduction. Common Indian English variants must be accepted where the assessment system has evidence and a reviewed accepted-variant list. Do not treat American or British pronunciation as the only correct English.

### 4.2 Proposed MVP voice

**[PROPOSED]** Use one consistent, clear, moderately paced English instructional voice for the core tutor experience. Select the actual Kokoro-82M voice only after learner clarity testing; use Piper or phone TTS as fallback.

The voice must:
- Be understandable to beginner learners.
- Support controlled, adjustable speech rate.
- Articulate clearly without exaggerated accent performance.
- Remain consistent within a lesson.
- Never be described as the only correct English accent.
- Have captions available for all tutor speech.

### 4.3 Accent rollout

| Capability | Release |
|---|---|
| One clear instructional voice | [M] |
| Accepted Indian English variants in word-level assessment | [M] |
| Multiple labelled accent listening library | [2] |
| Accent-specific pronunciation feedback | [2], only if calibrated |
| Broad global accent library | [3], subject to content/evaluation capacity |

### 4.4 Evaluation and fairness

Evaluate voices and speech recognition with false beginners from varied Indian first-language backgrounds, on low-end and mid-range phones, in quiet and noisy settings. Use teacher-rated clarity and intelligibility. Do not reward imitation of a prestige accent. If recognition confidence is low, ask for a repeat; after two attempts offer typing or skip, as specified in the parent architecture.

The parent pack’s proposed evaluation targets include:
- Learner Speech Set v1: 150–200 consenting speakers.
- WER of 20% or less on A2+ speech.
- Target-word recall of 90% or more.
- TTS clarity rating of 4/5 or more.
These are provisional gates, not achieved results. Phoneme-level scoring remains Phase 2. [SOURCE]

## 5. Accessibility requirements

**[PROPOSED] Engineering target:** WCAG 2.2 Level AA for applicable web content, with equivalent native accessibility outcomes on Android. This is a product quality target, not a statement that WCAG 2.2 AA is the precise statutory standard for every part of this mobile application.

| Area | Requirement | Priority |
|---|---|---|
| Text scaling | Respect system font scaling; large text must not clip or hide controls | [M] |
| Contrast | Meet WCAG AA contrast targets for text and meaningful controls | [M] |
| Screen readers | Correct accessible names, roles, values and reading order | [M] |
| Focus | Visible focus and logical order; no traps | [M] |
| Touch targets | Aim for 48 dp Android touch targets where practical | [M] |
| Captions | Captions for all tutor speech | [SOURCE] [M] |
| Speech speed | Adjustable slow-speech option | [SOURCE] [M] |
| Color | Never communicate correctness/status through color alone | [M] |
| Motion | Respect reduced-motion preferences; avoid flashing | [M] |
| Forms | Explicit labels, validation and understandable errors | [M] |
| Audio | Pause/replay/volume controls; never rely on audio alone | [M] |
| Microphone state | Expose listening state and stop control accessibly | [M] |
| Timed tasks | Avoid unnecessary time limits; allow replay/extension where valid | [M] |
| Layout | Support Android screen sizes and display scaling | [M] |
| Language | Mark language changes correctly for assistive technology | [M] |
| Recovery | Explain permission denial and recognition failure recovery | [M] |

Speaking must not become an accessibility trap:
- Offer typing or skip after two failed recognition attempts. [SOURCE]
- Provide a visible tap-to-finish control.
- Provide tutor captions and replay.
- Do not treat typed answers as spoken-pronunciation evidence.
- Allow non-speaking activities without microphone permission.
- Clearly label activities that require speech.
- Do not penalize the learner for microphone or recognition failure.

Test with TalkBack, large font/display settings, high contrast, keyboard navigation where applicable, captions, slow speech, low-end Android devices and permission-denied states. Automated accessibility checks do not replace manual testing.

## 6. Microphone permission and consent

### 6.1 Permission flow

1. Request microphone access only when the learner starts a speaking activity—not at install or general onboarding.
2. Show a pre-permission explanation stating why the mic is needed, that audio is processed on-device in MVP, whether it is saved (default: no), and how to stop capture.
3. Request Android runtime permission.
4. Start capture only after permission is granted and the learner explicitly starts.
5. Display an unmistakable listening state and stop control.
6. Stop capture when the learner ends the activity, navigates away or the app is interrupted.
7. If permission is denied, offer typing/skip or another valid alternative.
8. If permanently denied, explain how to enable it in system settings without repeatedly prompting.

OS permission is not a substitute for a clear explanation of the product’s audio processing and retention.

### 6.2 Capture rules

- Capture only during an active learner-initiated speaking task.
- No background microphone capture.
- No always-on listening outside an active AI Talk session.
- No hidden recording or capture before the learner sees the listening state.
- Provide a stop/end control throughout capture.
- Stop or pause when the app enters the background unless a specifically designed and disclosed foreground session is separately approved.
- Do not use audio for advertising, model training or unrelated analytics.
- Do not transmit audio to a server in MVP.

### 6.3 Consent explanation

The exact legal wording requires review, but it must answer:
- What is captured and why?
- Is processing local or remote?
- Is audio saved after the task?
- Is it shared with anyone?
- How can the learner stop or delete it?

Avoid vague wording such as “we may use your audio to improve services” when the actual product design is local processing without audio sharing.

## 7. Audio retention and deletion

### 7.1 Proposed MVP default

**Do not persist raw learner audio recordings by default.** The parent pack says audio never leaves the device but does not fully decide whether recordings should be saved for replay.

Recommended lifecycle:
1. Capture into a temporary, app-private buffer.
2. Process locally through VAD, STT and relevant assessment components.
3. Retain only the minimum derived result needed for feedback/progress.
4. Release temporary audio buffers after processing or cancellation.
5. On app crash/restart, clean orphaned temporary audio files.

Do not save raw audio to shared storage, media gallery, cloud backup or telemetry.

### 7.2 Recording replay decision

**[OPEN]** The Speaking and Pronunciation Experience specification identified local recording replay as unresolved.

- **Option A — no replay recording:** do not save raw audio. Recommended MVP default.
- **Option B — explicit local replay:** learner deliberately chooses to save a recording. This requires app-private/encrypted storage, clear expiry, manual deletion, storage quota, backup exclusion and explicit opt-in.

Do not implement Option B until those controls are approved.

### 7.3 Deletion rules

- Delete temporary buffers after processing/cancellation.
- Clean orphaned temporary files on startup.
- If replay is later approved, allow deletion of one recording or all recordings.
- Deleting a recording must not erase unrelated progress unless the learner requests full profile deletion.
- Verify Android backup and uninstall behavior; explain it accurately in the UI.

## 8. Personal data inventory and retention

### 8.1 Data minimization

Collect only data needed to provide learning, preserve progress, operate the app safely and meet legal obligations. The MVP has no approved server-side learner database or cloud sync.

| Category | Examples | MVP storage | Proposed retention |
|---|---|---|---|
| Profile | Local learner ID, native language, goal, daily minutes, comfort | SQLite | Until learner deletes local profile/app data |
| Preferences | Help language, reminder time, speech rate, text size | SQLite | Until changed/deleted |
| Placement | Level estimate, confidence, weak tags, date | SQLite | While profile exists; retain history unless deleted |
| Progress | Activity results, competency evidence, vocabulary state | SQLite | While profile exists; retain history unless deleted |
| Mistake history | Error tags, minimal correction references, timestamps | SQLite | While profile exists; minimize text |
| Session metadata | Duration, status, activity type | SQLite | While profile exists |
| Raw audio | Temporary buffers | Memory/app-private temporary storage | Delete after processing/cancellation |
| Transcripts | Recognized utterance text | Transient by default | Do not persist full transcripts unless a separately approved feature requires it |
| Packs | Models, lesson content, voice files | App pack store | Until update/removal/uninstall |
| Diagnostics | Counts, timings, crash data | Local by default; remote only with opt-in | Define before remote collection |
| Consent records | Purpose, version, timestamp, choice | Local in MVP; remote only if future architecture requires | Only as necessary to administer/demonstrate consent |

### 8.2 Retention rules

- Local learning history remains on-device until the learner deletes it or app data is removed.
- No indefinite server retention in MVP.
- Do not retain raw audio or full transcripts by default.
- Keep only minimal error evidence needed for learning feedback.
- Define a retention period before enabling remote opt-in diagnostics.
- Crash reports must not contain audio, transcripts, personal identifiers or sensitive content.
- If a legal obligation requires retention, document the exact data, purpose, legal basis, access controls and deletion date.

**[OPEN]** The parent pack does not set a statutory or product retention duration for future remote diagnostics or consent evidence. Do not invent one.

### 8.3 Learner deletion controls

Provide:
- Delete local learner profile and progress.
- Delete optional saved recordings if later approved.
- Clear downloaded model/content packs separately from progress.
- Clear local diagnostics.
- Explain the difference between deleting progress and deleting learning resources.

Deletion must be deliberate, clearly explained and confirmed. Ordinary local profile deletion should not require contacting support.

## 9. AI data-sharing policy

### 9.1 MVP policy

**[SOURCE]** All inference runs on-device; audio never leaves the device; no server AI is used in MVP.

Therefore:
- whisper.cpp processes speech locally.
- llama.cpp runs the tutor LLM locally.
- Kokoro, Piper or phone TTS runs locally.
- Learner context, vocabulary and progress are read from local storage.
- On-device translation is used where supported.
- No audio/transcripts are sent to OpenAI, Google Cloud, another LLM API or speech API through the MVP AI pipeline.

### 9.2 Third-party SDK review

Before integrating any SDK, review:
- Data collected automatically.
- Network endpoints and telemetry.
- Device/advertising identifiers.
- Crash payloads and logs.
- Processors/subprocessors and contracts.
- Retention/deletion controls.
- Cross-border transfers.
- Behavior when analytics consent is denied.

“Free” or “on-device” does not automatically mean privacy-safe.

### 9.3 Opt-in telemetry

Parent-pack telemetry is opt-in and limited to counts/timings, with no audio or transcripts. [SOURCE]

Potential permitted metrics, subject to review:
- Number of completed sessions.
- App performance timings.
- Model load duration.
- Pack download success/failure counts.
- Crash-free session counts.

Never include:
- Raw audio.
- Full transcripts.
- Learner-entered personal details.
- Free-form AI conversation text.
- Detailed behavioral profiles for advertising.
- Child-level usage tracking.

### 9.4 Model improvement

- Do not use production learner audio, transcripts or progress to train models in MVP.
- No silent opt-in to model improvement.
- Future research collection requires separate explicit consent, documented purpose, withdrawal/deletion process and legal review.
- Public/internal speech datasets require documented provenance, rights, consent and license checks.
- The parent pack’s proposed Learner Speech Set v1 is a consenting-speaker evaluation plan, not permission to automatically collect production audio.

### 9.5 Future cloud AI

Cloud AI is outside MVP. Any future introduction requires a separate architecture/privacy review, provider disclosure, data minimization, consent where required, contractual restrictions on provider use/retention, transfer assessment, and a local/offline alternative where feasible.

## 10. Privacy notice and consent records

Provide a clear privacy notice before profile creation where personal data processing begins, before microphone capture, before optional telemetry, and before any future replay/cloud feature.

The notice must identify:
- Data categories and purposes.
- On-device versus remote processing.
- Whether data is shared and with whom.
- Retention/deletion behavior.
- Privacy contact and grievance route.
- Applicable user rights.
- Child/guardian process if minors are supported.

Keep consent choices separate:
- Microphone use for a speaking activity.
- Optional telemetry.
- Optional crash reporting.
- Optional persistent audio replay, if approved.
- Future research/model-improvement data.

Where consent is required, record purpose, notice version, timestamp, choice/withdrawal, language presented and guardian-verification reference if applicable. Do not store identity documents or government identifiers unless counsel confirms a lawful, necessary and proportionate process.

## 11. Indian privacy and child-safety framework

### 11.1 DPDP Act and Rules: position on 28 November 2026

India’s Digital Personal Data Protection Act, 2023 and Digital Personal Data Protection Rules, 2025 have phased commencement.

The commencement notification dated 13 November 2025 provides:
- Selected institutional and definitional provisions commenced on publication.
- The Consent Manager-related provisions identified in the notification commenced one year after publication, on 13 November 2026.
- The main data-processing obligations in sections 3–17 and related provisions are scheduled to commence 18 months after publication, on 13 May 2027.

The Rules are also phased: Rules 1, 2 and 17–21 commenced on publication; Rule 4 after one year; Rules 3, 5–16 and 22–23 after eighteen months.

**Engineering implication:** build to the notified framework now. Do not claim that every substantive DPDP obligation is already in force on 28 November 2026. Counsel must recheck the exact provisions, corrigenda, amendments and commencement notifications before launch.

Official sources:
- DPDP Act, 2023: https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf
- DPDP Rules, 2025: https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf
- Commencement notification G.S.R. 843(E): https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf

### 11.2 Children and parental consent

Under the DPDP Act, a child is an individual under 18 years of age.

The notified framework provides for verifiable parental consent before processing a child’s personal data, with prescribed verification mechanisms. The Rules describe due diligence to check that the parent is an identifiable adult using reliable identity/age details or permitted voluntarily provided details/virtual tokens.

The Act also provides special restrictions concerning:
- Processing likely to cause detrimental effect to a child’s well-being.
- Tracking or behavioral monitoring of children.
- Targeted advertising directed at children.

Applicability, exemptions and exact implementation must be checked against the current Act, Rules, amendments and commencement dates. Do not assume an educational app is automatically exempt.

### 11.3 Recommended age policy

**[PROPOSED] MVP: launch for users aged 18+ unless the team explicitly funds and approves a compliant child-user journey.**

This is a product-scope recommendation, not a legal requirement. If SpeakBuddy chooses to support under-18 users:
1. Implement age-appropriate onboarding.
2. Obtain verifiable parental consent before processing the child’s personal data as required by applicable law.
3. Provide a parent/guardian flow and consent withdrawal process.
4. Enforce applicable restrictions on child tracking/behavioral monitoring and targeted advertising.
5. Do not expose children to public voice rooms or unrestricted stranger contact in MVP.
6. Apply age-appropriate content, safety filters and reporting procedures.
7. Minimize profile fields; avoid precise location, school name, contact lists and unnecessary identity data.
8. Obtain legal review before relying on any educational-purpose exemption.

A self-declared checkbox is not a substitute for verifiable parental consent where required.

### 11.4 Child-safety safeguards

Even if the MVP is 18+:
- Do not ask learners to disclose personal information during AI conversation. [SOURCE]
- Tutor must use a refusal template for unsafe requests. [SOURCE]
- Keep role-play scenarios age-appropriate.
- Do not enable public user-to-user communication in MVP.
- Do not expose learner profiles/progress publicly.
- Do not include targeted advertising in the MVP architecture.
- Provide a way to report unsafe AI behavior.
- Include safety regression tests.

**Phase 3 warning:** real-person rooms introduce peer-to-peer audio, user-generated content, reporting/blocking, moderation and abuse response. They require separate legal and trust-and-safety design before implementation.

### 11.5 Other Indian legal areas for counsel review

Assess applicability of:
- Information Technology Act, 2000 and relevant rules.
- Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, as amended, if the service hosts user content or has intermediary-like functions.
- Protection of Children from Sexual Offences (POCSO) Act, 2012, including escalation/reporting duties where relevant.
- Rights of Persons with Disabilities Act, 2016 and applicable accessibility rules/standards.
- Consumer protection, advertising and e-commerce requirements if monetization or advertising is later introduced.
- Applicable cybersecurity incident and CERT-In directions.

### 11.6 International availability

Before marketing or making the app available in other jurisdictions, obtain local advice on GDPR/UK GDPR and children’s consent rules, US COPPA where the service is directed to children under 13 or has relevant actual knowledge, and local privacy, consumer, accessibility, child-safety and cross-border transfer requirements. Do not assume India-only compliance is sufficient.

## 12. Security and operational controls

- Use app-private storage for learner data and temporary audio.
- Use SQLite WAL; evaluate SQLCipher as the optional database encryption layer. [SOURCE]
- Keep personal data and secrets out of logs.
- Protect local exports; learner chooses whether to share a debug bundle. [SOURCE]
- Verify model/content pack hashes before installation. [SOURCE]
- Review model, voice and dataset licenses before shipping. [SOURCE]
- Maintain model cards and run the fixed regression suite after model/prompt changes. [SOURCE]
- Document security incidents and privacy complaint handling.
- Restrict developer access to diagnostics; use redacted test data.
- Threat-model temporary audio, debug exports and future remote telemetry.

## 13. Acceptance criteria

### Languages and accents
- [ ] MVP interface language approved.
- [ ] Reviewed Hindi explanations available for the approved launch lesson set.
- [ ] Unsupported help languages clearly identified.
- [ ] Machine-translated help labelled and processed on-device.
- [ ] Tutor conversation remains in English in MVP.
- [ ] Primary TTS voice selected through learner clarity testing.
- [ ] Accepted Indian English variants documented and tested.
- [ ] No accent scoring rewards imitation of American/British speech.

### Accessibility
- [ ] System font scaling and large text work without clipping.
- [ ] Tutor speech has captions.
- [ ] Slow-speech control works.
- [ ] TalkBack labels and reading order verified.
- [ ] Color is not the only carrier of status.
- [ ] Touch targets and focus states are usable.
- [ ] Speaking tasks provide alternatives after recognition failure.
- [ ] Microphone state is announced accessibly.
- [ ] Reduced-motion preferences respected.
- [ ] Manual accessibility testing completed on supported Android devices.

### Microphone and audio
- [ ] Permission requested only when a speaking task starts.
- [ ] Pre-permission explanation displayed.
- [ ] Capture begins only after explicit learner action.
- [ ] No background/hidden recording.
- [ ] Learner can stop capture.
- [ ] Raw audio not persisted by default.
- [ ] Temporary audio deleted after processing/cancellation.
- [ ] No audio sent to servers or third-party AI providers in MVP.
- [ ] Replay remains disabled until retention/deletion rules are approved.

### Personal data and AI
- [ ] Profile/progress remain local in MVP.
- [ ] No full transcript in telemetry.
- [ ] Remote telemetry is opt-in and limited to counts/timings.
- [ ] Crash reporting is opt-in and redacted.
- [ ] No learner audio/transcript used for model training in MVP.
- [ ] Third-party SDKs pass privacy review.
- [ ] Learner can delete local profile/progress.
- [ ] Privacy notice explains data, purpose, storage, sharing and deletion.

### Children and legal readiness
- [ ] MVP age policy explicitly approved.
- [ ] If minors are supported, legally required verifiable parental consent is implemented.
- [ ] Applicable child tracking/behavioral monitoring and targeted-ad restrictions enforced.
- [ ] Child-safety and AI refusal tests pass.
- [ ] Indian privacy counsel reviews DPDP status, notices, consent and retention.
- [ ] Accessibility and child-safety requirements reviewed.
- [ ] Phase 3 voice-room legal/moderation review completed before development.

## 14. Testing strategy

**Language QA**
- Review Hindi explanations with qualified educators.
- Test translation quality on beginner instructions.
- Verify unsupported languages fail gracefully.
- Test voice clarity with false beginners and varied first-language backgrounds.
- Test accepted Indian English variants against teacher-reviewed examples.

**Accessibility QA**
- TalkBack end-to-end tests.
- Large text/display scaling.
- Contrast and color independence.
- Captions and speech-rate controls.
- Microphone permission/denial paths.
- Reduced motion and focus order.
- Usability testing with learners who have accessibility needs.

**Privacy QA**
- Inspect network traffic during AI workflows; verify no audio/transcript upload.
- Inspect logs/crash payloads for personal data.
- Verify telemetry opt-in/out.
- Verify temporary audio cleanup after success, failure, cancellation and crash.
- Verify local deletion.
- Verify debug exports contain no audio/transcripts unless separately approved.
- Verify SDKs do not silently enable analytics or advertising identifiers.

**Child-safety QA**
- Test age-gate paths.
- Test parental-consent flow if minors are supported.
- Test tutor refusal and personal-data requests.
- Test role-play age appropriateness.
- Test restrictions on public rooms and child-targeted advertising if later introduced.

## 15. Implementation sequence

1. Approve interface language, help language and accent decisions.
2. Finalize language-support matrix and fallbacks.
3. Implement localization resources and language metadata.
4. Author/review Hindi lesson explanations.
5. Evaluate primary English TTS voice with target learners.
6. Implement accessible typography, captions, screen-reader semantics and speech controls.
7. Implement just-in-time microphone permission and pre-permission explanation.
8. Implement transient audio buffers and cleanup.
9. Keep persistent recording/replay disabled pending approval.
10. Implement local profile/progress deletion.
11. Review telemetry/crash SDKs before enabling them.
12. Implement privacy notice and consent records.
13. Approve age policy and child-safety controls.
14. Complete legal review against current Indian law and commencement notifications.
15. Run language, accessibility, privacy, security and child-safety QA.

## 16. Open decisions requiring approval

| ID | Decision | Recommendation | Why it matters |
|---|---|---|---|
| L-01 | MVP interface language | English UI; Hindi learning explanations | Parent pack does not decide UI localization |
| L-02 | Hindi UI | Defer unless user research requires it | Adds localization and QA scope |
| L-03 | Regional languages | Phase 2, prioritized by demand/review capacity | Avoid unsupported promises |
| L-04 | Free-form translation | On-device only; label machine translation | Preserves offline/privacy architecture |
| L-05 | AI explanation language | English tutor; reviewed Hindi explanation layer | Small LLM is not trusted for Indian-language explanations |
| L-06 | Primary English accent/voice | One clear voice selected through learner testing | Parent pack specifies voice families, not final accent |
| L-07 | Additional listening accents | Phase 2 | Requires content and evaluation |
| L-08 | Persistent audio replay | Disabled in MVP | Still unresolved in speaking specification |
| L-09 | Transcript history | Do not persist full transcripts by default | Minimizes speech-data retention |
| L-10 | Remote diagnostics retention | Decide only if remote diagnostics are enabled | Parent pack does not set duration |
| L-11 | MVP age policy | 18+ unless parental consent and child safeguards are funded | Under-18 support materially changes scope |
| L-12 | Accessibility target | WCAG 2.2 AA engineering target plus native Android QA | Parent pack defines baseline, not full conformance |
| L-13 | Privacy contact/grievance route | Name responsible person before release | Operational readiness |
| L-14 | International markets | India-first; separate legal review before expansion | Laws differ by jurisdiction |

## 17. Coding-agent implementation rules

1. Treat the parent pack and approved companion specifications as source of truth.
2. Preserve on-device AI and the rule that audio never leaves the device in MVP.
3. Do not add cloud speech, cloud LLM, cloud transcription or audio analytics.
4. Keep reviewed Hindi explanations separate from machine-translated free-form help.
5. Do not claim language support unless the capability exists and passed QA.
6. Do not force learners to imitate an American or British accent.
7. Accept documented common Indian English variants where supported by evidence.
8. Request microphone permission only at point of use.
9. Never record in the background or without learner action.
10. Do not persist raw audio by default.
11. Do not retain full transcripts by default.
12. Keep telemetry opt-in and limited to counts/timings; never include audio/transcripts.
13. Make crash reporting opt-in and redact personal data.
14. Keep learner profile/progress local in MVP.
15. Do not support under-18 users without approved age, parental-consent and child-safety implementation.
16. Do not implement public voice rooms in MVP.
17. Meet accessibility acceptance criteria in every core learning flow.
18. Verify current legal requirements and SDK/model licenses before release.

## 18. Definition of done

Ready for implementation when:
- Interface/help language and accent decisions are approved.
- Hindi explanations are reviewed for the launch curriculum.
- Primary English voice is selected through learner testing.
- Accessibility requirements and tests are approved.
- Microphone permission and audio lifecycle are implemented.
- Persistent replay is either approved with safeguards or remains disabled.
- Data inventory and retention rules are approved.
- Telemetry/crash-reporting behavior is verified.
- MVP age policy is approved.
- Indian privacy counsel reviews DPDP commencement, child data, notice and consent.
- Privacy, accessibility, security and child-safety release checks pass.

**Release blocker:** Do not launch a product that accepts under-18 users until the age policy, legally required verifiable parental consent, child-safety controls and legal review are complete.
