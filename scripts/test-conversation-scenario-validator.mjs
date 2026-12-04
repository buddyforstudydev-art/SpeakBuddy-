import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/conversationScenarioValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateConversationScenarioLibrary } = moduleContext.exports;
const context = {
  availableVocabularyIds: ['vocab-help'], availablePhraseIds: ['phrase-clarify'],
  availableGrammarIds: ['grammar-questions'], availableDialogueIds: ['dialogue-help'],
};
const validScenario = {
  id: 'scenario-ask-for-help', title: 'Asking for help', cefr_level_range: 'A1-A2',
  learning_objectives: ['Ask for help politely.'], setting: 'Classroom',
  learner_role: 'Student who needs help.', tutor_role: 'Classmate offering guidance.',
  task_goal: 'Ask a clear question and respond to the answer.',
  required_communicative_moves: ['Get attention', 'Ask politely', 'Say thank you'],
  target_vocabulary_ids: ['vocab-help'], target_phrase_ids: ['phrase-clarify'],
  grammar_focus_ids: ['grammar-questions'], opening_prompt: 'You need help with an assignment.',
  branch_rules: [{ condition: 'Learner asks clearly', response: 'Offer a helpful answer.' }],
  fallback_dialogue_id: 'dialogue-help',
  success_criteria: ['Learner asks for clarification.'], safety_notes: ['Do not request private student information.'],
  review_status: 'draft',
};
function validate(scenarios = [validScenario], customContext = context) { return validateConversationScenarioLibrary({ scenarios, context: customContext }); }
function hasIssue(result, code) { return result.errors.some((item) => item.code === code); }

test('accepts a structurally complete draft conversation scenario', () => {
  const result = validate(); assert.equal(result.structurallyValid, true); assert.equal(result.scenarioCount, 1); assert.equal(result.errors.length, 0);
});
test('validates level range and required learner/tutor roles and goals', () => {
  const result = validate([{ ...validScenario, cefr_level_range: 'A1-C9', tutor_role: '', task_goal: '' }]);
  assert.equal(hasIssue(result, 'INVALID_CEFR_LEVEL_RANGE'), true); assert.equal(hasIssue(result, 'REQUIRED_TEXT'), true);
});
test('rejects broken fallback dialogue and learning references', () => {
  const result = validate([{ ...validScenario, fallback_dialogue_id: 'missing-dialogue', target_phrase_ids: ['missing-phrase'] }]);
  assert.equal(hasIssue(result, 'MISSING_FALLBACK_DIALOGUE'), true); assert.equal(hasIssue(result, 'MISSING_REFERENCE'), true);
});
test('requires branch rules, success criteria and learner safety notes', () => {
  const result = validate([{ ...validScenario, branch_rules: [], success_criteria: [], safety_notes: [] }]);
  assert.equal(hasIssue(result, 'BRANCH_RULES_REQUIRED'), true);
  assert.equal(hasIssue(result, 'ARRAY_MUST_NOT_BE_EMPTY'), true);
});
test('allows empty but present target reference arrays', () => {
  const scenario = { ...validScenario, target_vocabulary_ids: [], target_phrase_ids: [], grammar_focus_ids: [] };
  assert.equal(validate([scenario]).structurallyValid, true);
});
test('rejects duplicate scenario IDs and invalid review states', () => {
  const result = validate([validScenario, { ...validScenario, review_status: 'unreviewed' }]);
  assert.equal(hasIssue(result, 'DUPLICATE_SCENARIO_ID'), true); assert.equal(hasIssue(result, 'INVALID_REVIEW_STATUS'), true);
});
test('does not infer safety approval, CEFR placement or release approval', () => {
  const result = validate(); assert.equal(Object.hasOwn(result, 'safetyApproved'), false); assert.equal(Object.hasOwn(result, 'cefrPlacement'), false);
});