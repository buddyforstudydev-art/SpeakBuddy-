import { iterateAllLessonAttempts } from '../data/lessonAttemptRepository';
import { isApprovedLessonVersion } from '../domain/streaks';
import { summarizeLessonActivityCompletion } from '../domain/lessonActivityCompletion';
import type { LessonAttemptSnapshot, LessonAttemptStatus } from '../domain/lessonAttemptLifecycle';

export type VerifiedProgressTimelineItem = Readonly<{
  attemptId: string;
  status: LessonAttemptStatus;
  lastEventAt: string;
  assignedRequiredActivityCount: number;
  completedRequiredActivityCount: number;
}>;

export type VerifiedProgressSummary = Readonly<{
  summaryVersion: '1.0';
  status: 'measured' | 'no_approved_activity';
  approvedLessonAttemptCount: number;
  completedLessonAttemptCount: number;
  inProgressLessonAttemptCount: number;
  interruptedLessonAttemptCount: number;
  abandonedLessonAttemptCount: number;
  assignedRequiredActivityCount: number;
  completedRequiredActivityCount: number;
  pendingRequiredActivityCount: number;
  activityCompletionRate: number | null;
  activityCompletionPercentage: number | null;
  latestApprovedAttemptEventAt: string | null;
  recentApprovedAttempts: readonly VerifiedProgressTimelineItem[];
  competencyStatus: 'not_measured';
  explanation: string;
}>;

/**
 * Builds a read-only summary from the complete local attempt stream.
 * Only approved:<version-id> records are accepted. Preview, demo, draft and
 * unknown lesson versions are excluded.
 *
 * Activity completion is an engagement measure, not evidence of proficiency.
 * This service does not score skills, assign CEFR levels or infer mastery.
 */
export async function buildVerifiedProgressSummary(
  attempts: AsyncIterable<LessonAttemptSnapshot>,
): Promise<VerifiedProgressSummary> {
  let approvedLessonAttemptCount = 0;
  let completedLessonAttemptCount = 0;
  let inProgressLessonAttemptCount = 0;
  let interruptedLessonAttemptCount = 0;
  let abandonedLessonAttemptCount = 0;
  let assignedRequiredActivityCount = 0;
  let completedRequiredActivityCount = 0;
  let pendingRequiredActivityCount = 0;
  let latestApprovedAttemptEventAt: string | null = null;
  const recentApprovedAttempts: Array<{
    attemptId: string;
    status: LessonAttemptStatus;
    lastEventAt: string;
    assignedRequiredActivityCount: number;
    completedRequiredActivityCount: number;
  }> = [];

  for await (const attempt of attempts) {
    if (!isApprovedLessonVersion(attempt.lessonVersion)) continue;

    approvedLessonAttemptCount += 1;
    switch (attempt.status) {
      case 'completed':
        completedLessonAttemptCount += 1;
        break;
      case 'in_progress':
        inProgressLessonAttemptCount += 1;
        break;
      case 'interrupted':
        interruptedLessonAttemptCount += 1;
        break;
      case 'abandoned':
        abandonedLessonAttemptCount += 1;
        break;
    }

    const assignments = attempt.activities.map((activity) => ({
      assignmentId: activity.activityId,
      lessonId: attempt.lessonId,
      lessonVersion: attempt.lessonVersion,
      activityId: activity.activityId,
      attemptId: attempt.attemptId,
      required: activity.required,
    }));

    const completion = summarizeLessonActivityCompletion({
      attempts: [attempt],
      assignments,
    });

    assignedRequiredActivityCount += completion.assignedRequiredActivityCount;
    completedRequiredActivityCount += completion.completedRequiredActivityCount;
    pendingRequiredActivityCount += completion.pendingRequiredActivityCount;

    const lastEventTimestamp = Date.parse(attempt.lastEventAt);
    if (!Number.isFinite(lastEventTimestamp)) {
      throw new Error('Approved lesson activity contains an invalid event timestamp.');
    }
    const requiredActivities = attempt.activities.filter((activity) => activity.required);
    recentApprovedAttempts.push({
      attemptId: attempt.attemptId,
      status: attempt.status,
      lastEventAt: new Date(lastEventTimestamp).toISOString(),
      assignedRequiredActivityCount: requiredActivities.length,
      completedRequiredActivityCount: requiredActivities.filter((activity) => activity.status === 'completed').length,
    });
    recentApprovedAttempts.sort((left, right) =>
      Date.parse(right.lastEventAt) - Date.parse(left.lastEventAt) ||
      left.attemptId.localeCompare(right.attemptId),
    );
    if (recentApprovedAttempts.length > 8) recentApprovedAttempts.pop();

    if (
      latestApprovedAttemptEventAt === null ||
      lastEventTimestamp > Date.parse(latestApprovedAttemptEventAt)
    ) {
      latestApprovedAttemptEventAt = new Date(lastEventTimestamp).toISOString();
    }
  }

  const hasAssignedActivities = assignedRequiredActivityCount > 0;
  const activityCompletionRate = hasAssignedActivities
    ? completedRequiredActivityCount / assignedRequiredActivityCount
    : null;

  return {
    summaryVersion: '1.0',
    status: hasAssignedActivities ? 'measured' : 'no_approved_activity',
    approvedLessonAttemptCount,
    completedLessonAttemptCount,
    inProgressLessonAttemptCount,
    interruptedLessonAttemptCount,
    abandonedLessonAttemptCount,
    assignedRequiredActivityCount,
    completedRequiredActivityCount,
    pendingRequiredActivityCount,
    activityCompletionRate,
    activityCompletionPercentage: activityCompletionRate === null
      ? null
      : activityCompletionRate * 100,
    latestApprovedAttemptEventAt,
    recentApprovedAttempts,
    competencyStatus: 'not_measured',
    explanation: 'Activity completion reflects required activities in approved lessons only. It is not a skill score, CEFR estimate or proof of mastery.',
  };
}

/** Production entry point; the complete cursor is consumed before returning. */
export function getVerifiedProgressSummary(): Promise<VerifiedProgressSummary> {
  return buildVerifiedProgressSummary(iterateAllLessonAttempts());
}
