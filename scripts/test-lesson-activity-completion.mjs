import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/lessonActivityCompletion.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { summarizeLessonActivityCompletion } = moduleContext.exports;

function activity(activityId, required, status) {
  return {
    activityId, required, status,
    startedAt: status === 'not_started' ? null : '2026-12-04T10:00:00.000Z',
    lastCheckpointAt: null, checkpointSequence: 0,
    completedAt: status === 'completed' ? '2026-12-04T10:05:00.000Z' : null,
    skippedAt: status === 'skipped' ? '2026-12-04T10:05:00.000Z' : null,
  };
}

function attempt(attemptId, activities, lessonId = 'lesson-01', lessonVersion = '1.0') {
  return {
    attemptId, lessonId, lessonVersion, status: 'in_progress',
    startedAt: '2026-12-04T10:00:00.000Z',
    lastEventAt: '2026-12-04T10:05:00.000Z', currentActivityId: null,
    activities, requiredAssessmentIds: [], satisfiedAssessmentIds: [],
    completedAt: null, abandonedAt: null, eventReceipts: [],
  };
}

test('calculates completed required activities over assigned required activities', () => {
  const snapshot = attempt('attempt-01', [
    activity('objective', true, 'completed'),
    activity('guided', true, 'in_progress'),
    activity('optional-transfer', false, 'completed'),
  ]);
  const result = summarizeLessonActivityCompletion({
    attempts: [snapshot],
    assignments: [
      { assignmentId: 'assign-01', lessonId: 'lesson-01', lessonVersion: '1.0', activityId: 'objective', attemptId: 'attempt-01', required: true },
      { assignmentId: 'assign-02', lessonId: 'lesson-01', lessonVersion: '1.0', activityId: 'guided', attemptId: 'attempt-01', required: true },
      { assignmentId: 'assign-03', lessonId: 'lesson-01', lessonVersion: '1.0', activityId: 'optional-transfer', attemptId: 'attempt-01', required: false },
    ],
  });
  assert.equal(result.status, 'measured');
  assert.equal(result.assignedRequiredActivityCount, 2);
  assert.equal(result.completedRequiredActivityCount, 1);
  assert.equal(result.pendingRequiredActivityCount, 1);
  assert.equal(result.completionRate, 0.5);
  assert.equal(result.completionPercentage, 50);
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'cefrLevel'), false);
});

test('counts assigned but not-started required activities in the denominator', () => {
  const result = summarizeLessonActivityCompletion({
    attempts: [],
    assignments: [{
      assignmentId: 'assign-not-started', lessonId: 'lesson-01',
      lessonVersion: '1.0', activityId: 'objective', attemptId: null, required: true,
    }],
  });
  assert.equal(result.assignedRequiredActivityCount, 1);
  assert.equal(result.completedRequiredActivityCount, 0);
  assert.equal(result.completionRate, 0);
  assert.equal(result.completionPercentage, 0);
});

test('returns no-required-activities rather than a misleading zero or 100 percent', () => {
  const result = summarizeLessonActivityCompletion({
    attempts: [],
    assignments: [{
      assignmentId: 'optional-only', lessonId: 'lesson-01',
      lessonVersion: '1.0', activityId: 'optional', attemptId: null, required: false,
    }],
  });
  assert.equal(result.status, 'no_required_activities');
  assert.equal(result.completionRate, null);
  assert.equal(result.completionPercentage, null);
});

test('a skipped or abandoned attempt activity is not counted as completed', () => {
  const snapshot = attempt('attempt-02', [
    activity('skipped', true, 'skipped'),
    activity('not-started', true, 'not_started'),
  ]);
  const assignments = ['skipped', 'not-started'].map((activityId, index) => ({
    assignmentId: 'assign-' + index, lessonId: 'lesson-01', lessonVersion: '1.0',
    activityId, attemptId: 'attempt-02', required: true,
  }));
  const result = summarizeLessonActivityCompletion({ attempts: [snapshot], assignments });
  assert.equal(result.completedRequiredActivityCount, 0);
  assert.equal(result.pendingRequiredActivityCount, 2);
});

test('rejects duplicate IDs, missing references and definition mismatches', () => {
  const snapshot = attempt('attempt-03', [activity('objective', true, 'completed')]);
  const assignment = {
    assignmentId: 'assign-unique', lessonId: 'lesson-01', lessonVersion: '1.0',
    activityId: 'objective', attemptId: 'attempt-03', required: true,
  };
  assert.throws(() => summarizeLessonActivityCompletion({
    attempts: [snapshot], assignments: [assignment, { ...assignment, assignmentId: 'assign-unique' }],
  }), /assignment IDs must be unique/);
  assert.throws(() => summarizeLessonActivityCompletion({
    attempts: [snapshot], assignments: [{ ...assignment, attemptId: 'missing' }],
  }), /missing lesson attempt/);
  assert.throws(() => summarizeLessonActivityCompletion({
    attempts: [snapshot], assignments: [{ ...assignment, activityId: 'unknown' }],
  }), /activity missing/);
  assert.throws(() => summarizeLessonActivityCompletion({
    attempts: [snapshot], assignments: [{ ...assignment, lessonVersion: '2.0' }],
  }), /identity does not match/);
  assert.throws(() => summarizeLessonActivityCompletion({
    attempts: [snapshot], assignments: [{ ...assignment, required: false }],
  }), /required flag does not match/);
  assert.throws(() => summarizeLessonActivityCompletion({
    attempts: [snapshot, snapshot], assignments: [assignment],
  }), /attempt IDs must be unique/);
});

test('does not mutate the assignments or attempt snapshot', () => {
  const snapshot = attempt('attempt-04', [activity('objective', true, 'completed')]);
  const assignment = {
    assignmentId: 'assign-frozen', lessonId: 'lesson-01', lessonVersion: '1.0',
    activityId: 'objective', attemptId: 'attempt-04', required: true,
  };
  const beforeSnapshot = JSON.stringify(snapshot);
  const beforeAssignment = JSON.stringify(assignment);
  summarizeLessonActivityCompletion({ attempts: [snapshot], assignments: [assignment] });
  assert.equal(JSON.stringify(snapshot), beforeSnapshot);
  assert.equal(JSON.stringify(assignment), beforeAssignment);
});