import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/speakingTaskValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateSpeakingTaskLibrary } = moduleContext.exports;

const context = {
  availableVocabularyIds: ['vocab-name'],
  availablePhraseIds: ['phrase-introduction'],
  availableGrammarIds: ['grammar-be-verb'],
  availableRubricIds: ['rubric-speaking-v1'],
  availableAudioAssetIds: ['audio-prompt-01'],
  availableCompetencyIds: ['speaking-production', 'interaction'],
};
const validTask = {
  id: 'task-self-introduction-01',
  task_type: 'guided_dialogue',
  cefr_level: 'A1',
  prompt_text: 'Tell the other speaker your name and where you are from.',
  prompt_audio_asset_id: 'audio-prompt-01',
  expected_response_guidance: 'A short self-introduction with a name and place.',
  accepted_response_patterns: ['My name is ...', 'I am ...'],
  target_vocabulary_ids: ['vocab-name'],
  target_phrase_ids: ['phrase-introduction'],
  target_grammar_ids: ['grammar-be-verb'],
  time_limit_seconds: 45,
  retry_policy: { max_attempts: 2, allow_retry: true },
  evaluation_rubric_id: 'rubric-speaking-v1',
  accessibility_fallback: 'Show the prompt as readable text and allow typed practice.',
  competency_ids: ['speaking-production', 'interaction'],
  review_status: 'draft',
};
function validate(tasks = [validTask], customContext = context) {
  return validateSpeakingTaskLibrary({ tasks, context: customContext });
}
function hasIssue(result, code) {
  return result.errors.some((item) => item.code === code);
}

test('accepts a structurally complete draft speaking task', () => {
  const result = validate();
  assert.equal(result.structurallyValid, true);
  assert.equal(result.taskCount, 1);
  assert.equal(result.errors.length, 0);
});

test('rejects unsupported task type, CEFR level and missing required text', () => {
  const result = validate([{
    ...validTask, task_type: 'fluency-score', cefr_level: 'C9', prompt_text: '',
  }]);
  assert.equal(hasIssue(result, 'INVALID_TASK_TYPE'), true);
  assert.equal(hasIssue(result, 'INVALID_CEFR_LEVEL'), true);
  assert.equal(hasIssue(result, 'PROMPT_TEXT_REQUIRED'), true);
});

test('rejects broken vocabulary, phrase, grammar, competency and rubric references', () => {
  const result = validate([{
    ...validTask, target_vocabulary_ids: ['missing-word'],
    target_phrase_ids: ['missing-phrase'], target_grammar_ids: ['missing-grammar'],
    competency_ids: ['unknown-competency'], evaluation_rubric_id: 'missing-rubric',
  }]);
  assert.equal(result.errors.filter((item) => item.code === 'MISSING_REFERENCE').length, 4);
  assert.equal(hasIssue(result, 'MISSING_EVALUATION_RUBRIC'), true);
});

test('validates optional audio/time-limit fields and required retry/accessibility metadata', () => {
  const task = { ...validTask };
  delete task.prompt_audio_asset_id;
  delete task.time_limit_seconds;
  const result = validate([task]);
  assert.equal(result.structurallyValid, true);
  const invalid = validate([{ ...task, retry_policy: {}, accessibility_fallback: '' }]);
  assert.equal(hasIssue(invalid, 'RETRY_POLICY_REQUIRED'), true);
  assert.equal(hasIssue(invalid, 'ACCESSIBILITY_FALLBACK_REQUIRED'), true);
  const badTimer = validate([{ ...task, time_limit_seconds: 0 }]);
  assert.equal(hasIssue(badTimer, 'INVALID_TIME_LIMIT'), true);
});

test('allows required but empty vocabulary, phrase and grammar target arrays for tasks that need none', () => {
  const task = { ...validTask, target_vocabulary_ids: [], target_phrase_ids: [], target_grammar_ids: [] };
  assert.equal(validate([task]).structurallyValid, true);
  const missing = { ...validTask };
  delete missing.target_grammar_ids;
  assert.equal(hasIssue(validate([missing]), 'EXPECTED_REFERENCE_ARRAY'), true);
});

test('rejects duplicate task IDs and duplicate target references', () => {
  const duplicate = {
    ...validTask, target_vocabulary_ids: ['vocab-name', 'vocab-name'],
  };
  const result = validate([validTask, duplicate]);
  assert.equal(hasIssue(result, 'DUPLICATE_TASK_ID'), true);
  assert.equal(hasIssue(result, 'DUPLICATE_REFERENCE'), true);
});

test('does not claim scoring, CEFR placement or release approval', () => {
  const result = validate();
  assert.equal(Object.hasOwn(result, 'score'), false);
  assert.equal(Object.hasOwn(result, 'placement'), false);
  assert.equal(Object.hasOwn(result, 'releaseApproved'), false);
});