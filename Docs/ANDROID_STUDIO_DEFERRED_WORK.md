# SpeakBuddy — Android Studio and device-only deferred work log

**Updated:** 11 December 2026
**Branch:** feat/android-frontend-foundation
**Purpose:** Keep Android Studio, emulator and physical-device acceptance tasks out of the active source-development queue. Source implementation, automated tests and GitHub CI continue independently.

## Current build available for later device testing

- Latest completed workflow: https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330.
- Result: SUCCESS (82/82 numbered steps: TypeScript, ESLint, registered regressions, Android/web exports, Expo Prebuild, native speech-module autolinking, Gradle APK assembly and artifact upload).
- Artifact: `speakbuddy-android-debug` (artifact ID `16435259494`, 59,666,348 bytes).
- App/test checkpoint: `f41590802418a0b58022e5dbd5864af104b3faaa`.
- Artifact archive digest: `sha256:fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f`.
- Artifact expiry: 17 December 2026 at 18:08:57 UTC.
- Application ID: `com.speakbuddy.app`.
- CI build and artifact upload are verified. Local installation, cold launch, reminders, process restart and physical-device behavior are not.
- Execute the FE-UX-33 route and interaction checks plus existing Android gates in `Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md`.

## Deferred Android Studio / SDK / emulator / physical-device tasks

| ID | Task | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-01 | Install APK, cold launch and smoke-test all learner routes | ADB + emulator or physical Android | DEFERRED | Device/API, tested commit, installation, launch and route defects |
| AND-02 | Review light/dark appearance on actual Android surfaces | Emulator or physical Android | DEFERRED | Route screenshots, theme and visual defects |
| AND-03 | Validate 200% font scale and display-size scaling | Emulator or physical Android | DEFERRED | System scale and overflow/clipping defects |
| AND-04 | Validate TalkBack names, roles, states, announcements and focus order | Android + TalkBack | DEFERRED | Route/control, announced text and expected/actual behavior |
| AND-05 | Validate keyboard overlap, Back behavior, safe areas and reduced motion | Emulator or physical Android | DEFERRED | Route, system preferences and reproduction steps |
| AND-06 | Run isolated SQLite persistence QA and force-stop/relaunch | Android development build + ADB | DEFERRED | Synthetic QA checkpoint before/after restart; never use learner DB |
| AND-07 | Test migration recovery, corrupt DB, low storage, airplane mode and lifecycle interruption | Android emulator/device | DEFERRED | Reproduction, recovery result and redacted logs |
| AND-08 | Test microphone permission denial, background stop and cleanup in dev-only capture spike | Android development build | DEFERRED | Permission/lifecycle outcome and numeric metadata only |
| AND-09 | Measure 16 kHz mono PCM on Tier L and Tier M devices; capture evidence for the supported-device matrix | Two physical Android devices | DEFERRED | Model/API/RAM, sample rate, channels, encoding, frame count, duration and stop reason |
| AND-10 | Compare Runtime Lab device diagnostics with Android Settings/ADB | Runtime Lab Android build + physical device | DEFERRED | Model/API/RAM/storage comparison without personal identifiers |
| AND-11 | Run Runtime Lab SHA-256 self-test and persistent registry restart check | Runtime Lab Android build | DEFERRED | Expected/measured digest, byte count and registry after restart |
| AND-12 | Test downloader Range resume, redirects, 200 reset, 206 Content-Range, 416 recovery and interruption | Runtime Lab Android build + controlled HTTPS host | DEFERRED | Headers, offsets, byte sizes and final hash |
| AND-13 | Test tampered-file rejection and model-removal ordering | Runtime Lab Android build | DEFERRED | Hash mismatch blocked, file cleanup and registry result |
| AND-14 | Inspect network traffic during normal learner flows for audio/transcript leakage | Emulator/device + local inspection tooling | DEFERRED | Redacted request inventory; never capture real speech |

## AND-24 — FE-UX-33 cross-tab device acceptance

**Status:** DEFERRED — source/CI and APK packaging passed; no physical-device evidence is recorded.

