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
      if (Object.hasOwn(dependencies, specifier)) return dependencies[specifier];
      throw new Error('Unexpected dependency: ' + specifier);
    },
  });
  return moduleContext.exports;
}

const lifecycle = compile('../src/domain/lessonAttemptLifecycle.ts');
const completion = compile('../src/domain/lessonActivityCompletion.ts', {
  './lessonAttemptLifecycle': lifecycle,
});
const streaks = compile('../src/domain/streaks.ts');

let repositoryAttempts = [];
let repositoryFailure = null;
const repository = {
  iterateAllLessonAttempts: () => ({
    async *[Symbol.asyncIterator]() {
      for (const attempt of repositoryAttempts) yield attempt;
      if (repositoryFailure) throw repositoryFailure;
    },
  }),
};

const app = compile('../src/application/progressSummary.ts', {
  '../data/lessonAttemptRepository': repository,
  '../domain/streaks': streaks,
  '../domain/lessonActivityCompletion': completion,
});
const { startLessonAttempt, applyLessonAttemptEvent } = lifecycle;
const { buildVerifiedProgressSummary, getVerifiedProgressSummary } = app;

function createAttempt({
  attemptId,
  lessonVersion,
  requiredActivities = ['required-1'],
  optionalActivities = [],
  completedActivities = [],
  status = 'in_progress',
  minute = 0,
}) {
  const startedAt = '2026-12-07T10:' + String(minute).padStart(2, '0') + ':00Z';
  let attempt = startLessonAttempt({
    attemptId,
    lessonId: 'lesson-' + attemptId,
    lessonVersion,
    startedAt,
    activities: [
      ...requiredActivities.map((id) => ({ id, required: true })),
      ...optionalActivities.map((id) => ({ id, required: false })),
    ],
  });

  let eventMinute = minute + 1;
  for (const activityId of completedActivities) {
    attempt = applyLessonAttemptEvent(attempt, {
      eventId: attemptId + '-start-' + activityId,
      type: 'activity_started',
      activityId,
      occurredAt: '2026-12-07T10:' + String(eventMinute).padStart(2, '0') + ':00Z',
    }).attempt;
    eventMinute += 1;
    attempt = applyLessonAttemptEvent(attempt, {
      eventId: attemptId + '-complete-' + activityId,
      type: 'activity_completed',
      activityId,
      occurredAt: '2026-12-07T10:' + String(eventMinute).padStart(2, '0') + ':00Z',
    }).attempt;
    eventMinute += 1;
  }

  if (status === 'completed') {
    attempt = applyLessonAttemptEvent(attempt, {
      eventId: attemptId + '-attempt-complete',
      type: 'attempt_completed',
      occurredAt: '2026-12-07T10:' + String(eventMinute).padStart(2, '0') + ':00Z',
    }).attempt;
  } else if (status === 'interrupted') {
    attempt = applyLessonAttemptEvent(attempt, {
      eventId: attemptId + '-attempt-interrupted',
      type: 'attempt_interrupted',
      occurredAt: '2026-12-07T10:' + String(eventMinute).padStart(2, '0') + ':00Z',
    }).attempt;
  } else if (status === 'abandoned') {
    attempt = applyLessonAttemptEvent(attempt, {
      eventId: attemptId + '-attempt-abandoned',
      type: 'attempt_abandoned',
      occurredAt: '2026-12-07T10:' + String(eventMinute).padStart(2, '0') + ':00Z',
    }).attempt;
  }
  return attempt;
}

async function* from(items) {
  for (const item of items) yield item;
}

test('counts only approved required activities and keeps preview attempts separate', async () => {
  const approvedPartial = createAttempt({
    attemptId: 'approved-partial',
    lessonVersion: 'approved:2026.12.1',
    requiredActivities: ['required-a', 'required-b'],
    optionalActivities: ['optional-a'],
    completedActivities: ['required-a', 'optional-a'],
    status: 'in_progress',
    minute: 0,
  });
  const approvedComplete = createAttempt({
    attemptId: 'approved-complete',
    lessonVersion: 'approved:2026.12.2',
    requiredActivities: ['required-c'],
    completedActivities: ['required-c'],
    status: 'completed',
    minute: 20,
  });
  const preview = createAttempt({
    attemptId: 'sample-preview',
    lessonVersion: 'preview-v1',
    completedActivities: ['required-1'],
    status: 'completed',
    minute: 40,
  });
  const unknown = createAttempt({
    attemptId: 'unknown-version',
    lessonVersion: 'draft:2026.12',
    completedActivities: ['required-1'],
    status: 'completed',
    minute: 50,
  });

  const summary = await buildVerifiedProgressSummary(from([
    approvedPartial,
    approvedComplete,
    preview,
    unknown,
  ]));

  assert.equal(summary.status, 'measured');
  assert.equal(summary.approvedLessonAttemptCount, 2);
  assert.equal(summary.completedLessonAttemptCount, 1);
  assert.equal(summary.inProgressLessonAttemptCount, 1);
  assert.equal(summary.assignedRequiredActivityCount, 3);
  assert.equal(summary.completedRequiredActivityCount, 2);
  assert.equal(summary.pendingRequiredActivityCount, 1);
  assert.ok(Math.abs(summary.activityCompletionRate - (2 / 3)) < 0.000001);
  assert.ok(Math.abs(summary.activityCompletionPercentage - (200 / 3)) < 0.000001);
  assert.equal(summary.latestApprovedAttemptEventAt, approvedComplete.lastEventAt);
  assert.equal(summary.recentApprovedAttempts.length, 2);
  assert.equal(summary.recentApprovedAttempts[0].attemptId, 'approved-complete');
  assert.equal(summary.recentApprovedAttempts[0].status, 'completed');
  assert.equal(summary.recentApprovedAttempts[0].assignedRequiredActivityCount, 1);
  assert.equal(summary.recentApprovedAttempts[0].completedRequiredActivityCount, 1);
  assert.equal(summary.recentApprovedAttempts[1].attemptId, 'approved-partial');
  assert.equal(summary.recentApprovedAttempts[1].assignedRequiredActivityCount, 2);
  assert.equal(summary.recentApprovedAttempts[1].completedRequiredActivityCount, 1);
  assert.equal(summary.competencyStatus, 'not_measured');
  assert.equal(Object.hasOwn(summary, 'cefrLevel'), false);
  assert.equal(Object.hasOwn(summary, 'mastery'), false);
  assert.equal(Object.hasOwn(summary, 'skillScore'), false);
});

