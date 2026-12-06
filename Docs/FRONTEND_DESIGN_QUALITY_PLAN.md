# SpeakBuddy — Frontend Design Quality Plan

**Revision:** 0.1  
**Updated:** 4 December 2026  
**Status:** [PROPOSED] visual implementation programme; task FE-UX-01 is active on the frontend branch.  
**Scope:** Android-first learner application UI/UX quality.  
**Authority:** The parent Product & Engineering Documentation Pack and accepted ADRs remain authoritative. This plan does not approve new product capabilities.

## 1. Objective

Bring the learner frontend to a cohesive, production-quality visual and interaction standard. Improve visual hierarchy, layout differentiation, branded expression and interaction feedback without restarting the app, changing the approved stack, fabricating functionality or rewriting completed domain work.

## 2. Existing baseline

- [APPROVED] Expo SDK 54, React Native 0.81, TypeScript and Expo Router remain the app foundation.
- [APPROVED] Android-first, local-first learner architecture and five tabs: Learn, Practice, Words, Progress and Me.
- [IMPLEMENTED] A dark ink / warm light palette with gold and violet accents, spacing/radius tokens, shared typography variants, GlassCard, PrimaryButton, Screen, StatePanel and shared navigation.
- [SOURCE] The existing UI/UX reference describes a dark-first Midnight Luxe direction with a corresponding light Ivory theme. Individual legacy assumptions and web/admin requirements are not promoted to MVP requirements by this plan.
- [SOURCE] Existing screens use deterministic previews and informational availability states where production content or runtime capabilities are not integrated.

## 3. Guardrails

1. Preserve all existing screen routes, navigation destinations, learner data, SQLite persistence and application/data boundaries unless a task explicitly requires a reviewed change.
2. Keep preview/demo data separate from production interfaces and label it honestly.
3. Never represent scripted conversation as live AI, sample activity as scored learning, or missing progress evidence as a fabricated metric.
4. Do not add cloud backend, mandatory authentication, cloud synchronization, remote inference, audio uploads, payments or analytics without explicit approval.
5. Keep accessibility, system font scaling, contrast, safe areas, focus order and touch targets as design requirements, not afterthoughts.
6. Preserve the existing visual direction while improving its execution. New brand assets or a materially different identity require product-owner review.

## 4. Staged workstreams

| ID | Status | Scope | Exit criteria |
|---|---|---|---|
| FE-UX-01 | IMPLEMENTED — NOT VERIFIED | Shared design tokens, typography consistency, semantic card surfaces, button sizing and contract tests. | Shared components use centralized tokens; defaults remain compatible; automated contracts pass. |
| FE-UX-02 | IMPLEMENTED — NOT VERIFIED | Navigation shell, screen headers, responsive spacing, tab presentation, pushed-screen hierarchy and shared layout. | Navigation remains correct; screens have coherent headers, safe areas, content widths and back behaviour. |
| FE-UX-03 | IMPLEMENTED — NOT VERIFIED | Today, Learning Path, Plan and Lesson detail/player/summary. | Distinct screen compositions, one obvious next action, clear learning hierarchy, honest preview states. |
| FE-UX-04 | IMPLEMENTED — NOT VERIFIED | Practice hub, Free Talk, Role-play and Buddy visual identity/state language. | Practice choices are understandable; scripted flows remain labelled; Buddy asset direction is approved before production use. |
| FE-UX-05 | IMPLEMENTED — NOT VERIFIED | Vocabulary, review, Progress, skill detail, Me, Profile and Settings. | Reusable visual language, useful empty states, evidence-backed progress and clear local privacy/settings presentation. |

## 5. Cross-cutting visual acceptance

- Each screen has a clear primary action and meaningful information hierarchy.
- Repeated content uses consistent components, spacing and typography; materially different tasks use suitable layouts rather than a single generic card pattern.
- Surfaces, borders, elevation, colour and iconography use theme-aware semantic tokens.
- Dark and light themes remain legible; status is not communicated by colour alone.
- Loading, empty, error, offline, permission and unavailable states are designed for their context and provide a truthful recovery path.
- Touch targets remain at least 48dp where interactive; text reflows at up to 200% font scale.
- Motion respects reduced-motion preferences and does not create decorative latency.
- No new screen is marked complete on the basis of code generation alone; automated and manual validation are reported separately.

## 6. Verification strategy

Each workstream must have a branch checklist entry before implementation, focused unit/contract tests for pure logic, the existing root regression/type/lint suite, route and accessibility checks where relevant, Android/web exports and CI evidence. Manual Android visual QA, TalkBack and large-font checks remain separate gates.

### FE-UX-01 source implementation — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Centralized typography weights; added semantic card surface variants and accessible button size tokens while preserving current defaults.
- [IMPLEMENTED — NOT VERIFIED] Added design-system contract regression coverage and wired it into Android foundation CI.
- [OPEN] Workflow and real-device visual/accessibility acceptance remain pending.

