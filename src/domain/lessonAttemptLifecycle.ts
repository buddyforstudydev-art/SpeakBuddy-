/**
 * Deterministic lesson-attempt lifecycle.
 * This is a pure domain transition model, not a SQLite schema or scoring engine.
 * Lesson definitions supply required activities and assessment-condition IDs.
 */
export type LessonAttemptStatus = 'in_progress' | 'interrupted' | 'completed' | 'abandoned';
export type LessonActivityStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped';

export type LessonActivityDefinition = Readonly<{ id: string; required: boolean }>;
export type LessonActivityAttempt = Readonly<{
  activityId: string;
  required: boolean;
  status: LessonActivityStatus;
  startedAt: string | null;
  lastCheckpointAt: string | null;
  checkpointSequence: number;
  completedAt: string | null;
  skippedAt: string | null;
}>;

export type LessonAttemptEventReceipt = Readonly<{ eventId: string; fingerprint: string }>;
export type LessonAttemptSnapshot = Readonly<{
  attemptId: string;
  lessonId: string;
  lessonVersion: string;
  status: LessonAttemptStatus;
  startedAt: string;
  lastEventAt: string;
  currentActivityId: string | null;
  activities: readonly LessonActivityAttempt[];
  requiredAssessmentIds: readonly string[];
  satisfiedAssessmentIds: readonly string[];
  completedAt: string | null;
  abandonedAt: string | null;
  eventReceipts: readonly LessonAttemptEventReceipt[];
}>;

export type StartLessonAttemptInput = Readonly<{
  attemptId: string;
  lessonId: string;
  lessonVersion: string;
  startedAt: string;
  activities: readonly LessonActivityDefinition[];
  requiredAssessmentIds?: readonly string[];
}>;

type LessonAttemptEventBase = Readonly<{ eventId: string; occurredAt: string }>;
export type LessonAttemptEvent =
  | (LessonAttemptEventBase & Readonly<{ type: 'activity_started'; activityId: string }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'activity_checkpointed'; activityId: string; checkpointSequence: number }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'activity_completed'; activityId: string }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'activity_skipped'; activityId: string }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'assessment_requirement_satisfied'; requirementId: string; evidenceRef: string }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'attempt_interrupted' }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'attempt_resumed' }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'attempt_completed' }>)
  | (LessonAttemptEventBase & Readonly<{ type: 'attempt_abandoned' }>);

export type LessonAttemptEventResult = Readonly<{
  outcome: 'applied' | 'duplicate';
  attempt: LessonAttemptSnapshot;
}>;

const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const ISO_TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/;
const VALID_ATTEMPT_STATUSES: readonly LessonAttemptStatus[] = [
  'in_progress', 'interrupted', 'completed', 'abandoned',
];
const VALID_ACTIVITY_STATUSES: readonly LessonActivityStatus[] = [
  'not_started', 'in_progress', 'completed', 'skipped',
];

function assertIdentifier(value: string, label: string): void {
  if (typeof value !== 'string' || !IDENTIFIER_PATTERN.test(value)) {
    throw new Error(label + ' must be a stable identifier without whitespace.');
  }
}

