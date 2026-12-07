# Verified learner progress summary

**ID:** SB-PROGRESS-001  
**Version:** 1.0  
**Status:** TESTED — backend regression and Progress UI contract verified  
**Scope:** MVP local progress summary; 7 December 2026

## Purpose

Expose a truthful summary of completed learning activity without turning lesson engagement into a proficiency claim. This read model is derived from local lesson-attempt snapshots and is recalculated on demand.

## Source and approval boundary

- Reads the complete local lesson-attempt cursor through iterateAllLessonAttempts().
- Includes only lesson versions accepted by the existing isApprovedLessonVersion() predicate, using the approved version marker.
- Excludes preview-v1, demo, draft and any other non-approved version.
- Uses the existing summarizeLessonActivityCompletion() domain rule. Only required activities contribute to the completion numerator/denominator; optional activities remain excluded.
- Sample lesson history remains a separately labelled preview feature and is never merged into this summary.
- The cursor must be consumed successfully before a summary is returned. A corrupt row or storage failure rejects the read; the application does not return a partial summary.

## Output contract

The versioned read model reports approved attempt counts by lifecycle state, assigned/completed/pending required-activity instances across attempts, activity completion rate/percentage, and the latest event timestamp across approved attempts.

When no approved required activities exist, status is no_approved_activity and rate/percentage/timestamp are null; the implementation does not invent a zero proficiency score.

competencyStatus remains not_measured. No CEFR level, mastery, skill score or recommendation is produced. A completed activity demonstrates completion only. Assessment-quality evidence remains separate until approved assessment definitions, task/evidence contracts and calibrated policies are integrated.

## Privacy and architecture

- On-device SQLite remains the source of truth; no network, account, server or telemetry dependency is added.
- The summary stores no additional learner data and writes no derived rows.
- No answers, transcripts, audio, speech confidence or content assets are read into the summary.
- Presentation depends on an application use case; the route does not import the data repository or SQLite.

## Verification

npm run test:verified-progress-summary tests approval filtering, required-vs-optional activity counting, incomplete/interrupted/abandoned attempts, empty and preview-only histories, missing proficiency claims, complete-cursor failure handling and production repository wiring. The backend regression workflow also runs this suite with Expo Doctor, TypeScript and ESLint.


## CI evidence — 7 December 2026

- Backend regression workflow [47765528865](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528865) completed SUCCESS. Expo Doctor, TypeScript, ESLint and all **41/41** registered regression suites passed, including the verified-progress-summary cases.
- Android foundation workflow [47765528827](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47765528827) passed the Progress UI contract, Android JavaScript bundle export, web bundle export and native project generation. At the time of tracker reconciliation, debug APK assembly was still in progress; no APK success is claimed here.
- These are CI/source checks only. Physical Android install/restart, TalkBack and device-level acceptance remain separate.

## Metric interpretation

Required activity counts represent required activity instances across approved lesson attempts. Repeating a lesson creates another attempt-level observation; this is not unique curriculum coverage or a learner mastery percentage. The percentage describes completion of required activities across the included attempts only.