| ID | Task | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-24a | Verify Me → development-only first-launch preview and confirm no saved learner/session/diagnostic data is overwritten | Android development build + synthetic existing profile | DEFERRED | Device/API, route sequence, pre/post synthetic state |
| AND-24b | Verify all Practice destinations, their Back/return paths and truthful preview/unavailable states | Android device/emulator | DEFERRED | Route, control, expected/actual result |
| AND-24c | Verify the Language World mission loop from Words through Grammar, phrases, guided practice, speaking brief and retrieval | Android device/emulator | DEFERRED | Route sequence, temporary-state behavior and return links |
| AND-24d | Verify Progress, skill detail and Weekly Review with valid, empty and error/unavailable states; confirm no fabricated skill evidence | Android device/emulator with synthetic test history | DEFERRED | Evidence state, visible labels, retry/return behavior |
| AND-24e | Verify Me quick links, Profile/Edit, Settings home and all seven Settings sections | Android device/emulator | DEFERRED | Route destinations, hardware Back and content state |
| AND-24f | Verify Reminders, Privacy & Data and Pack Manager local boundaries, permissions, export/deletion previews and no-network/no-file behavior | Android device/emulator with synthetic data | DEFERRED | Permission state, export/deletion outcome, notification state and network/file observations |
| AND-24g | Verify keyboard, minimum touch target, TalkBack, focus order and 200% font scale across the new and updated routes | Android + TalkBack + system display settings | DEFERRED | Device/API, route/control, spoken label/state, focus and clipping results |

Do not close AND-24 from source contracts, browser tests or APK packaging alone. Record physical or emulator evidence and tested commit `f41590802418a0b58022e5dbd5864af104b3faaa`.

## Separate product, policy and licensing decisions

These are not Android Studio tasks, and device testing alone cannot close them:

- Approve minimum Android API/device/RAM support matrix using measured hardware results.
- Finalize age eligibility, child privacy and consent policy.
- Pin exact model/voice versions, filenames, byte sizes, SHA-256 values and HTTPS sources.
- Complete artifact/voice redistribution and licensing review.
- Approve curriculum content, assessment rubric, scoring/confidence rules, vocabulary interval policy and mastery rules.
- Approve data retention, deletion and export semantics.

Track these in Docs/ROADMAP_BACKLOG.md and the authoritative product specifications. Keep model installs disabled until exact artifact metadata and licensing are approved.

## Working rule

The active development queue must not pause for AND-01 through AND-14. Continue source code, pure domain rules where the specification is sufficiently defined, tests, typecheck, lint, Expo exports and CI. Do not mark any deferred item tested until real device evidence is recorded. When Android Studio or hardware becomes available, execute this list using Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md.
## Newly deferred acceptance from FE-UX-07 / FE-UX-08 / FE-UX-09

| ID | Task | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-13 | Verify first-launch Welcome → Privacy → Onboarding → Diagnostic deferral and Settings privacy revisit | Emulator or physical Android | DEFERRED | Device/API, route sequence, persisted draft resume, privacy return result |
| AND-14 | Verify protected-route gating and safe deep-link continuation on cold start/relaunch | Emulator or physical Android with app links/deep-link invocation | DEFERRED | Requested destination, onboarding/diagnostic gate, final route, unsafe-link rejection |
| AND-15 | Verify Android hardware Back from all tab roots and Learn double-Back exit | Physical Android | DEFERRED | Tab/root path, Back timing, observed navigation/exit hint |
| AND-16 | Verify active lesson Back alert and Keep learning / Save and exit / End attempt actions | Physical Android | DEFERRED | Dialog order, saved attempt resumption and terminal-abandonment outcome |
| AND-17 | Validate TalkBack, focus order, 200% font scale and keyboard/safe-area layout for new first-launch and guarded routes | Emulator or physical Android + TalkBack | DEFERRED | Device/API, font scale, announcements, focus order and any clipping/overlap |



## AND-18 — FE-UX-10 local notification acceptance

**Status:** DEFERRED — FE-UX-10 CI passed; use artifact `15945285473` from workflow `47547477986` for device acceptance.

