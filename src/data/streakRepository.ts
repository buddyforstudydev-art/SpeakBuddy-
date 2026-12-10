import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from './database';
import { createApplicationError, type ApplicationError } from '../domain/applicationError';
import {
  getDeviceTimeZone,
  getIsoWeekKey,
  getLocalDateKey,
  isApprovedLessonVersion,
  isValidDateKey,
  isValidIsoTimestamp,
  isValidTimeZone,
  type StreakActivityKind,
  type StreakActivityRecord,
  type StreakRestDayRecord,
} from '../domain/streaks';
import type { LessonAttemptEvent, LessonAttemptSnapshot } from '../domain/lessonAttemptLifecycle';

type ActivityRow = {
  event_id: string;
  activity_date: string;
  time_zone: string;
  activity_kind: string;
  source_id: string;
};

type RestDayRow = {
  local_date: string;
  iso_week: string;
  time_zone: string;
  claimed_at: string;
};

type ClaimInput = Readonly<{
  localDate: string;
  isoWeek: string;
  timeZone: string;
  claimedAt: string;
}>;

type ClaimStatus = 'claimed' | 'already-used' | 'activity-exists';

const MAX_STREAK_ACTIVITY_RECORDS = 20_000;
const MAX_STREAK_REST_DAY_RECORDS = 5_200;

function corruptStreakData(): ApplicationError {
  return createApplicationError({
    code: 'DATABASE_CORRUPT',
    category: 'database',
    recoverability: 'terminal_for_feature',
    retryable: false,
    correlationId: 'local-streak-record',
    safeMessageKey: 'storage.streakRecordCorrupt',
    context: { feature: 'progress' },
  });
}

function streakHistoryLimitExceeded(): ApplicationError {
  return createApplicationError({
    code: 'DATABASE_READ_FAILED',
    category: 'database',
    recoverability: 'fallback',
    retryable: false,
    correlationId: 'local-streak-history-limit',
    safeMessageKey: 'storage.streakHistoryLimitExceeded',
    context: { feature: 'progress' },
  });
}

function invalidRestDayClaim(): ApplicationError {
  return createApplicationError({
    code: 'VALIDATION_FAILED',
    category: 'validation',
    recoverability: 'user_action',
    retryable: false,
    correlationId: 'local-rest-day-claim-input',
    safeMessageKey: 'validation.streakRestDayClaimInvalid',
    context: { feature: 'progress' },
  });
}

function isActivityKind(value: string): value is StreakActivityKind {
  return value === 'lesson_activity' || value === 'vocabulary_review' || value === 'speaking_session';
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value);
  return actual.length === keys.length && actual.every((key) => keys.includes(key));
}

/**
 * Adds an activity to the streak ledger in the same SQLite transaction as the
 * accepted lesson lifecycle event. Sample previews never reach this ledger.
 */
export async function recordApprovedLessonActivity(
  database: SQLiteDatabase,
  attempt: LessonAttemptSnapshot,
  event: LessonAttemptEvent,
): Promise<void> {
  if (event.type !== 'activity_completed' || !isApprovedLessonVersion(attempt.lessonVersion)) return;
  const activity = attempt.activities.find((item) => item.activityId === event.activityId);
  if (!activity || !activity.required || activity.status !== 'completed') return;

  const timeZone = getDeviceTimeZone();
  const localDate = getLocalDateKey(event.occurredAt, timeZone);
  await database.runAsync(
    'INSERT OR IGNORE INTO streak_activity_events (event_id, activity_date, time_zone, activity_kind, source_id, occurred_at) VALUES (?, ?, ?, ?, ?, ?)',
    event.eventId,
    localDate,
    timeZone,
    'lesson_activity',
    attempt.attemptId,
    event.occurredAt,
  );
}

