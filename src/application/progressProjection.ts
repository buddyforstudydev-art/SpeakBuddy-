import type { LessonAttemptSnapshot } from '../domain/lessonAttemptLifecycle';
import {
  summarizeLessonActivityCompletion,
  type LessonActivityAssignment,
  type LessonActivityCompletionSummary,
} from '../domain/lessonActivityCompletion';
import {
  evaluateLearningEvidenceQuality,
  type EvidenceQualityPolicy,
  type LearningEvidenceCandidate,
  type LearningEvidenceQualitySummary,
} from '../domain/learningEvidenceQuality';
import {
  summarizeCompetencyEvidence,
  type CompetencyEvidenceSummary,
  type LearningEvidenceObservation,
} from '../domain/competencyEvidenceSummary';

export type ProgressProjectionInput = Readonly<{
  attempts: readonly LessonAttemptSnapshot[];
  assignments: readonly LessonActivityAssignment[];
  evidenceCandidates: readonly LearningEvidenceCandidate[];
  evidencePolicy: EvidenceQualityPolicy;
  observedAt: string;
}>;

export type ProgressProjection = Readonly<{
  projectionVersion: '1.0';
  observedAt: string;
  lessonActivityCompletion: LessonActivityCompletionSummary;
  evidenceQuality: LearningEvidenceQualitySummary;
  competencyEvidence: readonly CompetencyEvidenceSummary[];
}>;

function assertTimestamp(value: string): void {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) || !Number.isFinite(Date.parse(value))) {
    throw new Error('Progress observation time must be ISO 8601 with an explicit time zone.');
  }
}

function assertUniqueEvidenceIds(candidates: readonly LearningEvidenceCandidate[]): void {
  const ids = new Set<string>();
  for (const candidate of candidates) {
    if (typeof candidate.eventId !== 'string' || candidate.eventId.trim() === '') {
      throw new Error('Learning evidence event IDs must be non-empty.');
    }
    if (ids.has(candidate.eventId)) {
      throw new Error('Learning evidence event IDs must be unique within a projection.');
    }
    ids.add(candidate.eventId);
  }
}

/**
 * Composes existing deterministic learner-domain engines into one read-only
 * projection. It does not persist attempts, score competencies, assign CEFR,
 * infer mastery or create recommendations.
 */
export function buildProgressProjection(input: ProgressProjectionInput): ProgressProjection {
  if (!Array.isArray(input.attempts)) throw new Error('Lesson attempts must be an array.');
  if (!Array.isArray(input.assignments)) throw new Error('Lesson assignments must be an array.');
  if (!Array.isArray(input.evidenceCandidates)) throw new Error('Evidence candidates must be an array.');
  assertTimestamp(input.observedAt);
  assertUniqueEvidenceIds(input.evidenceCandidates);

  const observedAt = new Date(Date.parse(input.observedAt)).toISOString();
  const lessonActivityCompletion = summarizeLessonActivityCompletion({
    attempts: input.attempts,
    assignments: input.assignments,
  });

  const observations: LearningEvidenceObservation[] = input.evidenceCandidates.map((candidate) => ({
    candidate,
    decision: evaluateLearningEvidenceQuality({ candidate, policy: input.evidencePolicy }),
    observedAt,
  }));

  const evidenceQuality: LearningEvidenceQualitySummary = {
    evaluatedCount: observations.length,
    eligibleCount: observations.filter((item) => item.decision.eligibility === 'eligible').length,
    excludedCount: observations.filter((item) => item.decision.eligibility === 'excluded').length,
    inconclusiveCount: observations.filter((item) => item.decision.eligibility === 'inconclusive').length,
    policyVersion: input.evidencePolicy.version,
  };

  const competencyEvidence = summarizeCompetencyEvidence(observations);

  return {
    projectionVersion: '1.0',
    observedAt,
    lessonActivityCompletion,
    evidenceQuality,
    competencyEvidence,
  };
}
