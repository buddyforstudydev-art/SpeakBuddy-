import {
  appendLessonAttemptEvent,
  listResumableLessonAttempts,
  listRecentLessonAttempts,
  loadLessonAttemptRecord,
  startLessonAttemptRecord,
} from '../data/lessonAttemptRepository';
import type { LessonActivityStatus, LessonAttemptSnapshot } from '../domain/lessonAttemptLifecycle';
import { getLessonPreview } from './learningPreview';
import type { DemoActivity } from './learningPreview';

const PREVIEW_LESSON_VERSION = 'preview-v1';

function createEventId(attemptId: string, suffix: string): string {
  return attemptId + ':' + suffix + ':' + Date.now().toString(36);
}

function timestamp(): string {
  return new Date().toISOString();
}

function createAttemptId(lessonId: string): string {
  return 'preview-' + lessonId + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

async function applyEvent(
  attemptId: string,
  event: Parameters<typeof appendLessonAttemptEvent>[1],
): Promise<LessonAttemptSnapshot> {
  const result = await appendLessonAttemptEvent(attemptId, event);
  return result.attempt;
}

/**
 * Opens or resumes the local sample-preview attempt for a lesson.
 * Only lesson/activity identifiers and lifecycle events are persisted.
 * Learner-entered sample text and selected answers remain in component memory.
 */
export async function openLessonPreviewAttempt(
  lessonId: string,
  activityIds: readonly string[],
): Promise<LessonAttemptSnapshot> {
  if (!lessonId.trim() || activityIds.length === 0) {
    throw new Error('A lesson preview needs a lesson ID and at least one activity.');
  }

  const resumable = await listResumableLessonAttempts();
  let attempt = resumable.find(
    (candidate) => candidate.lessonId === lessonId &&
      candidate.lessonVersion === PREVIEW_LESSON_VERSION,
  );

  if (!attempt) {
    attempt = await startLessonAttemptRecord({
      attemptId: createAttemptId(lessonId),
      lessonId,
      lessonVersion: PREVIEW_LESSON_VERSION,
      startedAt: timestamp(),
      activities: activityIds.map((id) => ({ id, required: true })),
    });
  }

  if (
    attempt.activities.length !== activityIds.length ||
    attempt.activities.some((activity, index) => activity.activityId !== activityIds[index])
  ) {
    throw new Error('The saved preview uses a different activity definition. Start a new preview after the lesson content version changes.');
  }

  if (attempt.status === 'interrupted') {
    attempt = await applyEvent(attempt.attemptId, {
      type: 'attempt_resumed',
      eventId: createEventId(attempt.attemptId, 'resumed'),
      occurredAt: timestamp(),
    });
  }

  if (attempt.status !== 'in_progress') {
    throw new Error('The sample lesson attempt is not available to resume.');
  }

  if (attempt.currentActivityId) return attempt;

  const nextActivity = attempt.activities.find((activity) => activity.status !== 'completed');
  if (!nextActivity) {
    attempt = await applyEvent(attempt.attemptId, {
      type: 'attempt_completed',
      eventId: createEventId(attempt.attemptId, 'completed'),
      occurredAt: timestamp(),
    });
    return attempt;
  }

  return applyEvent(attempt.attemptId, {
    type: 'activity_started',
    eventId: createEventId(attempt.attemptId, 'started-' + nextActivity.activityId),
    occurredAt: timestamp(),
    activityId: nextActivity.activityId,
  });
}

/**
 * Commits a preview activity transition without storing its response or answer.
 * The next activity is started in the same logical sequence; the repository
 * commits each event atomically with its snapshot.
 */
export async function completeLessonPreviewActivity(
  attemptId: string,
  activityId: string,
  nextActivityId: string | null,
): Promise<LessonAttemptSnapshot> {
  const current = await loadLessonAttemptRecord(attemptId);
  if (!current) throw new Error('The sample lesson attempt could not be found.');
  if (current.status !== 'in_progress' || current.currentActivityId !== activityId) {
    throw new Error('The current sample activity changed. Reopen the lesson before continuing.');
  }

  const currentIndex = current.activities.findIndex((activity) => activity.activityId === activityId);
  if (currentIndex < 0) throw new Error('The current activity is not part of this lesson attempt.');
  const expectedNextActivity = current.activities.slice(currentIndex + 1).find((activity) => activity.status !== 'completed');
  const requestedAlreadyCompleted = nextActivityId !== null && current.activities.some((activity) => activity.activityId === nextActivityId && activity.status === 'completed');
  if (nextActivityId !== (expectedNextActivity?.activityId ?? null) && !requestedAlreadyCompleted) {
    throw new Error('The next activity does not match the saved lesson sequence.');
  }

  let attempt = await applyEvent(attemptId, {
    type: 'activity_completed',
    eventId: createEventId(attemptId, 'completed-' + activityId),
    occurredAt: timestamp(),
    activityId,
  });

  if (expectedNextActivity) {
    return applyEvent(attemptId, {
      type: 'activity_started',
      eventId: createEventId(attemptId, 'started-' + expectedNextActivity.activityId),
      occurredAt: timestamp(),
      activityId: expectedNextActivity.activityId,
    });
  }

  attempt = await applyEvent(attemptId, {
    type: 'attempt_completed',
    eventId: createEventId(attemptId, 'completed'),
    occurredAt: timestamp(),
  });
  return attempt;
}

export type SkipLessonPreviewActivityResult = Readonly<{ attempt: LessonAttemptSnapshot; activityId: string; revisitedSkippedActivity: boolean }>;

/** Records a required preview activity as skipped, never completed. */
export async function skipLessonPreviewActivity(attemptId: string, activityId: string): Promise<SkipLessonPreviewActivityResult> {
  const current = await loadLessonAttemptRecord(attemptId);
  if (!current || current.lessonVersion !== PREVIEW_LESSON_VERSION) throw new Error('The sample lesson attempt could not be found.');
  if (current.status !== 'in_progress' || current.currentActivityId !== activityId) throw new Error('Only the active sample activity can be skipped.');
  const currentIndex = current.activities.findIndex((item) => item.activityId === activityId);
  if (currentIndex < 0) throw new Error('The sample activity is not part of this attempt.');
  const nextCandidate = current.activities.slice(currentIndex + 1).find((item) => item.status !== 'completed')
    ?? current.activities.find((item, index) => index !== currentIndex && item.status === 'skipped');
  if (!nextCandidate) throw new Error('No other unfinished activity is available. Complete this activity to finish the preview.');
  const skipped = await applyEvent(attemptId, { type: 'activity_skipped', eventId: createEventId(attemptId, 'skipped-' + activityId), occurredAt: timestamp(), activityId });
  const nextActivity = skipped.activities.find((item) => item.activityId === nextCandidate.activityId);
  if (!nextActivity) throw new Error('The next sample activity could not be restored.');
  const revisitedSkippedActivity = nextActivity.status === 'skipped';
  const attempt = await applyEvent(attemptId, { type: 'activity_started', eventId: createEventId(attemptId, 'started-after-skip-' + nextActivity.activityId), occurredAt: timestamp(), activityId: nextActivity.activityId });
  return { attempt, activityId: nextActivity.activityId, revisitedSkippedActivity };
}

/** Counts required preview activities which are still explicitly skipped. */
export async function getSkippedRequiredActivityCount(attemptId: string): Promise<number> {
  const attempt = await loadLessonAttemptRecord(attemptId);
  if (!attempt || attempt.lessonVersion !== PREVIEW_LESSON_VERSION) throw new Error('The sample lesson attempt could not be found.');
  return attempt.activities.filter((item) => item.required && item.status === 'skipped').length;
}

export type CompletedLessonPreviewSummary = Readonly<{
  attemptId: string; lessonId: string; lessonTitle: string; completedActivityCount: number; totalActivityCount: number;
  activities: readonly Readonly<{ id: string; title: string; type: DemoActivity['type']; status: LessonActivityStatus; required: boolean }>[];
}>;

/** Exposes a summary only for the matching completed local preview attempt. */
export async function getCompletedLessonPreviewSummary(lessonId: string, attemptId: string | null | undefined): Promise<CompletedLessonPreviewSummary | null> {
  if (!lessonId?.trim() || !attemptId?.trim()) return null;
  const [attempt, lesson] = await Promise.all([loadLessonAttemptRecord(attemptId), Promise.resolve(getLessonPreview(lessonId))]);
  if (!attempt || !lesson || attempt.lessonId !== lessonId || attempt.lessonVersion !== PREVIEW_LESSON_VERSION || attempt.status !== 'completed') return null;
  if (attempt.activities.length !== lesson.activities.length || attempt.activities.some((item, index) => item.activityId !== lesson.activities[index]?.id)) {
    throw new Error('The completed sample lesson does not match the current activity definition.');
  }
  if (attempt.activities.some((item) => item.required && item.status !== 'completed')) return null;
  const activities = lesson.activities.map((activity) => {
    const progress = attempt.activities.find((item) => item.activityId === activity.id);
    if (!progress) throw new Error('A completed sample activity could not be found.');
    return { id: activity.id, title: activity.title, type: activity.type, status: progress.status, required: progress.required };
  });
  return { attemptId: attempt.attemptId, lessonId: attempt.lessonId, lessonTitle: lesson.title, completedActivityCount: activities.filter((item) => item.status === 'completed').length, totalActivityCount: activities.length, activities };
}

export type ResumableLessonPreview = Readonly<{
  lessonId: string;
  lessonTitle: string;
  currentActivityTitle: string;
  completedActivityCount: number;
  totalActivityCount: number;
}>;

/**
 * Returns a safe, read-only card model for the most recently active sample
 * lesson. It exposes labels/counts only; no learner response data exists in
 * the persisted attempt snapshot.
 */
export async function getResumableLessonPreview(): Promise<ResumableLessonPreview | null> {
  const attempts = await listResumableLessonAttempts();
  for (const attempt of attempts) {
    if (attempt.lessonVersion !== PREVIEW_LESSON_VERSION) continue;
    const lesson = getLessonPreview(attempt.lessonId);
    if (!lesson) continue;
    if (
      attempt.activities.length !== lesson.activities.length ||
      attempt.activities.some((activity, index) => activity.activityId !== lesson.activities[index]?.id)
    ) {
      throw new Error('A saved sample lesson uses an older activity definition and cannot be resumed safely.');
    }
    const currentActivity = attempt.activities.find(
      (activity) => activity.activityId === attempt.currentActivityId,
    ) ?? attempt.activities.find((activity) => activity.status !== 'completed');
    return {
      lessonId: attempt.lessonId,
      lessonTitle: lesson.title,
      currentActivityTitle: currentActivity
        ? lesson.activities.find((activity) => activity.id === currentActivity.activityId)?.title ?? 'Next activity'
        : 'Finish your sample lesson',
      completedActivityCount: attempt.activities.filter((activity) => activity.status === 'completed').length,
      totalActivityCount: attempt.activities.length,
    };
  }
  return null;
}



export type LessonPreviewHistoryItem = Readonly<{
  attemptId: string;
  lessonId: string;
  lessonTitle: string;
  status: 'in_progress' | 'interrupted' | 'completed' | 'abandoned';
  currentActivityTitle: string | null;
  completedActivityCount: number;
  totalActivityCount: number;
  lastEventAt: string;
}>;

/** Display-only local sample history; no responses, assessment data or scores escape. */
export async function getLessonPreviewHistory(limit = 8): Promise<readonly LessonPreviewHistoryItem[]> {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 20) {
    throw new Error('Sample lesson history limit must be an integer from 1 to 20.');
  }
  const attempts = await listRecentLessonAttempts(50);
  const history: LessonPreviewHistoryItem[] = [];
  for (const attempt of attempts) {
    if (attempt.lessonVersion !== PREVIEW_LESSON_VERSION) continue;
    const lesson = getLessonPreview(attempt.lessonId);
    if (!lesson) continue;
    if (
      attempt.activities.length !== lesson.activities.length ||
      attempt.activities.some((activity, index) => activity.activityId !== lesson.activities[index]?.id)
    ) {
      throw new Error('A saved sample lesson uses an older activity definition and cannot be shown in history safely.');
    }
    const currentActivity = attempt.activities.find(
      (activity) => activity.activityId === attempt.currentActivityId,
    );
    history.push({
      attemptId: attempt.attemptId,
      lessonId: attempt.lessonId,
      lessonTitle: lesson.title,
      status: attempt.status,
      currentActivityTitle: currentActivity
        ? lesson.activities.find((activity) => activity.id === currentActivity.activityId)?.title ?? null
        : null,
      completedActivityCount: attempt.activities.filter((activity) => activity.status === 'completed').length,
      totalActivityCount: attempt.activities.length,
      lastEventAt: attempt.lastEventAt,
    });
    if (history.length >= limit) break;
  }
  return history;
}


