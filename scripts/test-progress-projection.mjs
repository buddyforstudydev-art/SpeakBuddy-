import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function compile(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const moduleContext = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: moduleContext.exports,
    module: moduleContext,
    require: (specifier) => {
      if (dependencies[specifier]) return dependencies[specifier];
      throw new Error('Unexpected dependency: ' + specifier);
    },
  });
  return moduleContext.exports;
}

const lifecycle = compile('../src/domain/lessonAttemptLifecycle.ts');
const completion = compile('../src/domain/lessonActivityCompletion.ts', {
  './lessonAttemptLifecycle': lifecycle,
});
const quality = compile('../src/domain/learningEvidenceQuality.ts');
const competency = compile('../src/domain/competencyEvidenceSummary.ts', {
  './learningEvidenceQuality': quality,
});
const app = compile('../src/application/progressProjection.ts', {
  '../domain/lessonAttemptLifecycle': lifecycle,
  '../domain/lessonActivityCompletion': completion,
  '../domain/learningEvidenceQuality': quality,
  '../domain/competencyEvidenceSummary': competency,
});
const { startLessonAttempt, applyLessonAttemptEvent } = lifecycle;
const { buildProgressProjection } = app;

const policy = {
  version: 'projection-test-policy-v1',
  minimumSpeechConfidence: 0.8,
  promptRepeatInvalidatesIndependentRecall: true,
};

function attemptWithCompletedActivity() {
  let attempt = startLessonAttempt({
    attemptId: 'attempt-01',
    lessonId: 'lesson-01',
    lessonVersion: '1.0',
    startedAt: '2026-12-04T10:00:00Z',
    activities: [{ id: 'activity-01', required: true }, { id: 'activity-02', required: false }],
  });
  attempt = applyLessonAttemptEvent(attempt, {
    eventId: 'event-start',
    type: 'activity_started',
    activityId: 'activity-01',
    occurredAt: '2026-12-04T10:01:00Z',
  }).attempt;
  attempt = applyLessonAttemptEvent(attempt, {
    eventId: 'event-complete',
    type: 'activity_completed',
    activityId: 'activity-01',
    occurredAt: '2026-12-04T10:02:00Z',
  }).attempt;
  return attempt;
}

function evidence(eventId, overrides = {}) {
  return {
    eventId,
    attemptId: 'attempt-01',
    taskId: eventId,
    competencyId: 'speaking-production',
    assessmentVersion: 'rubric-v1',
    responseMode: 'spoken',
    requiresSpokenResponse: true,
    requiresIndependentRecall: true,
    independentRecallDemonstrated: true,
    promptRepeated: false,
    responseAssessability: 'assessable',
    deviceMode: 'normal',
    speechRecognitionConfidence: 0.95,
    ...overrides,
  };
}

test('composes required-activity completion, evidence quality and competency evidence read-only', () => {
  const result = buildProgressProjection({
    attempts: [attemptWithCompletedActivity()],
    assignments: [
      { assignmentId: 'assign-01', lessonId: 'lesson-01', lessonVersion: '1.0', activityId: 'activity-01', attemptId: 'attempt-01', required: true },
      { assignmentId: 'assign-02', lessonId: 'lesson-01', lessonVersion: '1.0', activityId: 'activity-02', attemptId: 'attempt-01', required: false },
    ],
    evidenceCandidates: [evidence('evidence-01'), evidence('evidence-02', { taskId: 'task-02' })],
    competencyIds: ['speaking-production'],
    evidencePolicy: policy,
    observedAt: '2026-12-04T12:00:00+05:30',
  });

  assert.equal(result.projectionVersion, '1.0');
  assert.equal(result.observedAt, '2026-12-04T06:30:00.000Z');
  assert.equal(result.lessonActivityCompletion.assignedRequiredActivityCount, 1);
  assert.equal(result.lessonActivityCompletion.completedRequiredActivityCount, 1);
  assert.equal(result.evidenceQuality.eligibleCount, 2);
  assert.equal(result.competencyEvidence.summaries.length, 1);
  assert.equal(result.competencyEvidence.summaries[0].status, 'evidence_available');
  assert.equal(Object.hasOwn(result, 'cefrLevel'), false);
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'score'), false);
});

test('keeps completion and competency evidence separate', () => {
  const result = buildProgressProjection({
    attempts: [attemptWithCompletedActivity()],
    assignments: [
      { assignmentId: 'assign-01', lessonId: 'lesson-01', lessonVersion: '1.0', activityId: 'activity-01', attemptId: 'attempt-01', required: true },
    ],
    evidenceCandidates: [evidence('evidence-low', { speechRecognitionConfidence: 0.2 })],
    competencyIds: ['speaking-production'],
    evidencePolicy: policy,
    observedAt: '2026-12-04T12:00:00Z',
  });
  assert.equal(result.lessonActivityCompletion.completionPercentage, 100);
  assert.equal(result.evidenceQuality.eligibleCount, 0);
  assert.equal(result.competencyEvidence.summaries[0]?.status, 'no_valid_evidence');
});

test('rejects duplicate evidence event IDs and invalid observation timestamps', () => {
  const base = {
    attempts: [],
    assignments: [],
    evidenceCandidates: [evidence('same'), evidence('same')],
    competencyIds: ['speaking-production'],
    evidencePolicy: policy,
    observedAt: '2026-12-04T12:00:00Z',
  };
  assert.throws(() => buildProgressProjection(base), /must be unique/);
  assert.throws(() => buildProgressProjection({ ...base, evidenceCandidates: [], observedAt: '2026-12-04T12:00:00' }), /explicit time zone/);
});

test('rejects invalid assignment references through the existing completion contract', () => {
  assert.throws(() => buildProgressProjection({
    attempts: [attemptWithCompletedActivity()],
    assignments: [
      { assignmentId: 'assign-01', lessonId: 'other-lesson', lessonVersion: '1.0', activityId: 'activity-01', attemptId: 'attempt-01', required: true },
    ],
    evidenceCandidates: [],
    competencyIds: ['speaking-production'],
    evidencePolicy: policy,
    observedAt: '2026-12-04T12:00:00Z',
  }), /identity does not match/);
});

test('empty input produces an explicit no-evidence projection, not zeroed skill estimates', () => {
  const result = buildProgressProjection({
    attempts: [], assignments: [], evidenceCandidates: [], competencyIds: ['speaking-production'], evidencePolicy: policy,
    observedAt: '2026-12-04T12:00:00Z',
  });
  assert.equal(result.lessonActivityCompletion.status, 'no_required_activities');
  assert.equal(result.evidenceQuality.eligibleCount, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(result.competencyEvidence.summaries)), [{ competencyId: 'speaking-production', status: 'no_valid_evidence', observationCount: 0, eligibleEvidenceCount: 0, excludedObservationCount: 0, inconclusiveObservationCount: 0, distinctValidTaskCount: 0, lastValidEvidenceAt: null, assessmentVersions: [], excludedReasonCounts: {}, inconclusiveReasonCounts: {} }]);
});
