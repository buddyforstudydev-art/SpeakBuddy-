import type { LessonAttemptSnapshot } from './lessonAttemptLifecycle';

export type LessonActivityAssignment = Readonly<{
  assignmentId: string;
  lessonId: string;
  lessonVersion: string;
  activityId: string;
  attemptId: string | null;
  required: boolean;
}>;

export type LessonActivityCompletionInput = Readonly<{
  assignments: readonly LessonActivityAssignment[];
  attempts: readonly LessonAttemptSnapshot[];
}>;

export type LessonActivityCompletionSummary = Readonly<{
  status: 'measured' | 'no_required_activities';
  formulaVersion: '1.0';
  assignedRequiredActivityCount: number;
  completedRequiredActivityCount: number;
  pendingRequiredActivityCount: number;
  completionRate: number | null;
  completionPercentage: number | null;
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

function assertStableId(value: string, label: string): void {
  if (typeof value !== 'string' || !STABLE_ID.test(value)) {
    throw new Error(label + ' must be a stable identifier without whitespace.');
  }
}

/**
 * Calculates the product-defined engagement metric:
 * completed required activities / assigned required activities.
 * This is activity completion only; it is not competency evidence or mastery.
 * Assignment records are supplied by the future planner/application layer
 * and are not a declaration of a persisted SQLite schema.
 */
export function summarizeLessonActivityCompletion(
  input: LessonActivityCompletionInput,
): LessonActivityCompletionSummary {
  if (!Array.isArray(input.assignments)) throw new Error('Lesson activity assignments must be an array.');
  if (!Array.isArray(input.attempts)) throw new Error('Lesson attempt snapshots must be an array.');

  const attemptsById = new Map<string, LessonAttemptSnapshot>();
  for (const attempt of input.attempts) {
    assertStableId(attempt.attemptId, 'Attempt ID');
    if (attemptsById.has(attempt.attemptId)) throw new Error('Lesson attempt IDs must be unique.');
    attemptsById.set(attempt.attemptId, attempt);
  }

  const assignmentIds = new Set<string>();
  const requiredActivityRefs = new Set<string>();
  let assignedRequiredActivityCount = 0;
  let completedRequiredActivityCount = 0;

  for (const assignment of input.assignments) {
    assertStableId(assignment.assignmentId, 'Assignment ID');
    assertStableId(assignment.lessonId, 'Lesson ID');
    assertStableId(assignment.lessonVersion, 'Lesson version');
    assertStableId(assignment.activityId, 'Activity ID');
    if (typeof assignment.required !== 'boolean') throw new Error('Assignment required flag must be boolean.');
    if (assignmentIds.has(assignment.assignmentId)) throw new Error('Lesson activity assignment IDs must be unique.');
    assignmentIds.add(assignment.assignmentId);

    if (assignment.required) assignedRequiredActivityCount += 1;
    if (assignment.attemptId === null) continue;
    assertStableId(assignment.attemptId, 'Attempt ID');
    const referenceKey = assignment.attemptId + ':' + assignment.activityId;
    if (requiredActivityRefs.has(referenceKey)) {
      throw new Error('A lesson activity cannot be assigned more than once to the same attempt.');
    }
    requiredActivityRefs.add(referenceKey);

    const attempt = attemptsById.get(assignment.attemptId);
    if (!attempt) throw new Error('Assignment references a missing lesson attempt.');
    if (attempt.lessonId !== assignment.lessonId || attempt.lessonVersion !== assignment.lessonVersion) {
      throw new Error('Assignment lesson identity does not match its referenced attempt.');
    }
    const activity = attempt.activities.find((item) => item.activityId === assignment.activityId);
    if (!activity) throw new Error('Assignment references an activity missing from its lesson attempt.');
    if (assignment.required !== activity.required) {
      throw new Error('Assignment required flag does not match the lesson activity definition.');
    }
    if (assignment.required && activity.status === 'completed') completedRequiredActivityCount += 1;
  }

  if (assignedRequiredActivityCount === 0) {
    return {
      status: 'no_required_activities',
      formulaVersion: '1.0',
      assignedRequiredActivityCount: 0,
      completedRequiredActivityCount: 0,
      pendingRequiredActivityCount: 0,
      completionRate: null,
      completionPercentage: null,
    };
  }

  const completionRate = completedRequiredActivityCount / assignedRequiredActivityCount;
  return {
    status: 'measured',
    formulaVersion: '1.0',
    assignedRequiredActivityCount,
    completedRequiredActivityCount,
    pendingRequiredActivityCount: assignedRequiredActivityCount - completedRequiredActivityCount,
    completionRate,
    completionPercentage: completionRate * 100,
  };
}