export function createStreakRepository(getDatabaseConnection: () => Promise<SQLiteDatabase>) {
  async function getRecords(databaseOverride?: SQLiteDatabase): Promise<{
    activities: readonly StreakActivityRecord[];
    restDays: readonly StreakRestDayRecord[];
  }> {
    const database = databaseOverride ?? await getDatabaseConnection();
    const activityRows = await database.getAllAsync<ActivityRow>(
      'SELECT event_id, activity_date, time_zone, activity_kind, source_id FROM streak_activity_events ORDER BY activity_date DESC LIMIT ?',
      MAX_STREAK_ACTIVITY_RECORDS + 1,
    );
    if (activityRows.length > MAX_STREAK_ACTIVITY_RECORDS) throw streakHistoryLimitExceeded();

    const restDayRows = await database.getAllAsync<RestDayRow>(
      'SELECT local_date, iso_week, time_zone, claimed_at FROM streak_rest_days ORDER BY local_date DESC LIMIT ?',
      MAX_STREAK_REST_DAY_RECORDS + 1,
    );
    if (restDayRows.length > MAX_STREAK_REST_DAY_RECORDS) throw streakHistoryLimitExceeded();

    const activities = activityRows.map((row) => {
      if (
        !row ||
        !hasExactKeys(row as unknown as Record<string, unknown>, ['event_id', 'activity_date', 'time_zone', 'activity_kind', 'source_id']) ||
        typeof row.event_id !== 'string' ||
        typeof row.activity_date !== 'string' ||
        typeof row.time_zone !== 'string' ||
        typeof row.activity_kind !== 'string' ||
        typeof row.source_id !== 'string' ||
        !isValidDateKey(row.activity_date) ||
        !isValidTimeZone(row.time_zone) ||
        !isActivityKind(row.activity_kind)
      ) {
        throw corruptStreakData();
      }
      return {
        eventId: row.event_id,
        localDate: row.activity_date,
        timeZone: row.time_zone,
        kind: row.activity_kind,
        sourceId: row.source_id,
      };
    });

    const restDays = restDayRows.map((row) => {
      if (
        !row ||
        !hasExactKeys(row as unknown as Record<string, unknown>, ['local_date', 'iso_week', 'time_zone', 'claimed_at']) ||
        typeof row.local_date !== 'string' ||
        typeof row.iso_week !== 'string' ||
        typeof row.time_zone !== 'string' ||
        typeof row.claimed_at !== 'string' ||
        !isValidDateKey(row.local_date) ||
        !isValidTimeZone(row.time_zone) ||
        row.iso_week !== getIsoWeekKey(row.local_date) ||
        !isValidIsoTimestamp(row.claimed_at)
      ) {
        throw corruptStreakData();
      }
      return {
        localDate: row.local_date,
        isoWeek: row.iso_week,
        timeZone: row.time_zone,
        claimedAt: row.claimed_at,
      };
    });

    return { activities, restDays };
  }

  async function claimRestDay(input: ClaimInput): Promise<ClaimStatus> {
    if (
      !isValidDateKey(input.localDate) ||
      input.isoWeek !== getIsoWeekKey(input.localDate) ||
      !isValidTimeZone(input.timeZone) ||
      !isValidIsoTimestamp(input.claimedAt)
    ) {
      throw invalidRestDayClaim();
    }

    const database = await getDatabaseConnection();
    let status: ClaimStatus = 'claimed';
    await database.withTransactionAsync(async () => {
      const activity = await database.getFirstAsync<{ event_id: string }>(
        'SELECT event_id FROM streak_activity_events WHERE activity_date = ? LIMIT 1',
        input.localDate,
      );
      if (activity) {
        status = 'activity-exists';
        return;
      }
      const existing = await database.getFirstAsync<{ local_date: string }>(
        'SELECT local_date FROM streak_rest_days WHERE iso_week = ? LIMIT 1',
        input.isoWeek,
      );
      if (existing) {
        status = 'already-used';
        return;
      }
      await database.runAsync(
        'INSERT INTO streak_rest_days (local_date, iso_week, time_zone, claimed_at) VALUES (?, ?, ?, ?)',
        input.localDate,
        input.isoWeek,
        input.timeZone,
        input.claimedAt,
      );
    });
    return status;
  }

  return { getRecords, claimRestDay };
}

const repository = createStreakRepository(getDatabase);
export const getStreakRecords = repository.getRecords;
export const claimStreakRestDay = repository.claimRestDay;
