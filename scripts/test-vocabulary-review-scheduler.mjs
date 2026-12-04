import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(
  new URL('../src/domain/vocabularyReviewScheduler.ts', import.meta.url),
  'utf8',
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, {
  exports: moduleContext.exports,
  module: moduleContext,
});
const { applyVocabularyReviewPolicy } = moduleContext.exports;

// Test-only fixtures; these are not SpeakBuddy production intervals.
const testPolicy = {
  version: 'test-policy-v1',
  transitions: {
    confident_correct: { nextState: 'known_provisional', intervalDays: 3, reasonCode: 'CONFIDENT_RETRIEVAL' },
    assisted_correct: { nextState: 'learning', intervalDays: 1, reasonCode: 'ASSISTED_RETRIEVAL' },
    partially_correct: { nextState: 'learning', intervalDays: 1, reasonCode: 'PARTIAL_RETRIEVAL' },
    incorrect: { nextState: 'learning', intervalDays: 0, reasonCode: 'INCORRECT_RETRIEVAL' },
  },
};
const initialSnapshot = {
  state: 'learning',
  lastReviewedAt: null,
  nextReviewAt: null,
  reviewIntervalDays: null,
};

test('applies the supplied policy deterministically and records version/reason', () => {
  const input = {
    current: initialSnapshot,
    outcome: 'confident_correct',
    reviewedAt: '2026-12-04T12:00:00+05:30',
    policy: testPolicy,
  };
  const first = applyVocabularyReviewPolicy(input);
  const second = applyVocabularyReviewPolicy(input);
  assert.equal(first.applied, true);
  assert.equal(first.snapshot.state, 'known_provisional');
  assert.equal(first.snapshot.lastReviewedAt, '2026-12-04T06:30:00.000Z');
  assert.equal(first.snapshot.nextReviewAt, '2026-12-07T06:30:00.000Z');
  assert.equal(first.snapshot.reviewIntervalDays, 3);
  assert.equal(first.policyVersion, 'test-policy-v1');
  assert.equal(first.reasonCode, 'CONFIDENT_RETRIEVAL');
  assert.equal(JSON.stringify(first), JSON.stringify(second));
});

test('not-assessable outcomes preserve current state and dates', () => {
  const current = {
    state: 'review_due',
    lastReviewedAt: '2026-12-01T10:00:00Z',
    nextReviewAt: '2026-12-04T10:00:00Z',
    reviewIntervalDays: 3,
  };
  const result = applyVocabularyReviewPolicy({
    current, outcome: 'not_assessable', reviewedAt: 'not-used', policy: testPolicy,
  });
  assert.equal(result.applied, false);
  assert.equal(result.reasonCode, 'NOT_ASSESSABLE');
  assert.equal(JSON.stringify(result.snapshot), JSON.stringify(current));
});

test('one review cannot assign retained, needs-relearning or new states', () => {
  for (const nextState of ['retained', 'needs_relearning', 'new']) {
    const policy = {
      ...testPolicy,
      transitions: {
        ...testPolicy.transitions,
        confident_correct: { nextState, intervalDays: 10, reasonCode: 'INVALID_SINGLE_REVIEW' },
      },
    };
    assert.throws(() => applyVocabularyReviewPolicy({
      current: initialSnapshot, outcome: 'confident_correct',
      reviewedAt: '2026-12-04T12:00:00Z', policy,
    }), /unsupported state transition/);
  }
});

test('rejects invalid timestamps and missing timezone', () => {
  assert.throws(() => applyVocabularyReviewPolicy({
    current: initialSnapshot, outcome: 'incorrect',
    reviewedAt: '2026-12-04T12:00:00', policy: testPolicy,
  }), /explicit time zone/);
  assert.throws(() => applyVocabularyReviewPolicy({
    current: { ...initialSnapshot, nextReviewAt: 'not-a-date' },
    outcome: 'incorrect', reviewedAt: '2026-12-04T12:00:00Z', policy: testPolicy,
  }), /ISO 8601/);
});

test('rejects invalid policy versions, interval values and reason codes', () => {
  assert.throws(() => applyVocabularyReviewPolicy({
    current: initialSnapshot, outcome: 'incorrect', reviewedAt: '2026-12-04T12:00:00Z',
    policy: { ...testPolicy, version: '' },
  }), /versioned vocabulary review policy/);
  for (const intervalDays of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    const policy = {
      ...testPolicy,
      transitions: {
        ...testPolicy.transitions,
        incorrect: { ...testPolicy.transitions.incorrect, intervalDays },
      },
    };
    assert.throws(() => applyVocabularyReviewPolicy({
      current: initialSnapshot, outcome: 'incorrect', reviewedAt: '2026-12-04T12:00:00Z', policy,
    }), /non-negative safe integer/);
  }
  const invalidReasonPolicy = {
    ...testPolicy,
    transitions: {
      ...testPolicy.transitions,
      incorrect: { ...testPolicy.transitions.incorrect, reasonCode: 'bad reason' },
    },
  };
  assert.throws(() => applyVocabularyReviewPolicy({
    current: initialSnapshot, outcome: 'incorrect',
    reviewedAt: '2026-12-04T12:00:00Z', policy: invalidReasonPolicy,
  }), /stable reason code/);
});

test('does not expose mastery, CEFR or score fields', () => {
  const result = applyVocabularyReviewPolicy({
    current: initialSnapshot, outcome: 'assisted_correct',
    reviewedAt: '2026-12-04T12:00:00Z', policy: testPolicy,
  });
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'cefrLevel'), false);
  assert.equal(Object.hasOwn(result, 'score'), false);
});