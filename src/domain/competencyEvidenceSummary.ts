import type { EvidenceQualityDecision, LearningEvidenceCandidate } from './learningEvidenceQuality';

export type LearningEvidenceObservation = Readonly<{
  candidate: LearningEvidenceCandidate;
  decision: EvidenceQualityDecision;
  observedAt: string;
}>;

export type CompetencyEvidenceSummary = Readonly<{
  competencyId: string;
  status: 'no_valid_evidence' | 'evidence_available';
  observationCount: number;
  eligibleEvidenceCount: number;
  excludedObservationCount: number;
  inconclusiveObservationCount: number;
  distinctValidTaskCount: number;
  lastValidEvidenceAt: string | null;
  assessmentVersions: readonly string[];
  excludedReasonCounts: Readonly<Record<string, number>>;
  inconclusiveReasonCounts: Readonly<Record<string, number>>;
}>;

export type CompetencyEvidenceSummaryResult = Readonly<{
  summaries: readonly CompetencyEvidenceSummary[];
  totalObservationCount: number;
  totalEligibleEvidenceCount: number;
  duplicateEventCount: 0;
  formulaVersion: '1.0';
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const TIMESTAMP =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/;

function assertId(value: string, label: string): void {
  if (typeof value !== 'string' || !STABLE_ID.test(value)) {
    throw new Error(label + ' must be a stable identifier without whitespace.');
  }
}

function normalizeTimestamp(value: string): string {
  const match = TIMESTAMP.exec(value);
  if (!match) throw new Error('Evidence observation time must be ISO 8601 with an explicit time zone.');
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offset = match[7];
  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) {
    throw new Error('Evidence observation time is not a valid calendar timestamp.');
  }
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > daysInMonth[month - 1]) {
    throw new Error('Evidence observation time is not a valid calendar date.');
  }
  if (offset !== 'Z') {
    const offsetHours = Number(offset.slice(1, 3));
    const offsetMinutes = Number(offset.slice(4, 6));
    if (offsetHours > 14 || offsetMinutes > 59 || (offsetHours === 14 && offsetMinutes !== 0)) {
      throw new Error('Evidence observation time has an invalid UTC offset.');
    }
  }
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) throw new Error('Evidence observation time is invalid.');
  return new Date(timestamp).toISOString();
}

function incrementCount(counts: Record<string, number>, key: string): void {
  counts[key] = (counts[key] ?? 0) + 1;
}

type MutableSummary = {
  competencyId: string;
  observationCount: number;
  eligibleEvidenceCount: number;
  excludedObservationCount: number;
  inconclusiveObservationCount: number;
  validTaskIds: Set<string>;
  lastValidEvidenceAt: string | null;
  assessmentVersions: Set<string>;
  excludedReasonCounts: Record<string, number>;
  inconclusiveReasonCounts: Record<string, number>;
};

/**
 * Aggregates quality-gated observations without creating proficiency estimates.
 * Competency IDs are supplied by the approved upstream taxonomy; this module
 * does not introduce or label a competing competency framework.
 */
export function summarizeCompetencyEvidence(input: Readonly<{
  competencyIds: readonly string[];
  observations: readonly LearningEvidenceObservation[];
}>): CompetencyEvidenceSummaryResult {
  if (!Array.isArray(input.competencyIds)) throw new Error('Competency IDs must be an array.');
  if (!Array.isArray(input.observations)) throw new Error('Evidence observations must be an array.');

  const summaries = new Map<string, MutableSummary>();
  for (const competencyId of input.competencyIds) {
    assertId(competencyId, 'Competency ID');
    if (summaries.has(competencyId)) throw new Error('Requested competency IDs must be unique.');
    summaries.set(competencyId, {
      competencyId, observationCount: 0, eligibleEvidenceCount: 0,
      excludedObservationCount: 0, inconclusiveObservationCount: 0,
      validTaskIds: new Set(), lastValidEvidenceAt: null,
      assessmentVersions: new Set(), excludedReasonCounts: {},
      inconclusiveReasonCounts: {},
    });
  }

  const seenEvents = new Set<string>();
  for (const observation of input.observations) {
    const candidate = observation.candidate;
    const decision = observation.decision;
    assertId(candidate.eventId, 'Event ID');
    assertId(candidate.attemptId, 'Attempt ID');
    assertId(candidate.taskId, 'Task ID');
    assertId(candidate.competencyId, 'Competency ID');
    assertId(candidate.assessmentVersion, 'Assessment version');
    if (seenEvents.has(candidate.eventId)) throw new Error('Evidence event IDs must be unique; replay duplicates before aggregation.');
    seenEvents.add(candidate.eventId);
    const summary = summaries.get(candidate.competencyId);
    if (!summary) throw new Error('Evidence references a competency not requested in this summary.');
    if (decision.eventId !== candidate.eventId ||
        decision.attemptId !== candidate.attemptId ||
        decision.taskId !== candidate.taskId ||
        decision.competencyId !== candidate.competencyId ||
        decision.assessmentVersion !== candidate.assessmentVersion) {
      throw new Error('Evidence quality decision does not match its observation.');
    }
    if (!STABLE_ID.test(decision.policyVersion)) {
      throw new Error('Evidence quality decision must include a stable policy version.');
    }
    const observedAt = normalizeTimestamp(observation.observedAt);
    summary.observationCount += 1;

    if (decision.status === 'eligible') {
      summary.eligibleEvidenceCount += 1;
      summary.validTaskIds.add(candidate.taskId);
      summary.assessmentVersions.add(candidate.assessmentVersion);
      if (summary.lastValidEvidenceAt === null ||
          Date.parse(observedAt) > Date.parse(summary.lastValidEvidenceAt)) {
        summary.lastValidEvidenceAt = observedAt;
      }
    } else if (decision.status === 'excluded') {
      summary.excludedObservationCount += 1;
      incrementCount(summary.excludedReasonCounts, decision.reasonCode);
    } else if (decision.status === 'inconclusive') {
      summary.inconclusiveObservationCount += 1;
      incrementCount(summary.inconclusiveReasonCounts, decision.reasonCode);
    } else {
      throw new Error('Unknown evidence quality decision status.');
    }
  }

  const output = [...summaries.values()].map((summary): CompetencyEvidenceSummary => ({
    competencyId: summary.competencyId,
    status: summary.eligibleEvidenceCount > 0 ? 'evidence_available' : 'no_valid_evidence',
    observationCount: summary.observationCount,
    eligibleEvidenceCount: summary.eligibleEvidenceCount,
    excludedObservationCount: summary.excludedObservationCount,
    inconclusiveObservationCount: summary.inconclusiveObservationCount,
    distinctValidTaskCount: summary.validTaskIds.size,
    lastValidEvidenceAt: summary.lastValidEvidenceAt,
    assessmentVersions: [...summary.assessmentVersions].sort(),
    excludedReasonCounts: { ...summary.excludedReasonCounts },
    inconclusiveReasonCounts: { ...summary.inconclusiveReasonCounts },
  }));
  const totalObservationCount = output.reduce((sum, item) => sum + item.observationCount, 0);
  const totalEligibleEvidenceCount = output.reduce((sum, item) => sum + item.eligibleEvidenceCount, 0);
  return {
    summaries: output,
    totalObservationCount,
    totalEligibleEvidenceCount,
    duplicateEventCount: 0,
    formulaVersion: '1.0',
  };
}