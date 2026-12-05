import type { LessonAttemptSnapshot } from './lessonAttemptLifecycle';
import {
  replayLessonAttempt,
  type LessonAttemptEvent,
  type StartLessonAttemptInput,
} from './lessonAttemptLifecycle';

const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value);
  return actual.length === keys.length && actual.every((key) => keys.includes(key));
}

function isIdentifier(value: unknown): value is string {
  return typeof value === 'string' && IDENTIFIER_PATTERN.test(value);
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = TIMESTAMP_PATTERN.exec(value);
  if (!match) return false;

  const [, yearValue, monthValue, dayValue, hourValue, minuteValue, secondValue, , offset] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const hour = Number(hourValue);
  const minute = Number(minuteValue);
  const second = Number(secondValue);
  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > daysInMonth[month - 1]) return false;

  if (offset !== 'Z') {
    const offsetHours = Number(offset.slice(1, 3));
    const offsetMinutes = Number(offset.slice(4, 6));
    if (offsetHours > 14 || offsetMinutes > 59 || (offsetHours === 14 && offsetMinutes !== 0)) return false;
  }

  return Number.isFinite(Date.parse(value));
}

function isNullableTimestamp(value: unknown): value is string | null {
  return value === null || isTimestamp(value);
}

function isUniqueIdentifierArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isIdentifier) && new Set(value).size === value.length;
}