test('preview-only and empty histories return an explicit no-approved-activity state', async () => {
  const preview = createAttempt({
    attemptId: 'sample-preview',
    lessonVersion: 'preview-v1',
    completedActivities: ['required-1'],
    status: 'completed',
  });
  for (const attempts of [[], [preview]]) {
    const summary = await buildVerifiedProgressSummary(from(attempts));
    assert.equal(summary.status, 'no_approved_activity');
    assert.equal(summary.approvedLessonAttemptCount, 0);
    assert.equal(summary.assignedRequiredActivityCount, 0);
    assert.equal(summary.completedRequiredActivityCount, 0);
    assert.equal(summary.activityCompletionRate, null);
    assert.equal(summary.activityCompletionPercentage, null);
    assert.equal(summary.latestApprovedAttemptEventAt, null);
    assert.deepEqual(JSON.parse(JSON.stringify(summary.recentApprovedAttempts)), []);
    assert.equal(summary.competencyStatus, 'not_measured');
  }
});

test('abandoned and interrupted approved attempts preserve completed activity counts without implying mastery', async () => {
  const interrupted = createAttempt({
    attemptId: 'approved-interrupted',
    lessonVersion: 'approved:2026.12.3',
    requiredActivities: ['required-a', 'required-b'],
    completedActivities: ['required-a'],
    status: 'interrupted',
  });
  const abandoned = createAttempt({
    attemptId: 'approved-abandoned',
    lessonVersion: 'approved:2026.12.4',
    requiredActivities: ['required-c'],
    completedActivities: [],
    status: 'abandoned',
    minute: 10,
  });
  const summary = await buildVerifiedProgressSummary(from([interrupted, abandoned]));
  assert.equal(summary.approvedLessonAttemptCount, 2);
  assert.equal(summary.interruptedLessonAttemptCount, 1);
  assert.equal(summary.abandonedLessonAttemptCount, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(summary.recentApprovedAttempts.map((item) => item.status))), ['abandoned', 'interrupted']);
  assert.equal(summary.recentApprovedAttempts[0].assignedRequiredActivityCount, 1);
  assert.equal(summary.recentApprovedAttempts[1].completedRequiredActivityCount, 1);
  assert.equal(summary.assignedRequiredActivityCount, 3);
  assert.equal(summary.completedRequiredActivityCount, 1);
  assert.equal(summary.pendingRequiredActivityCount, 2);
  assert.equal(summary.competencyStatus, 'not_measured');
});

test('the production entry point consumes the repository iterator', async () => {
  repositoryAttempts = [
    createAttempt({
      attemptId: 'repository-approved',
      lessonVersion: 'approved:release-1',
      completedActivities: ['required-1'],
      status: 'completed',
    }),
    createAttempt({
      attemptId: 'repository-preview',
      lessonVersion: 'preview-v1',
      completedActivities: ['required-1'],
      status: 'completed',
    }),
  ];
  repositoryFailure = null;
  const summary = await getVerifiedProgressSummary();
  assert.equal(summary.approvedLessonAttemptCount, 1);
  assert.equal(summary.completedRequiredActivityCount, 1);
});

test('repository read failure rejects the projection rather than returning a partial summary', async () => {
  repositoryAttempts = [
    createAttempt({
      attemptId: 'before-failure',
      lessonVersion: 'approved:release-1',
      completedActivities: ['required-1'],
    }),
  ];
  repositoryFailure = new Error('simulated cursor failure');
  await assert.rejects(getVerifiedProgressSummary(), /simulated cursor failure/);
  repositoryFailure = null;
  repositoryAttempts = [];
});
test('approved activity timeline is bounded to the eight most recent attempts', async () => {
  const attempts = Array.from({ length: 11 }, (_, index) => createAttempt({
    attemptId: 'approved-history-' + String(index).padStart(2, '0'),
    lessonVersion: 'approved:timeline-' + index,
    completedActivities: ['required-1'],
    status: index % 2 === 0 ? 'completed' : 'in_progress',
    minute: index * 5,
  }));
  const summary = await buildVerifiedProgressSummary(from(attempts));
  assert.equal(summary.recentApprovedAttempts.length, 8);
  assert.equal(summary.recentApprovedAttempts[0].attemptId, 'approved-history-10');
  assert.equal(summary.recentApprovedAttempts[7].attemptId, 'approved-history-03');
});

