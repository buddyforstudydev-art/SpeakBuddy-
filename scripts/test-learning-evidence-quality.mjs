import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/learningEvidenceQuality.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { evaluateLearningEvidenceQuality } = moduleContext.exports;

const policy = {
  version: 'calibrated-policy-test-v1',
  minimumSpeechConfidence: 0.8,
  promptRepeatInvalidatesIndependentRecall: true,
};
const validSpokenEvidence = {
  eventId: 'event-001', attemptId: 'attempt-001', taskId: 'task-001',
  competencyId: 'speaking-production', assessmentVersion: 'rubric-v1',
  responseMode: 'spoken', requiresSpokenResponse: true,
  requiresIndependentRecall: true, independentRecallDemonstrated: true,
  promptRepeated: false, responseAssessability: 'assessable',
  deviceMode: 'normal', speechRecognitionConfidence: 0.92,
};

test('accepts evidence meeting the externally supplied quality policy', () => {
  const result = evaluateLearningEvidenceQuality(validSpokenEvidence, policy);
  assert.equal(result.status, 'eligible');
  assert.equal(result.reasonCode, 'ELIGIBLE');
  assert.equal(result.policyVersion, 'calibrated-policy-test-v1');
  assert.equal(Object.hasOwn(result, 'score'), false);
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'cefrLevel'), false);
});

test('excludes skipped or typed/selected attempts when speech is required', () => {
  const skipped = evaluateLearningEvidenceQuality({ ...validSpokenEvidence, responseMode: 'skipped' }, policy);
  assert.equal(skipped.status, 'excluded');
  assert.equal(skipped.reasonCode, 'TASK_SKIPPED');
  for (const responseMode of ['typed', 'selected']) {
    const result = evaluateLearningEvidenceQuality({ ...validSpokenEvidence, responseMode }, policy);
    assert.equal(result.status, 'excluded');
    assert.equal(result.reasonCode, 'SPOKEN_RESPONSE_REQUIRED');
  }
});

test('does not accept false independent recall or repeated prompt as independent retrieval', () => {
  const notIndependent = evaluateLearningEvidenceQuality({
    ...validSpokenEvidence, independentRecallDemonstrated: false,
  }, policy);
  assert.equal(notIndependent.status, 'excluded');
  assert.equal(notIndependent.reasonCode, 'INDEPENDENT_RECALL_NOT_DEMONSTRATED');
  const repeated = evaluateLearningEvidenceQuality({ ...validSpokenEvidence, promptRepeated: true }, policy);
  assert.equal(repeated.status, 'excluded');
  assert.equal(repeated.reasonCode, 'REPEATED_PROMPT_INVALIDATES_RECALL');
});

test('returns inconclusive for missing or below-threshold speech confidence', () => {
  const missing = evaluateLearningEvidenceQuality({
    ...validSpokenEvidence, speechRecognitionConfidence: null,
  }, policy);
  assert.equal(missing.status, 'inconclusive');
  assert.equal(missing.reasonCode, 'SPEECH_CONFIDENCE_UNAVAILABLE');
  const low = evaluateLearningEvidenceQuality({
    ...validSpokenEvidence, speechRecognitionConfidence: 0.79,
  }, policy);
  assert.equal(low.status, 'inconclusive');
  assert.equal(low.reasonCode, 'SPEECH_CONFIDENCE_BELOW_THRESHOLD');
});

test('returns inconclusive for short, unassessable or degraded device observations', () => {
  for (const [overrides, reasonCode] of [
    [{ responseAssessability: 'too_short' }, 'RESPONSE_TOO_SHORT'],
    [{ responseAssessability: 'unknown' }, 'ASSESSABILITY_UNKNOWN'],
    [{ deviceMode: 'degraded' }, 'DEVICE_SCORING_DEGRADED'],
    [{ deviceMode: 'unknown' }, 'DEVICE_SCORING_UNKNOWN'],
  ]) {
    const result = evaluateLearningEvidenceQuality({ ...validSpokenEvidence, ...overrides }, policy);
    assert.equal(result.status, 'inconclusive');
    assert.equal(result.reasonCode, reasonCode);
  }
});

test('allows non-speaking recognition tasks without requiring STT confidence', () => {
  const result = evaluateLearningEvidenceQuality({
    ...validSpokenEvidence, responseMode: 'selected', requiresSpokenResponse: false,
    requiresIndependentRecall: false, independentRecallDemonstrated: null,
    speechRecognitionConfidence: null,
  }, policy);
  assert.equal(result.status, 'eligible');
});

test('validates policy and evidence metadata instead of trusting external callers', () => {
  assert.throws(() => evaluateLearningEvidenceQuality(validSpokenEvidence, { ...policy, version: '' }), /versioned evidence-quality policy/);
  assert.throws(() => evaluateLearningEvidenceQuality(validSpokenEvidence, { ...policy, minimumSpeechConfidence: 2 }), /between zero and one/);
  assert.throws(() => evaluateLearningEvidenceQuality({ ...validSpokenEvidence, speechRecognitionConfidence: 1.2 }, policy), /between zero and one/);
  assert.throws(() => evaluateLearningEvidenceQuality({ ...validSpokenEvidence, eventId: 'invalid id' }, policy), /stable identifier/);
});