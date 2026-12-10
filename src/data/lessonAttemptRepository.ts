import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from './database';
import { createApplicationError } from '../domain/applicationError';
import { isLessonAttemptSnapshot } from '../domain/lessonAttemptSnapshotValidator';
import { recordApprovedLessonActivity } from './streakRepository';

import {
  applyLessonAttemptEvent,
  startLessonAttempt,
  type LessonAttemptEvent,
  type LessonAttemptSnapshot,
  type StartLessonAttemptInput,
} from '../domain/lessonAttemptLifecycle';

type AttemptRow = {
  snapshot_json: string;
};

type ResumableAttemptRow = {
  snapshot_json: string;
};

const MAX_RESUMABLE_ATTEMPTS = 100;
const MAX_MATERIALIZED_HISTORY_ATTEMPTS = 5_000;

function historyLimitExceeded() {
  return createApplicationError({
    code: 'DATABASE_READ_FAILED',
    category: 'database',
    recoverability: 'fallback',
    retryable: false,
    correlationId: 'lesson-attempt-history-limit',
    safeMessageKey: 'storage.lessonAttemptHistoryLimitExceeded',
    context: { feature: 'lesson' },
  });
}

function safeDefinition(input: StartLessonAttemptInput): StartLessonAttemptInput {
  return {
    attemptId: input.attemptId,
    lessonId: input.lessonId,
    lessonVersion: input.lessonVersion,
    startedAt: input.startedAt,
    activities: input.activities.map((activity) => ({
      id: activity.id,
      required: activity.required,
    })),
    requiredAssessmentIds: [...(input.requiredAssessmentIds ?? [])],
  };
}

function safeEvent(event: LessonAttemptEvent): LessonAttemptEvent {
  const base = { eventId: event.eventId, occurredAt: event.occurredAt };
  switch (event.type) {
    case 'activity_started':
    case 'activity_completed':
    case 'activity_skipped':
      return { ...base, type: event.type, activityId: event.activityId };
    case 'activity_checkpointed':
      return { ...base, type: event.type, activityId: event.activityId, checkpointSequence: event.checkpointSequence };
    case 'assessment_requirement_satisfied':
      return { ...base, type: event.type, requirementId: event.requirementId, evidenceRef: event.evidenceRef };
    case 'attempt_interrupted':
    case 'attempt_resumed':
    case 'attempt_completed':
    case 'attempt_abandoned':
      return { ...base, type: event.type };
  }
}

function parseSnapshot(value: string): LessonAttemptSnapshot {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw createApplicationError({
      code: 'DATABASE_CORRUPT',
      category: 'database',
      recoverability: 'terminal_for_feature',
      retryable: false,
      correlationId: 'lesson-attempt-snapshot',
      safeMessageKey: 'storage.lessonAttemptCorrupt',
      context: { feature: 'lesson' },
    });
  }

  if (!isLessonAttemptSnapshot(parsed)) {
    throw createApplicationError({
      code: 'DATABASE_CORRUPT',
      category: 'database',
      recoverability: 'terminal_for_feature',
      retryable: false,
      correlationId: 'lesson-attempt-snapshot',
      safeMessageKey: 'storage.lessonAttemptCorrupt',
      context: { feature: 'lesson' },
    });
  }

  return parsed;
}

/**
 * Durable local event/snapshot storage for lesson attempts.
 * The repository stores no learner answer text, transcript, audio URI or score.
 * Every event and its resulting snapshot are committed in one SQLite transaction.
 */