function isValidIsoTimestamp(value: string): boolean {
  if (typeof value !== 'string') return false;
  const match = ISO_TIMESTAMP_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offset = match[8];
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

function normaliseTimestamp(value: string, label: string): string {
  if (!isValidIsoTimestamp(value)) {
    throw new Error(label + ' must be a valid ISO 8601 timestamp with an explicit time zone.');
  }
  return new Date(Date.parse(value)).toISOString();
}

function cloneAttempt(attempt: LessonAttemptSnapshot): LessonAttemptSnapshot {
  return {
    ...attempt,
    activities: attempt.activities.map((activity) => ({ ...activity })),
    requiredAssessmentIds: [...attempt.requiredAssessmentIds],
    satisfiedAssessmentIds: [...attempt.satisfiedAssessmentIds],
    eventReceipts: attempt.eventReceipts.map((receipt) => ({ ...receipt })),
  };
}

export function startLessonAttempt(input: StartLessonAttemptInput): LessonAttemptSnapshot {
  assertIdentifier(input.attemptId, 'Attempt ID');
  assertIdentifier(input.lessonId, 'Lesson ID');
  assertIdentifier(input.lessonVersion, 'Lesson version');
  const startedAt = normaliseTimestamp(input.startedAt, 'Attempt start time');
  if (!Array.isArray(input.activities)) throw new Error('Lesson activities must be an array.');
  const activityIds = new Set<string>();
  const activities = input.activities.map((definition) => {
    assertIdentifier(definition.id, 'Activity ID');
    if (activityIds.has(definition.id)) throw new Error('Lesson activity IDs must be unique.');
    activityIds.add(definition.id);
    if (typeof definition.required !== 'boolean') throw new Error('Activity required flag must be boolean.');
    return {
      activityId: definition.id,
      required: definition.required,
      status: 'not_started' as const,
      startedAt: null,
      lastCheckpointAt: null,
      checkpointSequence: 0,
      completedAt: null,
      skippedAt: null,
    };
  });
  const requiredAssessmentIds = [...(input.requiredAssessmentIds ?? [])];
  const assessmentIds = new Set<string>();
  for (const assessmentId of requiredAssessmentIds) {
    assertIdentifier(assessmentId, 'Assessment requirement ID');
    if (assessmentIds.has(assessmentId)) throw new Error('Assessment requirement IDs must be unique.');
    assessmentIds.add(assessmentId);
  }
  const hasRequiredActivity = activities.some((activity) => activity.required);
  if (!hasRequiredActivity && requiredAssessmentIds.length === 0) {
    throw new Error('A lesson attempt must have at least one required completion condition.');
  }
  return {
    attemptId: input.attemptId,
    lessonId: input.lessonId,
    lessonVersion: input.lessonVersion,
    status: 'in_progress',
    startedAt,
    lastEventAt: startedAt,
    currentActivityId: null,
    activities,
    requiredAssessmentIds,
    satisfiedAssessmentIds: [],
    completedAt: null,
    abandonedAt: null,
    eventReceipts: [],
  };
}

function eventFingerprint(event: LessonAttemptEvent): string {
  const values: Array<string | number> = [event.type, event.eventId, event.occurredAt];
  if ('activityId' in event) values.push(event.activityId);
  if ('checkpointSequence' in event) values.push(event.checkpointSequence);
  if ('requirementId' in event) values.push(event.requirementId);
  if ('evidenceRef' in event) values.push(event.evidenceRef);
  return JSON.stringify(values);
}

function findActivityIndex(activities: readonly LessonActivityAttempt[], activityId: string): number {
  return activities.findIndex((activity) => activity.activityId === activityId);
}

export function canCompleteLessonAttempt(attempt: LessonAttemptSnapshot): boolean {
  return attempt.status === 'in_progress' &&
    attempt.currentActivityId === null &&
    attempt.activities.every((activity) => !activity.required || activity.status === 'completed') &&
    attempt.requiredAssessmentIds.every((id) => attempt.satisfiedAssessmentIds.includes(id));
}

export function applyLessonAttemptEvent(
  attempt: LessonAttemptSnapshot,
  event: LessonAttemptEvent,
): LessonAttemptEventResult {
  if (!VALID_ATTEMPT_STATUSES.includes(attempt.status)) throw new Error('Unknown lesson attempt status.');
  if (!Array.isArray(attempt.activities) || attempt.activities.some((activity) => !VALID_ACTIVITY_STATUSES.includes(activity.status))) {
    throw new Error('Lesson attempt contains an unsupported activity state.');
  }
  assertIdentifier(event.eventId, 'Event ID');
  const occurredAt = normaliseTimestamp(event.occurredAt, 'Event time');
  const fingerprint = eventFingerprint(event);
  const previousReceipt = attempt.eventReceipts.find((receipt) => receipt.eventId === event.eventId);
  if (previousReceipt) {
    if (previousReceipt.fingerprint !== fingerprint) {
      throw new Error('An event ID cannot be reused for a different lesson attempt event.');
    }
    return { outcome: 'duplicate', attempt: cloneAttempt(attempt) };
  }
  if (Date.parse(occurredAt) < Date.parse(attempt.lastEventAt)) {
    throw new Error('Lesson attempt events must be applied in chronological order.');
  }
  if (attempt.status === 'completed' || attempt.status === 'abandoned') {
    throw new Error('A terminal lesson attempt cannot accept further events.');
  }

  const activities = attempt.activities.map((activity) => ({ ...activity }));
  const requiredAssessmentIds = [...attempt.requiredAssessmentIds];
  const satisfiedAssessmentIds = [...attempt.satisfiedAssessmentIds];
  const eventReceipts = attempt.eventReceipts.map((receipt) => ({ ...receipt }));
  let status: LessonAttemptStatus = attempt.status;
  let currentActivityId = attempt.currentActivityId;
  let completedAt = attempt.completedAt;
  let abandonedAt = attempt.abandonedAt;

  switch (event.type) {
    case 'activity_started': {
      if (status !== 'in_progress') throw new Error('Resume the lesson attempt before starting an activity.');
      assertIdentifier(event.activityId, 'Activity ID');
      if (currentActivityId !== null) throw new Error('Complete, skip or checkpoint the active activity before starting another.');
      const index = findActivityIndex(activities, event.activityId);
      if (index < 0) throw new Error('The activity does not belong to this lesson attempt.');
      const activity = activities[index];
      if (activity.status !== 'not_started' && activity.status !== 'skipped') {
        throw new Error('Only a new or skipped activity can be started.');
      }
      activities[index] = {
        ...activity,
        status: 'in_progress',
        startedAt: activity.startedAt ?? occurredAt,
        skippedAt: null,
      };
      currentActivityId = event.activityId;
      break;
    }
    case 'activity_checkpointed': {
      if (status !== 'in_progress') throw new Error('Resume the lesson attempt before saving an activity checkpoint.');
      assertIdentifier(event.activityId, 'Activity ID');
      if (currentActivityId !== event.activityId) throw new Error('Only the current activity can be checkpointed.');
      const index = findActivityIndex(activities, event.activityId);
      if (index < 0 || activities[index].status !== 'in_progress') {
        throw new Error('The activity must be in progress before checkpointing.');
      }
      if (!Number.isSafeInteger(event.checkpointSequence) || event.checkpointSequence !== activities[index].checkpointSequence + 1) {
        throw new Error('Checkpoint sequence must increase by exactly one.');
      }
      activities[index] = {
        ...activities[index],
        checkpointSequence: event.checkpointSequence,
        lastCheckpointAt: occurredAt,
      };
      break;
    }
    case 'activity_completed': {
      if (status !== 'in_progress') throw new Error('Resume the lesson attempt before completing an activity.');
      assertIdentifier(event.activityId, 'Activity ID');
      if (currentActivityId !== event.activityId) throw new Error('Only the current activity can be completed.');
      const index = findActivityIndex(activities, event.activityId);
      if (index < 0 || activities[index].status !== 'in_progress') {
        throw new Error('The activity must be in progress before it can be completed.');
      }
      activities[index] = { ...activities[index], status: 'completed', completedAt: occurredAt };
      currentActivityId = null;
      break;
    }
    case 'activity_skipped': {
      if (status !== 'in_progress') throw new Error('Resume the lesson attempt before skipping an activity.');
      assertIdentifier(event.activityId, 'Activity ID');
      if (currentActivityId !== null && currentActivityId !== event.activityId) {
        throw new Error('Only the current activity can be skipped.');
      }
      const index = findActivityIndex(activities, event.activityId);
      if (index < 0) throw new Error('The activity does not belong to this lesson attempt.');
      if (activities[index].status !== 'not_started' && activities[index].status !== 'in_progress') {
        throw new Error('Only a new or active activity can be skipped.');
      }
      activities[index] = { ...activities[index], status: 'skipped', skippedAt: occurredAt };
      currentActivityId = null;
      break;
    }
    case 'assessment_requirement_satisfied': {
      if (status !== 'in_progress') throw new Error('Resume the lesson attempt before recording assessment evidence.');
      assertIdentifier(event.requirementId, 'Assessment requirement ID');
      assertIdentifier(event.evidenceRef, 'Assessment evidence reference');
      if (!requiredAssessmentIds.includes(event.requirementId)) {
        throw new Error('The assessment requirement is not configured for this lesson attempt.');
      }
      if (satisfiedAssessmentIds.includes(event.requirementId)) {
        throw new Error('The assessment requirement has already been satisfied for this attempt.');
      }
      satisfiedAssessmentIds.push(event.requirementId);
      break;
    }
    case 'attempt_interrupted': {
      if (status !== 'in_progress') throw new Error('Only an active lesson attempt can be interrupted.');
      status = 'interrupted';
      break;
    }
    case 'attempt_resumed': {
      if (status !== 'interrupted') throw new Error('Only an interrupted lesson attempt can be resumed.');
      status = 'in_progress';
      break;
    }
    case 'attempt_completed': {
      if (!canCompleteLessonAttempt({ ...attempt, status, currentActivityId, activities, satisfiedAssessmentIds })) {
        throw new Error('Required lesson activities and assessment conditions must be complete first.');
      }
      status = 'completed';
      completedAt = occurredAt;
      break;
    }
    case 'attempt_abandoned': {
      if (status !== 'in_progress' && status !== 'interrupted') {
        throw new Error('Only an active or interrupted lesson attempt can be abandoned.');
      }
      status = 'abandoned';
      abandonedAt = occurredAt;
      break;
    }
    default: {
      const exhaustiveEvent: never = event;
      throw new Error('Unsupported lesson attempt event: ' + String(exhaustiveEvent));
    }
  }

  const nextAttempt: LessonAttemptSnapshot = {
    ...attempt,
    status,
    lastEventAt: occurredAt,
    currentActivityId,
    activities,
    requiredAssessmentIds,
    satisfiedAssessmentIds,
    completedAt,
    abandonedAt,
    eventReceipts: [...eventReceipts, { eventId: event.eventId, fingerprint }],
  };
  return { outcome: 'applied', attempt: nextAttempt };
}
export type ReplayLessonAttemptInput = Readonly<{
  definition: StartLessonAttemptInput;
  events: readonly LessonAttemptEvent[];
}>;

export type ReplayLessonAttemptResult = Readonly<{
  attempt: LessonAttemptSnapshot;
  appliedEventCount: number;
  duplicateEventCount: number;
}>;

/**
 * Rebuilds an attempt from its initial immutable lesson configuration and
 * ordered local event history. Duplicate event delivery is counted but
 * cannot change the reconstructed state.
 */
export function replayLessonAttempt(
  input: ReplayLessonAttemptInput,
): ReplayLessonAttemptResult {
  if (!Array.isArray(input.events)) throw new Error('Lesson attempt event history must be an array.');
  let attempt = startLessonAttempt(input.definition);
  let appliedEventCount = 0;
  let duplicateEventCount = 0;
  for (const event of input.events) {
    const result = applyLessonAttemptEvent(attempt, event);
    attempt = result.attempt;
    if (result.outcome === 'applied') appliedEventCount += 1;
    else duplicateEventCount += 1;
  }
  return { attempt, appliedEventCount, duplicateEventCount };
}