## 7. Revision history

| Revision | Date | Change |
|---|---|---|
| 0.1 | 4 December 2026 | Initial staged visual-quality programme; FE-UX-01 selected as the first active workstream. |\n| 0.2 | 4 December 2026 | Recorded FE-UX-01 shared design-system source implementation; CI and device acceptance remain pending. |\n| 0.3 | 4 December 2026 | Recorded FE-UX-01 automated verification and opened FE-UX-02 navigation/header refinement. |\n| 0.4 | 4 December 2026 | Recorded FE-UX-02 shared tab-header and navigation-shell source implementation; CI pending. |\n| 0.5 | 6 December 2026 | Recorded the device-local appearance preference extension and its automated verification/device-acceptance boundary. |
| 0.6 | 6 December 2026 | Added the FE-UX-19 rendered route accessibility/responsive acceptance matrix and recorded the browser pass plus four corrected defects. |


## FE-UX-01 verification record — 4 December 2026

- [TESTED] CI run 47338440760 passed TypeScript, ESLint, every regression suite (including the corrected shared layout contract and new design-system contract), Android/web exports, Expo Prebuild and native audio-module autolinking.
- [IN PROGRESS] Gradle debug APK assembly and artifact upload remain pending.
- [BLOCKED] Physical Android visual/accessibility acceptance remains deferred until the device environment is available.

## FE-UX-02 active scope — 4 December 2026

- [TESTED] Audited Learn, Practice, Words, Progress and Me headers, the five-tab shell and Screen safe-area/keyboard handling.
- [IN PROGRESS] Build a reusable, theme-aware ScreenHeader and use it across the five tab roots; refine selected/inactive tab treatment without changing route order or destinations.
- [PROPOSED] Keep nested-screen header changes out of this task unless the five-tab integration reveals a shared issue; avoid scope expansion.


## FE-UX-02 source implementation — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Added shared `ScreenHeader` with eyebrow, title, description and trailing accessory slots. Migrated all five learner tab roots while preserving their existing copy and actions.
- [IMPLEMENTED — NOT VERIFIED] Refined selected tab treatment and spacing without changing the five accepted routes/order/labels or safe-area and keyboard behaviour.
- [IN PROGRESS] Header/tab-shell contract coverage and full CI validation are running in workflow 47339640464.
- [BLOCKED] Physical Android visual/accessibility gates remain open pending the test environment.


## FE-UX-02 and FE-UX-03 continuation — 4 December 2026

- [TESTED] FE-UX-02 source passed TypeScript, ESLint, all root regression suites including header/tab contracts, route registry, theme contrast, Android/web exports, Expo Prebuild and native audio-module autolinking in workflow 47339640464.
- [IN PROGRESS] FE-UX-02 Gradle APK assembly is the remaining CI step; physical visual/accessibility acceptance remains blocked by the current device-test deferral.
- [TESTED] FE-UX-03 audited the Today/Path/Plan/Lesson route and preview-data boundaries against the approved UI specifications.
- [IN PROGRESS] FE-UX-03 visual redesign will use deterministic local preview content only; no real learner progress, score, personalized plan, speech inference or persistent attempt may be implied.


## FE-UX-03 source and automated verification — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Redesigned Today, Path, Plan, Lesson detail, Lesson Player and Lesson Summary using the existing application preview facade and shared component system.
- [TESTED] Workflow 47341654669 passed TypeScript, ESLint, the new learner-experience contract, all existing regression suites, route/accessibility/layout/contrast and design-system contracts, plus Android/web JS exports.
- [IN PROGRESS] Android SDK platform/toolchain installation; native Prebuild, autolinking and APK packaging still need final confirmation.
- [BLOCKED] Physical Android visual/accessibility validation remains deferred.


## FE-UX-04 task definition — 4 December 2026

- [TESTED] Audited Practice, Free Talk, Role-play, Session, Summary, deterministic scenario data and speaking/privacy specifications.
- [IN PROGRESS] FE-UX-04 will refine the Practice hub and authored text-only conversation experiences, retaining stable scenario IDs and temporary user input.
- [PROPOSED] Buddy artwork/character poses require explicit product-owner approval. Initial UI polish uses existing theme tokens, typography and icons only.
- [APPROVED GUARDRAIL] No microphone, recording, audio playback, STT, TTS, LLM or cloud/network integration is part of this visual workstream.


## FE-UX-04 source implementation — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Refined Practice hub, Free Talk, Role-play, scripted Session and Summary using the shared ScreenHeader, theme tokens and existing PracticeCategoryCard.
- [IMPLEMENTED — NOT VERIFIED] Preserved stable authored scenario IDs and temporary learner input. Buddy responses remain fixed examples and are clearly labelled as scripted.
- [IMPLEMENTED — NOT VERIFIED] Added a dedicated practice-experience UI contract and CI step. Workflow 47343119321 is validating the source/test commits; do not mark it passing until complete.
- [PROPOSED] Any new Buddy character artwork, pose library or branded mascot is still awaiting product-owner approval; the implemented companion mark uses only existing iconography.
- [BLOCKED] Manual Android visual and accessibility acceptance remains deferred pending device availability.