export function createLessonAttemptRepository(
  getDatabaseConnection: () => Promise<SQLiteDatabase>,
) {
  async function startAttempt(input: StartLessonAttemptInput): Promise<LessonAttemptSnapshot> {
    const snapshot = startLessonAttempt(input);
    const database = await getDatabaseConnection();
    await database.withTransactionAsync(async () => {
      await database.runAsync(
        'INSERT INTO lesson_attempts (attempt_id, lesson_id, lesson_version, status, started_at, last_event_at, definition_json, snapshot_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        snapshot.attemptId,
        snapshot.lessonId,
        snapshot.lessonVersion,
        snapshot.status,
        snapshot.startedAt,
        snapshot.lastEventAt,
        JSON.stringify(safeDefinition(input)),
        JSON.stringify(snapshot),
      );
    });
    return snapshot;
  }

  async function loadAttempt(attemptId: string): Promise<LessonAttemptSnapshot | null> {
    const database = await getDatabaseConnection();
    const row = await database.getFirstAsync<AttemptRow>(
      'SELECT snapshot_json FROM lesson_attempts WHERE attempt_id = ?',
      attemptId,
    );
    return row ? parseSnapshot(row.snapshot_json) : null;
  }

  async function appendEvent(
    attemptId: string,
    event: LessonAttemptEvent,
  ): Promise<{ outcome: 'applied' | 'duplicate'; attempt: LessonAttemptSnapshot }> {
    const database = await getDatabaseConnection();
    let outcome: { outcome: 'applied' | 'duplicate'; attempt: LessonAttemptSnapshot } | null = null;
    await database.withTransactionAsync(async () => {
      const row = await database.getFirstAsync<AttemptRow>(
        'SELECT snapshot_json FROM lesson_attempts WHERE attempt_id = ?',
        attemptId,
      );
      if (!row) throw new Error('Lesson attempt does not exist.');
      const current = parseSnapshot(row.snapshot_json);
      const result = applyLessonAttemptEvent(current, event);
      if (result.outcome === 'duplicate') {
        outcome = result;
        return;
      }

      await database.runAsync(
        'INSERT INTO lesson_attempt_events (attempt_id, event_id, event_type, occurred_at, payload_json) VALUES (?, ?, ?, ?, ?)',
        attemptId,
        event.eventId,
        event.type,
        event.occurredAt,
        JSON.stringify(safeEvent(event)),
      );
      await recordApprovedLessonActivity(database, result.attempt, event);
      await database.runAsync(
        'UPDATE lesson_attempts SET status = ?, last_event_at = ?, snapshot_json = ? WHERE attempt_id = ?',
        result.attempt.status,
        result.attempt.lastEventAt,
        JSON.stringify(result.attempt),
        attemptId,
      );
      outcome = result;
    });
    if (!outcome) throw new Error('Lesson attempt event transaction did not produce a result.');
    return outcome;
  }

  async function listResumableAttempts(): Promise<readonly LessonAttemptSnapshot[]> {
    const database = await getDatabaseConnection();
    const rows = await database.getAllAsync<ResumableAttemptRow>(
      "SELECT snapshot_json FROM lesson_attempts WHERE status IN ('in_progress', 'interrupted') ORDER BY last_event_at DESC LIMIT ?",
      MAX_RESUMABLE_ATTEMPTS + 1,
    );
    if (rows.length > MAX_RESUMABLE_ATTEMPTS) throw historyLimitExceeded();
    return rows.map((row) => parseSnapshot(row.snapshot_json));
  }

  /**
   * Bounded materialized history for callers that require an array.
   * Use iterateAllAttempts for complete history processing and export.
   */
  async function listAllAttempts(): Promise<readonly LessonAttemptSnapshot[]> {
    const database = await getDatabaseConnection();
    const rows = await database.getAllAsync<ResumableAttemptRow>(
      'SELECT snapshot_json FROM lesson_attempts ORDER BY last_event_at DESC LIMIT ?',
      MAX_MATERIALIZED_HISTORY_ATTEMPTS + 1,
    );
    if (rows.length > MAX_MATERIALIZED_HISTORY_ATTEMPTS) throw historyLimitExceeded();
    return rows.map((row) => parseSnapshot(row.snapshot_json));
  }

  /**
   * Streams the complete history without collecting all rows in a JavaScript
   * array. Callers must apply their own explicit output/processing budget.
   */
  async function* iterateAllAttempts(databaseOverride?: SQLiteDatabase): AsyncGenerator<LessonAttemptSnapshot, void, unknown> {
    const database = databaseOverride ?? await getDatabaseConnection();
    for await (const row of database.getEachAsync<ResumableAttemptRow>(
      'SELECT snapshot_json FROM lesson_attempts ORDER BY last_event_at DESC',
    )) {
      yield parseSnapshot(row.snapshot_json);
    }
  }

  async function listRecentAttempts(limit = 20): Promise<readonly LessonAttemptSnapshot[]> {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
      throw new Error('Lesson attempt history limit must be an integer from 1 to 50.');
    }
    const database = await getDatabaseConnection();
    const rows = await database.getAllAsync<ResumableAttemptRow>(
      'SELECT snapshot_json FROM lesson_attempts ORDER BY last_event_at DESC LIMIT ?',
      limit,
    );
    return rows.map((row) => parseSnapshot(row.snapshot_json));
  }

  return { startAttempt, loadAttempt, appendEvent, listResumableAttempts, listRecentAttempts, listAllAttempts, iterateAllAttempts };
}


const lessonAttemptRepository = createLessonAttemptRepository(getDatabase);

export const startLessonAttemptRecord = lessonAttemptRepository.startAttempt;
export const loadLessonAttemptRecord = lessonAttemptRepository.loadAttempt;
export const appendLessonAttemptEvent = lessonAttemptRepository.appendEvent;
export const listResumableLessonAttempts = lessonAttemptRepository.listResumableAttempts;
export const listRecentLessonAttempts = lessonAttemptRepository.listRecentAttempts;
export const listAllLessonAttempts = lessonAttemptRepository.listAllAttempts;
export const iterateAllLessonAttempts = lessonAttemptRepository.iterateAllAttempts;
