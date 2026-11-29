import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/onboarding.ts', import.meta.url), 'utf8');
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

const {
  emptyOnboardingDraft,
  firstIncompleteStep,
  isOnboardingDraftComplete,
} = moduleContext.exports;

function completedDraft(overrides = {}) {
  return {
    ...emptyOnboardingDraft,
    goal: 'everyday',
    deadline: 'one_month',
    dailyMinutes: 10,
    nativeLanguage: { code: 'hi', name: 'Hindi · हिन्दी' },
    speakingComfort: 'words_only',
    ...overrides,
  };
}

test('a fresh learner starts at the goal question', () => {
  assert.equal(firstIncompleteStep(emptyOnboardingDraft), 0);
});

test('resume chooses the first unanswered required question', () => {
  assert.equal(firstIncompleteStep(completedDraft({ deadline: null })), 1);
  assert.equal(firstIncompleteStep(completedDraft({ dailyMinutes: null })), 2);
  assert.equal(firstIncompleteStep(completedDraft({ nativeLanguage: null })), 3);
  assert.equal(firstIncompleteStep(completedDraft({ speakingComfort: null })), 4);
});

test('optional goal clarification does not block completion', () => {
  const draft = completedDraft({ goalDetail: '' });
  assert.equal(isOnboardingDraftComplete(draft), true);
});

test('the learner must enter a name for an unlisted native language', () => {
  assert.equal(
    isOnboardingDraftComplete(completedDraft({ nativeLanguage: { code: 'other', name: '  ' } })),
    false,
  );
  assert.equal(
    isOnboardingDraftComplete(completedDraft({ nativeLanguage: { code: 'other', name: 'Konkani' } })),
    true,
  );
});

test('self-reported comfort is required context but never changes the placement result', () => {
  const confident = completedDraft({ speakingComfort: 'comfortable' });
  const beginner = completedDraft({ speakingComfort: 'not_speaking' });
  assert.equal(isOnboardingDraftComplete(confident), true);
  assert.equal(isOnboardingDraftComplete(beginner), true);
});