function sameJsonValue(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

const ATTEMPT_STATUSES = ['in_progress', 'interrupted', 'completed', 'abandoned'] as const;
const ACTIVITY_STATUSES = ['not_started', 'in_progress', 'completed', 'skipped'] as const;

function isActivity(value: unknown): boolean {
  if (!isRecord(value) || !hasExactKeys(value, [
    'activityId', 'required', 'status', 'startedAt', 'lastCheckpointAt',
    'checkpointSequence', 'completedAt', 'skippedAt',
  ])) return false;

  if (!isIdentifier(value.activityId) || typeof value.required !== 'boolean') return false;
  if (typeof value.status !== 'string' || !ACTIVITY_STATUSES.includes(value.status as typeof ACTIVITY_STATUSES[number])) return false;
  if (!isNullableTimestamp(value.startedAt) || !isNullableTimestamp(value.lastCheckpointAt) ||
      !isNullableTimestamp(value.completedAt) || !isNullableTimestamp(value.skippedAt)) return false;
  if (!Number.isSafeInteger(value.checkpointSequence) || (value.checkpointSequence as number) < 0) return false;

  const startedAt = value.startedAt as string | null;
  const checkpointAt = value.lastCheckpointAt as string | null;
  const completedAt = value.completedAt as string | null;
  const skippedAt = value.skippedAt as string | null;
  const sequence = value.checkpointSequence as number;

  if (sequence === 0 && checkpointAt !== null) return false;
  if (sequence > 0 && (startedAt === null || checkpointAt === null)) return false;
  if (startedAt !== null && checkpointAt !== null && Date.parse(checkpointAt) < Date.parse(startedAt)) return false;
  if (startedAt !== null && completedAt !== null && Date.parse(completedAt) < Date.parse(startedAt)) return false;
  if (startedAt !== null && skippedAt !== null && Date.parse(skippedAt) < Date.parse(startedAt)) return false;
  if (checkpointAt !== null && completedAt !== null && Date.parse(completedAt) < Date.parse(checkpointAt)) return false;
  if (checkpointAt !== null && skippedAt !== null && Date.parse(skippedAt) < Date.parse(checkpointAt)) return false;

  switch (value.status) {
    case 'not_started':
      return startedAt === null && checkpointAt === null && sequence === 0 && completedAt === null && skippedAt === null;
    case 'in_progress':
      return startedAt !== null && completedAt === null && skippedAt === null;
    case 'completed':
      return startedAt !== null && completedAt !== null && skippedAt === null;
    case 'skipped':
      return completedAt === null && skippedAt !== null &&
        (startedAt !== null || (checkpointAt === null && sequence === 0));
    default:
      return false;
  }
}

function isReceipt(value: unknown): boolean {
  return isRecord(value) &&
    hasExactKeys(value, ['eventId', 'fingerprint']) &&
    isIdentifier(value.eventId) &&
    typeof value.fingerprint === 'string' &&
    value.fingerprint.length > 0;
}

function isSnapshotShape(value: unknown): value is LessonAttemptSnapshot {
  if (!isRecord(value) || !hasExactKeys(value, [
    'attemptId', 'lessonId', 'lessonVersion', 'status', 'startedAt', 'lastEventAt',
    'currentActivityId', 'activities', 'requiredAssessmentIds', 'satisfiedAssessmentIds',
    'completedAt', 'abandonedAt', 'eventReceipts',
  ])) return false;

  if (!isIdentifier(value.attemptId) || !isIdentifier(value.lessonId) || !isIdentifier(value.lessonVersion)) return false;
  if (typeof value.status !== 'string' || !ATTEMPT_STATUSES.includes(value.status as typeof ATTEMPT_STATUSES[number])) return false;
  if (!isTimestamp(value.startedAt) || !isTimestamp(value.lastEventAt)) return false;
  if (Date.parse(value.lastEventAt) < Date.parse(value.startedAt)) return false;
  if (value.currentActivityId !== null && !isIdentifier(value.currentActivityId)) return false;
  if (!Array.isArray(value.activities) || value.activities.length === 0 || !value.activities.every(isActivity)) return false;

  const activityIds = value.activities.map((activity) => (activity as Record<string, unknown>).activityId as string);
  if (new Set(activityIds).size !== activityIds.length) return false;
  if (!isUniqueIdentifierArray(value.requiredAssessmentIds) || !isUniqueIdentifierArray(value.satisfiedAssessmentIds)) return false;
  if (!(value.satisfiedAssessmentIds as string[]).every((id) => (value.requiredAssessmentIds as string[]).includes(id))) return false;
  if (!isNullableTimestamp(value.completedAt) || !isNullableTimestamp(value.abandonedAt)) return false;
  if (!Array.isArray(value.eventReceipts) || !value.eventReceipts.every(isReceipt)) return false;

  const receipts = value.eventReceipts as Array<{ eventId: string; fingerprint: string }>;
  if (new Set(receipts.map((receipt) => receipt.eventId)).size !== receipts.length) return false;

  const currentActivityId = value.currentActivityId as string | null;
  const inProgressActivities = value.activities.filter((activity) =>
    (activity as Record<string, unknown>).status === 'in_progress',
  );
  if (inProgressActivities.length > 1) return false;
  if (currentActivityId === null) {
    if (inProgressActivities.length !== 0) return false;
  } else if (
    inProgressActivities.length !== 1 ||
    (inProgressActivities[0] as Record<string, unknown>).activityId !== currentActivityId
  ) {
    return false;
  }

  const attemptStatus = value.status;
  const completedAt = value.completedAt as string | null;
  const abandonedAt = value.abandonedAt as string | null;
  if (attemptStatus === 'completed') {
    if (completedAt === null || abandonedAt !== null || currentActivityId !== null) return false;
    if (!(value.activities as Array<Record<string, unknown>>).every((activity) => !activity.required || activity.status === 'completed')) return false;
    if (!(value.requiredAssessmentIds as string[]).every((id) => (value.satisfiedAssessmentIds as string[]).includes(id))) return false;
    if (Date.parse(completedAt) !== Date.parse(value.lastEventAt as string)) return false;
  } else if (attemptStatus === 'abandoned') {
    if (abandonedAt === null || completedAt !== null) return false;
    if (Date.parse(abandonedAt) !== Date.parse(value.lastEventAt as string)) return false;
  } else if (completedAt !== null || abandonedAt !== null) {
    return false;
  }

  const allTimestamps = [
    value.startedAt as string,
    value.lastEventAt as string,
    ...((value.activities as Array<Record<string, unknown>>).flatMap((activity) =>
      [activity.startedAt, activity.lastCheckpointAt, activity.completedAt, activity.skippedAt],
    ).filter((timestamp): timestamp is string => typeof timestamp === 'string')),
  ];
  if (allTimestamps.some((timestamp) => Date.parse(timestamp) > Date.parse(value.lastEventAt as string))) return false;

  return true;
}

/**
 * Validates the exact persisted snapshot shape and replays its receipts against
 * the existing lifecycle reducer. No assessment interpretation or policy is added.
 */
export function isLessonAttemptSnapshot(value: unknown): value is LessonAttemptSnapshot {
  if (!isSnapshotShape(value)) return false;

  const definition: StartLessonAttemptInput = {
    attemptId: value.attemptId,
    lessonId: value.lessonId,
    lessonVersion: value.lessonVersion,
    startedAt: value.startedAt,
    activities: value.activities.map((activity) => ({
      id: activity.activityId,
      required: activity.required,
    })),
    requiredAssessmentIds: [...value.requiredAssessmentIds],
  };

  const events: LessonAttemptEvent[] = [];
  let previousAt = value.startedAt;
  for (const receipt of value.eventReceipts) {
    let fingerprint: unknown;
    try {
      fingerprint = JSON.parse(receipt.fingerprint);
    } catch {
      return false;
    }
    if (!Array.isArray(fingerprint) || fingerprint.length < 3 || fingerprint.length > 5) return false;
    const [type, eventId, occurredAt, ...details] = fingerprint;
    if (typeof type !== 'string' || eventId !== receipt.eventId || !isTimestamp(occurredAt)) return false;
    if (Date.parse(occurredAt) < Date.parse(previousAt) || Date.parse(occurredAt) > Date.parse(value.lastEventAt)) return false;
    previousAt = occurredAt;

    switch (type) {
      case 'activity_started':
        if (details.length !== 1 || !isIdentifier(details[0])) return false;
        events.push({ type, eventId, occurredAt, activityId: details[0] });
        break;
      case 'activity_checkpointed':
        if (details.length !== 2 || !isIdentifier(details[0]) || !Number.isSafeInteger(details[1]) ||
            (details[1] as number) < 1) return false;
        events.push({ type, eventId, occurredAt, activityId: details[0], checkpointSequence: details[1] as number });
        break;
      case 'activity_completed':
      case 'activity_skipped':
        if (details.length !== 1 || !isIdentifier(details[0])) return false;
        events.push({ type, eventId, occurredAt, activityId: details[0] });
        break;
      case 'assessment_requirement_satisfied':
        if (details.length !== 2 || !isIdentifier(details[0]) || !isIdentifier(details[1])) return false;
        events.push({ type, eventId, occurredAt, requirementId: details[0], evidenceRef: details[1] });
        break;
      case 'attempt_interrupted':
      case 'attempt_resumed':
      case 'attempt_completed':
      case 'attempt_abandoned':
        if (details.length !== 0) return false;
        events.push({ type, eventId, occurredAt });
        break;
      default:
        return false;
    }
  }

  try {
    const replayed = replayLessonAttempt({ definition, events });
    return replayed.appliedEventCount === events.length &&
      replayed.duplicateEventCount === 0 &&
      sameJsonValue(replayed.attempt, value);
  } catch {
    return false;
  }
}
