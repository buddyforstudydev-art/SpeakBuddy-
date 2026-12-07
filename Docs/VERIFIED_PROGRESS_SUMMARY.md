# Verified learner progress summary

**ID:** SB-PROGRESS-001  
**Version:** 1.0  
**Status:** Implemented; CI verification pending  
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