| ID | Check | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-18a | Confirm Android notification channel and permission request only after enabling Daily reminder | Android 13+ emulator/physical Android | DEFERRED | Device/API, no prompt on screen open, allow/deny result |
| AND-18b | Confirm daily delivery at selected local wall-clock time and timezone behavior | Physical Android with clock control | DEFERRED | Selected time/timezone, actual delivery time, foreground/background state |
| AND-18c | Verify denial, don't-ask-again and return from app notification settings | Android system settings | DEFERRED | Permission state, switch value, explanatory copy, re-enable result |
| AND-18d | Verify time change replaces old schedule and disabling cancels it | Android notifications settings/tray | DEFERRED | Before/after scheduled entries and no duplicate delivery |
| AND-18e | Verify after process restart, force-stop, reboot and Doze/battery optimization | Physical Android | DEFERRED | Device/API, restart/reboot case and actual delivery |
| AND-18f | Verify notification tap opens Learn on foreground, background and cold launch | Physical Android | DEFERRED | App state before tap and final route |
| AND-18g | Verify TalkBack names/states, focus order and large-font layout | Android + TalkBack | DEFERRED | Announcements, focus order, 200% scale and clipping |

Do not mark these checks TESTED from CI or successful APK packaging alone.


## AND-19 — FE-UX-11 local streak and recovery acceptance

**Status:** DEFERRED — source implementation is awaiting full CI verification; no Android device evidence is recorded.

| ID | Check | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-19a | Confirm one completed required activity from an approved lesson creates one local practice day; preview/demo, optional, skipped, abandoned and incomplete activities do not | Android emulator or physical Android with approved lesson fixture | DEFERRED | Lesson/version, activity ID/status, event ID, resulting local date and ledger row |
| AND-19b | Verify SQLite v3 → v4 migration preserves learner profile, attempts and reminder settings while adding streak tables | Android emulator or physical Android with an existing v3 database | DEFERRED | Pre/post schema version, row counts and migration logs |
| AND-19c | Verify event idempotence and rest-day uniqueness after process restart, rapid taps and overlapping actions | Android emulator or physical Android | DEFERRED | Replayed event IDs, concurrent claims and final event/rest-day row counts |
| AND-19d | Verify local-date boundaries, DST transition and travel/time-zone change; historical dates must remain unchanged | Android device/emulator with timezone/clock controls | DEFERRED | Event timestamp, IANA timezone, derived date, before/after timezone and displayed streak |
| AND-19e | Verify recovery eligibility: yesterday only, preceded by a true practice day, no practice on recovery date, at most one per ISO week, and no recovery chaining | Android emulator or physical Android using controlled activity dates | DEFERRED | Practice dates, selected recovery date, week key, claim result and practice/rest totals |
| AND-19f | Verify Progress card, loading/error/empty/active states, recovery action and labels with TalkBack and 200% font scale | Android + TalkBack | DEFERRED | Focus order, announced labels/states, clipping/overlap and action confirmation |

Do not mark AND-19 items TESTED from the JavaScript regression suite, successful exports or APK packaging alone.

## AND-20 — FE-UX-12 local learner export and deletion acceptance

**Status:** DEFERRED — source and automated tests do not establish Android share/deletion behavior.

| ID | Check | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-20a | Review export preview/JSON fields; confirm profile, lesson, reminder and streak data are included and internal IDs, answers, audio/transcripts excluded | Android device/emulator; inspect generated share payload | DEFERRED | Device/API, export schema version, redacted field review and category counts |
| AND-20b | Open/cancel/dismiss Android share sheet and verify export remains local until learner chooses a target | Android device/emulator with share target | DEFERRED | Selected action, cancel/dismiss behavior, destination result and network inspection |
| AND-20c | Trigger deletion and verify reminder cancellation then SQLite transaction; confirm profile/attempt/reminder/streak rows are removed | Android device/emulator with populated v4 DB and scheduled reminder | DEFERRED | Pre/post table counts, scheduled notification list and DB version |
| AND-20d | Inject deletion failure where possible; verify transaction rollback, successful wipe returns to Welcome and onboarding can recreate a profile | Android emulator | DEFERRED | Failure injection, rollback evidence, route and new profile creation |
| AND-20e | Verify after restart that schema and separately managed content remain and no reminder fires after reboot | Android device/emulator | DEFERRED | File inventory, `user_version`, scheduler and relaunch logs |
| AND-20f | Verify destructive confirmation, share labels, focus order and 200% font scale with TalkBack | Android + TalkBack | DEFERRED | Spoken labels, action states, focus order and clipping/overlap |

## AND-21 — FE-UX-13 tablet/foldable responsive acceptance

**Status:** DEFERRED — no tablet/foldable device evidence recorded.