## FE-UX-04 verification and FE-UX-05 audit — 4 December 2026

- [TESTED] FE-UX-04 workflow 47343516014 passed TypeScript, ESLint, practice UI contract, all root regression suites, route/accessibility/layout/contrast, Android/web JS exports, Expo Prebuild and native speech-module autolinking. Gradle APK assembly is still active.
- [TESTED] FE-UX-05 audited Words/search/review, word detail, Progress/skill detail, Me/Profile and Settings home/sections against the Personalization & Progress Tracking specification and existing application facades.
- [IN PROGRESS] FE-UX-05 scope covers visual hierarchy only; sample vocabulary, evidence-first “not yet measured” states, read-only local profile and informative platform Settings remain unchanged.


## FE-UX-05 implementation and combined automation — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Vocabulary list/detail/review, Progress/skill detail, Me/Profile and Settings home/section layouts have been refined using the existing application facades and shared components.
- [TESTED] Combined CI run 47345313357 passed TypeScript, ESLint, the FE-UX-05 evidence/profile/settings contract and all FE-UX-01–05 plus existing root regression/route/accessibility/layout/contrast tests.
- [TESTED] Android/web JS exports, Expo Prebuild and native speech-module autolinking passed.
- [IN PROGRESS] Gradle APK assembly remains active. [BLOCKED] Physical-device visual/accessibility checks remain open.


## FE-UX-05 combined verification and FE-11 release gate — 4 December 2026

- [TESTED] Combined workflow 47345313357 passed TypeScript, ESLint, all FE-UX-01–05 contract tests and root regression suites, route/accessibility/layout/contrast checks, Android/web JS exports, Expo Prebuild and native speech-module autolinking.
- [IN PROGRESS] Gradle APK assembly and artifact upload remain the final automated native-build gate.
- [BLOCKED] Physical Android visual review, TalkBack, 200% font scaling, keyboard/safe-area, SQLite process restart and Tier L/Tier M device validation remain open.
- The step-by-step execution checklist is in `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`.

## FE-UX-18 appearance preference implementation — 6 December 2026

- [IMPLEMENTED] Settings → Appearance applies persisted System/Dark/Light through a root provider and NativeWind.
- [IMPLEMENTED] SQLite v5 stores the app appearance setting separately from learner data; the first-run default is System.
- [TESTED — BROWSER] Workflow 47660590725 passed Dark/Light/System selection, explicit checked-state assertions, System reload persistence, axe accessibility and responsive overflow.
- [TESTED — SOURCE] Appearance repository, migration, provider and settings contracts are registered in Android foundation CI; their focused step passed in workflow 47660609731.
- [IN PROGRESS — ANDROID CI] The same Android workflow is still completing Gradle APK assembly/upload.
- [DEFERRED — DEVICE] Android OS theme-change, override, restart, TalkBack, contrast and large-font validation remain AND-23.

## FE-UX-19 — Route-level browser acceptance — 6 December 2026

**Scope:** Add rendered browser verification for existing learner routes not covered by the original first-launch/tab/profile smoke journey. This is a QA and defect-correction task, not a new UI feature or visual redesign.

**[TESTED — BROWSER]** Workflow [47663160930](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663160930) completed SUCCESS with 12/12 steps on source commit `8e5dcb12806f8772744ebc1691c58f190b8236af`. The route matrix covered 23 learner routes at 390×844 and six representative screens at 768×1024 and 1280×900. Configured axe WCAG 2.2 A/AA, runtime-error and horizontal-overflow checks passed. Artifact `speakbuddy-web-ui-smoke`, ID `15992952661`, expires 13 December 2026 at 14:51:44 UTC.

**Corrections driven by observed failures:**
- Light-theme violet changed from `#6250D0` to `#5F4CC8` after a 4.29:1 result on nested Role-play surface `#DFDCD8`; the observed ratio is now approximately 4.58:1.
- Shared `OptionCard` radio semantics now expose explicit `aria-checked` and checked/selected state, with accessibility and layout source contracts.
- Daily Reminder switch now exposes explicit `aria-checked` alongside native checked/disabled state.
- Light-theme success changed from `#117547` to `#0F6B41` after Pack Manager nested-surface contrast measured 4.19:1; the corrected result is approximately 4.80:1. The theme regression covers success on the nested surface.

Axe rules were not weakened. These browser results do not imply Android TalkBack, keyboard focus, OS theme lifecycle, 200% font scaling or device acceptance.

**[IN PROGRESS — ANDROID CI]** Workflow [47663164954](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47663164954) passed the registered regression suite and Android/web exports, Prebuild and native speech-module autolinking, and is assembling the debug APK. Artifact upload is pending.

