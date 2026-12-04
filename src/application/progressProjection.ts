import type { LessonAttemptSnapshot } from '../domain/lessonAttemptLifecycle';
import {
  summarizeLessonActivityCompletion,
  type LessonActivityAssignment,
  type LessonActivityCompletionSummary,
} from '../domain/lessonActivityCompletion';
import {
  evaluateLearningEvidenceQuality,
  type EvidenceQualityDecision,
  type EvidenceQualityPolicy,
  type LearningEvidenceCandidate,
} from '../domain/learningEvidenceQuality';
import {
  summarizeCompetencyEvidence,
  type CompetencyEvidenceSummaryResult,
  type LearningEvidenceObservation,
} from '../domain/competencyEvidenceSummary';

export type ProgressProjectionInput = Readonly<{
  attempts: readonly LessonAttemptSnapshot[];
  assignments: readonly LessonActivityAssignment[];
  evidenceCandidates: readonly LearningEvidenceCandidate[];
  competencyIds: readonly string[];
  evidencePolicy: EvidenceQualityPolicy;
  observedAt: string;
}>;

export type ProgressProjection = Readonly<{
  projectionVersion: '1.0';
  observedAt: string;
  lessonActivityCompletion: LessonActivityCompletionSummary;
  evidenceQuality: Readonly<{
    evaluatedCount: number;
    eligibleCount: number;
    excludedCount: number;
    inconclusiveCount: number;
    policyVersion: string;
  }>;
  competencyEvidence: CompetencyEvidenceSummaryResult;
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
  if (!Array.isArray(input.competencyIds)) throw new Error('Competency IDs must be an array.');
  assertTimestamp(input.observedAt);

  const observedAt = new Date(Date.parse(input.observedAt)).toISOString();
  assertUniqueEvidenceIds(input.evidenceCandidates);
  const declaredCompetencies = new Set(input.competencyIds);
  for (const candidate of input.evidenceCandidates) {
    if (!declaredCompetencies.has(candidate.competencyId)) {
      throw new Error('Evidence references a competency not declared in the progress projection.');
    }
  }
  const lessonActivityCompletion = summarizeLessonActivityCompletion({
    attempts: input.attempts,
    assignments: input.assignments,
  });

  const decisions: readonly EvidenceQualityDecision[] = input.evidenceCandidates.map((candidate) =>
    evaluateLearningEvidenceQuality(candidate, input.evidencePolicy),
  );

  const observations: LearningEvidenceObservation[] = input.evidenceCandidates.map((candidate, index) => ({
    candidate,
    decision: decisions[index],
    observedAt,
  }));

  const evidenceQuality = {
    evaluatedCount: decisions.length,
    eligibleCount: decisions.filter((item) => item.status === 'eligible').length,
    excludedCount: decisions.filter((item) => item.status === 'excluded').length,
    inconclusiveCount: decisions.filter((item) => item.status === 'inconclusive').length,
    policyVersion: input.evidencePolicy.version,
  };

  const competencyEvidence = summarizeCompetencyEvidence({
    competencyIds: input.competencyIds,
    observations,
  });

  return {
    projectionVersion: '1.0',
    observedAt,
    lessonActivityCompletion,
    evidenceQuality,
    competencyEvidence,
  };
}