| ID | Check | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-21a | Verify compact phone retains bottom tabs and tablet landscape uses a left rail with all five routes accessible | Android phone and tablet/emulator | DEFERRED | Device/window dp width, route order, labels, safe areas and screenshots |
| AND-21b | Fold/unfold, resize/split-screen and rotate; verify live layout change without route loss or clipping | Foldable emulator/physical device | DEFERRED | Posture, window size, route before/after and screenshot |
| AND-21c | Verify rail focus order, large-font scale and TalkBack traversal | Android tablet/foldable + TalkBack | DEFERRED | Accessibility tree, focus order, label announcements and overlap |

Do not mark AND-20, AND-21 or AND-22 TESTED from JavaScript contracts or successful APK packaging alone.

## AND-22 — FE-UX-14 editable learner preference acceptance

**Status:** DEFERRED — source and automated tests do not establish Android keyboard, navigation or accessibility behavior.

| ID | Check | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-22a | Open the editor from Profile and Settings → Learning; confirm all five values are prefilled from the same saved profile | Android device/emulator | DEFERRED | Opening route, redacted initial values and source screen |
| AND-22b | Change each option, save and revisit Profile/Settings to confirm persistence and display values | Android device/emulator | DEFERRED | Redacted before/after fields, route return behavior and SQLite row check |
| AND-22c | Change preferences then Cancel/Back; confirm no database field changes | Android device/emulator | DEFERRED | Before/after row snapshot and navigation destination |
| AND-22d | Simulate or exercise storage failure; confirm atomic rollback and prior profile/diagnostic status preservation | Android emulator with test fixture | DEFERRED | Failure trigger, before/after row snapshot and surfaced error |
| AND-22e | Verify keyboard, language search/clear, focus order, TalkBack option selected states and 200% font scale | Android + TalkBack | DEFERRED | Keyboard insets, spoken labels, radio selection announcements and clipping |
| AND-22f | Verify Android Back from every edit step returns safely and does not discard a saved profile or leave incomplete onboarding state | Android device/emulator | DEFERRED | Route stack, step index and persisted profile state |

Do not mark AND-22 TESTED from source, JavaScript regression suites or APK packaging alone.


| AND-21d | At 1023dp the Words tab remains route-based; at 1024dp and wider it switches to master/detail. Select several words and verify meaning/example/hint update, filtered selection remains valid and full detail route opens | Android tablet/foldable emulator or device; controlled window width | DEFERRED | Window width in dp, selected IDs, visible detail text, route navigation and screenshots |
| AND-21e | Verify vocabulary master/detail across split-screen resize/fold/unfold; TalkBack announces word selected state and selected detail; 200% font scale has no clipped content | Android tablet/foldable + TalkBack | DEFERRED | Window/posture, accessibility announcements, focus order, clipping and before/after selection |

## AND-23 — FE-UX-18 appearance preference acceptance

| ID | Task | Required environment | Status | Evidence to record |
|---|---|---|---|---|
| AND-23a | With System selected, change Android OS appearance from Light to Dark and back; confirm the app follows without corrupting the saved preference | Android device/emulator; Android display/theme settings | DEFERRED | OS setting before/after, app appearance, selected radio option and tested commit |
| AND-23b | Select explicit Light and Dark overrides; change the OS appearance and confirm the app remains on the selected override | Android device/emulator | DEFERRED | OS appearance, saved preference and observed app palette for each case |
| AND-23c | Force-stop and relaunch after each of System, Light and Dark; confirm SQLite v5 restores the exact selected option and applied palette | Android development build + ADB | DEFERRED | Preference selected, schema version, before/after app restart and redacted logs |
| AND-23d | Navigate Settings → Appearance with TalkBack; verify the radio group name, option names, exactly-one checked state, state changes and focus order | Android + TalkBack | DEFERRED | Spoken group/option/state, focus order and any repeated/missing announcements |
| AND-23e | Verify the three choices and Settings route at 200% font scale and large display size; confirm no clipped option title, helper text or selected indicator | Android + system font/display settings | DEFERRED | Font/display scale, screenshots and clipping/overlap defects |
| AND-23f | Compare dark/light surfaces, borders, icon contrast and focus/selected states on actual Android; confirm no flash of the wrong theme after startup | Android device/emulator | DEFERRED | Device/API, selected preference, startup observation and screenshots |

Do not mark AND-23 items TESTED from browser axe, source assertions, SQLite Node tests, JavaScript exports or APK packaging alone. Record device/API and exact tested commit for every completed case.