const interruptionOperations = new Map<string, Promise<LessonAttemptSnapshot | null>>();

/**
 * Marks a live sample attempt as interrupted when the app is backgrounded.
 * This stores only a lifecycle event; the active activity position remains
 * unchanged and temporary learner responses are not persisted.
 */
export function interruptLessonPreviewAttempt(
  attemptId: string,
): Promise<LessonAttemptSnapshot | null> {
  const existing = interruptionOperations.get(attemptId);
  if (existing) return existing;

  let operation!: Promise<LessonAttemptSnapshot | null>;
  operation = (async () => {
    const current = await loadLessonAttemptRecord(attemptId);
    if (!current || current.lessonVersion !== PREVIEW_LESSON_VERSION) {
      throw new Error('The sample lesson attempt could not be found.');
    }
    if (current.status === 'interrupted') return current;
    if (current.status !== 'in_progress') return null;

    return applyEvent(attemptId, {
      type: 'attempt_interrupted',
      eventId: createEventId(attemptId, 'interrupted-' + Math.random().toString(36).slice(2, 10)),
      occurredAt: timestamp(),
    });
  })().finally(() => {
    if (interruptionOperations.get(attemptId) === operation) {
      interruptionOperations.delete(attemptId);
    }
  });

  interruptionOperations.set(attemptId, operation);
  return operation;
}

/**
 * Ends a sample-preview attempt at the learner's explicit request.
 * This is a lifecycle state change, not a deletion operation. The attempt
 * becomes terminal and is excluded from the resumable lesson query.
 */
export async function abandonLessonPreviewAttempt(
  attemptId: string,
): Promise<LessonAttemptSnapshot> {
  const current = await loadLessonAttemptRecord(attemptId);
  if (!current) throw new Error('The sample lesson attempt could not be found.');
  if (current.lessonVersion !== PREVIEW_LESSON_VERSION) {
    throw new Error('This attempt is not a supported sample lesson preview.');
  }
  if (current.status !== 'in_progress' && current.status !== 'interrupted') {
    throw new Error('Only an active sample lesson attempt can be ended.');
  }
  return applyEvent(attemptId, {
    type: 'attempt_abandoned',
    eventId: createEventId(attemptId, 'abandoned'),
    occurredAt: timestamp(),
  });
}
