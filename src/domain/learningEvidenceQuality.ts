export type EvidenceResponseMode = 'spoken' | 'typed' | 'selected' | 'skipped';
export type EvidenceAssessability = 'assessable' | 'too_short' | 'unknown';
export type EvidenceDeviceMode = 'normal' | 'degraded' | 'unknown';

export type LearningEvidenceCandidate = Readonly<{
  eventId: string;
  attemptId: string;
  taskId: string;
  competencyId: string;
  assessmentVersion: string;
  responseMode: EvidenceResponseMode;
  requiresSpokenResponse: boolean;
  requiresIndependentRecall: boolean;
  independentRecallDemonstrated: boolean | null;
  promptRepeated: boolean;
  responseAssessability: EvidenceAssessability;
  deviceMode: EvidenceDeviceMode;
  speechRecognitionConfidence: number | null;
}>;

export type EvidenceQualityPolicy = Readonly<{
  version: string;
  minimumSpeechConfidence: number;
  promptRepeatInvalidatesIndependentRecall: boolean;
}>;

export type EvidenceQualityReasonCode =
  | 'ELIGIBLE'
  | 'TASK_SKIPPED'
  | 'SPOKEN_RESPONSE_REQUIRED'
  | 'INDEPENDENT_RECALL_NOT_DEMONSTRATED'
  | 'REPEATED_PROMPT_INVALIDATES_RECALL'
  | 'RESPONSE_TOO_SHORT'
  | 'ASSESSABILITY_UNKNOWN'
  | 'DEVICE_SCORING_DEGRADED'
  | 'DEVICE_SCORING_UNKNOWN'
  | 'SPEECH_CONFIDENCE_UNAVAILABLE'
  | 'SPEECH_CONFIDENCE_BELOW_THRESHOLD';

