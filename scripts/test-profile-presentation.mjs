import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/application/profilePresentation.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});
const moduleContext = { exports: {} };
const labels = {
  learningGoals: [
    { value: 'everyday', label: 'Speak confidently in everyday situations' },
    { value: 'education', label: 'Improve spoken English for college or education' },
  ],
  deadlines: [
    { value: 'one_month', label: 'Within one month' },
    { value: 'none', label: 'No fixed deadline' },
  ],
  comfortOptions: [
    { value: 'simple_sentences', label: 'I can speak simple sentences' },
  ],
};
runInNewContext(compiled.outputText, {
  exports: moduleContext.exports,
  module: moduleContext,
  require: (id) => {
    if (id === '../data/onboarding') return labels;
    throw new Error('Unexpected module dependency: ' + id);
  },
});

const { presentLearnerProfile } = moduleContext.exports;

function makeProfile(overrides = {}) {
  return {
    draft: {
      goal: 'education',
      goalDetail: '',
      deadline: 'none',
      dailyMinutes: 15,
      nativeLanguage: { code: 'hi', name: 'Hindi' },
      speakingComfort: 'simple_sentences',
    },
    onboardingCompleted: true,
    diagnosticStatus: 'deferred',
    ...overrides,
  };
}

test('completed learner profile is presented from saved onboarding values', () => {
  const view = presentLearnerProfile(makeProfile());
  assert.equal(view.isDeviceLocal, true);
  assert.equal(view.goal, 'Improve spoken English for college or education');
  assert.equal(view.deadline, 'No fixed deadline');
  assert.equal(view.dailyPractice, '15 minutes per day');
  assert.equal(view.nativeLanguage, 'Hindi');
  assert.equal(view.speakingComfort, 'I can speak simple sentences');
  assert.equal(view.diagnosticStatus, 'Deferred');
});

test('profile mapper never produces a placement score from self-reported answers', () => {
  const view = presentLearnerProfile(makeProfile());
  assert.equal(Object.hasOwn(view, 'cefrLevel'), false);
  assert.equal(Object.hasOwn(view, 'score'), false);
});

test('missing or incomplete local profile maps to no profile presentation', () => {
  assert.equal(presentLearnerProfile(null), null);
  assert.equal(presentLearnerProfile(makeProfile({ onboardingCompleted: false })), null);
});

test('unknown option values are handled without throwing', () => {
  const view = presentLearnerProfile(makeProfile({
    draft: {
      goal: 'unknown',
      goalDetail: 'My own goal',
      deadline: 'unknown',
      dailyMinutes: null,
      nativeLanguage: null,
      speakingComfort: null,
    },
    diagnosticStatus: 'not_started',
  }));
  assert.equal(view.goal, 'Not available');
  assert.equal(view.goalDetail, 'My own goal');
  assert.equal(view.deadline, 'Not available');
  assert.equal(view.dailyPractice, 'Not set');
  assert.equal(view.nativeLanguage, 'Not set');
  assert.equal(view.speakingComfort, 'Not set');
  assert.equal(view.diagnosticStatus, 'Not yet attempted');
});