export type EvidenceQualityDecision = Readonly<{
  status: 'eligible' | 'excluded' | 'inconclusive';
  reasonCode: EvidenceQualityReasonCode;
  policyVersion: string;
  eventId: string;
  attemptId: string;
  taskId: string;
  competencyId: string;
  assessmentVersion: string;
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const POLICY_VERSION = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

function assertStableId(value: string, label: string): void {
  if (typeof value !== 'string' || !STABLE_ID.test(value)) {
    throw new Error(label + ' must be a stable identifier without whitespace.');
  }
}

function validateCandidate(candidate: LearningEvidenceCandidate): void {
  assertStableId(candidate.eventId, 'Event ID');
  assertStableId(candidate.attemptId, 'Attempt ID');
  assertStableId(candidate.taskId, 'Task ID');
  assertStableId(candidate.competencyId, 'Competency ID');
  assertStableId(candidate.assessmentVersion, 'Assessment version');
  if (!['spoken', 'typed', 'selected', 'skipped'].includes(candidate.responseMode)) {
    throw new Error('Unsupported evidence response mode.');
  }
  if (!['assessable', 'too_short', 'unknown'].includes(candidate.responseAssessability)) {
    throw new Error('Unsupported response assessability.');
  }
  if (!['normal', 'degraded', 'unknown'].includes(candidate.deviceMode)) {
    throw new Error('Unsupported evidence device mode.');
  }
  if (typeof candidate.requiresSpokenResponse !== 'boolean' ||
      typeof candidate.requiresIndependentRecall !== 'boolean' ||
      typeof candidate.promptRepeated !== 'boolean') {
    throw new Error('Evidence task requirements must be boolean.');
  }
  if (candidate.independentRecallDemonstrated !== null &&
      typeof candidate.independentRecallDemonstrated !== 'boolean') {
    throw new Error('Independent recall status must be true, false or null.');
  }
  if (candidate.speechRecognitionConfidence !== null &&
      (typeof candidate.speechRecognitionConfidence !== 'number' ||
       !Number.isFinite(candidate.speechRecognitionConfidence) ||
       candidate.speechRecognitionConfidence < 0 ||
       candidate.speechRecognitionConfidence > 1)) {
    throw new Error('Speech recognition confidence must be between zero and one.');
  }
}

function validatePolicy(policy: EvidenceQualityPolicy): void {
  if (!POLICY_VERSION.test(policy.version)) {
    throw new Error('A versioned evidence-quality policy is required.');
  }
  if (typeof policy.minimumSpeechConfidence !== 'number' ||
      !Number.isFinite(policy.minimumSpeechConfidence) ||
      policy.minimumSpeechConfidence < 0 ||
      policy.minimumSpeechConfidence > 1) {
    throw new Error('The configured speech-confidence threshold must be between zero and one.');
  }
  if (typeof policy.promptRepeatInvalidatesIndependentRecall !== 'boolean') {
    throw new Error('Prompt-repeat policy must be explicitly configured.');
  }
}

function decision(
  candidate: LearningEvidenceCandidate,
  policy: EvidenceQualityPolicy,
  status: EvidenceQualityDecision['status'],
  reasonCode: EvidenceQualityReasonCode,
): EvidenceQualityDecision {
  return {
    status,
    reasonCode,
    policyVersion: policy.version,
    eventId: candidate.eventId,
    attemptId: candidate.attemptId,
    taskId: candidate.taskId,
    competencyId: candidate.competencyId,
    assessmentVersion: candidate.assessmentVersion,
  };
}

/**
 * Applies objective evidence-eligibility rules only.
 * The caller supplies calibrated thresholds and task requirements.
 * This module never scores performance, estimates proficiency or grants mastery.
 */
export function evaluateLearningEvidenceQuality(
  candidate: LearningEvidenceCandidate,
  policy: EvidenceQualityPolicy,
): EvidenceQualityDecision {
  validateCandidate(candidate);
  validatePolicy(policy);

  if (candidate.responseMode === 'skipped') {
    return decision(candidate, policy, 'excluded', 'TASK_SKIPPED');
  }
  if (candidate.requiresSpokenResponse && candidate.responseMode !== 'spoken') {
    return decision(candidate, policy, 'excluded', 'SPOKEN_RESPONSE_REQUIRED');
  }
  if (candidate.requiresIndependentRecall && candidate.independentRecallDemonstrated === false) {
    return decision(candidate, policy, 'excluded', 'INDEPENDENT_RECALL_NOT_DEMONSTRATED');
  }
  if (candidate.requiresIndependentRecall && candidate.independentRecallDemonstrated === null) {
    return decision(candidate, policy, 'inconclusive', 'ASSESSABILITY_UNKNOWN');
  }
  if (candidate.promptRepeated && policy.promptRepeatInvalidatesIndependentRecall &&
      candidate.requiresIndependentRecall) {
    return decision(candidate, policy, 'excluded', 'REPEATED_PROMPT_INVALIDATES_RECALL');
  }
  if (candidate.responseAssessability === 'too_short') {
    return decision(candidate, policy, 'inconclusive', 'RESPONSE_TOO_SHORT');
  }
  if (candidate.responseAssessability === 'unknown') {
    return decision(candidate, policy, 'inconclusive', 'ASSESSABILITY_UNKNOWN');
  }
  if (candidate.deviceMode === 'degraded') {
    return decision(candidate, policy, 'inconclusive', 'DEVICE_SCORING_DEGRADED');
  }
  if (candidate.deviceMode === 'unknown') {
    return decision(candidate, policy, 'inconclusive', 'DEVICE_SCORING_UNKNOWN');
  }
  if (candidate.requiresSpokenResponse) {
    if (candidate.speechRecognitionConfidence === null) {
      return decision(candidate, policy, 'inconclusive', 'SPEECH_CONFIDENCE_UNAVAILABLE');
    }
    if (candidate.speechRecognitionConfidence < policy.minimumSpeechConfidence) {
      return decision(candidate, policy, 'inconclusive', 'SPEECH_CONFIDENCE_BELOW_THRESHOLD');
    }
  }
  return decision(candidate, policy, 'eligible', 'ELIGIBLE');
}