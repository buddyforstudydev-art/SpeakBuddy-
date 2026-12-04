import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/exerciseContentValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateExerciseContentLibrary } = moduleContext.exports;
const context = {
  availableVocabularyIds: ['word-help'], availablePhraseIds: ['phrase-help'],
  availableGrammarIds: ['grammar-questions'], availableCompetencyIds: ['listening-comprehension'],
  availableAudioAssetIds: ['audio-question'], availableSourceIds: ['source-editorial-01'],
};
const validExercise = {
  id: 'exercise-listen-select-01', exercise_type: 'listen_and_select', cefr_level: 'A1',
  prompt_text: 'Listen and choose the correct response.',
  learning_purpose: 'Recognize a common request in spoken English.',
  evaluation_definition: { response_mode: 'single_choice', answer_key_ref: 'answer-listen-01' },
  difficulty: { lexical_difficulty: 'high-frequency', grammatical_complexity: 'simple-present', support_level: 'model' },
  target_vocabulary_ids: ['word-help'], target_phrase_ids: ['phrase-help'],
  target_grammar_ids: ['grammar-questions'], competency_ids: ['listening-comprehension'],
  audio_asset_ids: ['audio-question'], source_refs: ['source-editorial-01'],
  accessibility_fallback: 'Show a text transcript for the learner.', review_status: 'draft',
};
function validate(exercises = [validExercise], customContext = context) { return validateExerciseContentLibrary({ exercises, context: customContext }); }
function hasIssue(result, code) { return result.errors.some((item) => item.code === code); }

test('accepts a structurally complete draft exercise with explicit difficulty dimensions', () => {
  const result = validate(); assert.equal(result.structurallyValid, true); assert.equal(result.exerciseCount, 1); assert.equal(result.errors.length, 0);
});
test('allows empty but present optional target reference arrays', () => {
  const result = validate([{ ...validExercise, target_vocabulary_ids: [], target_phrase_ids: [], target_grammar_ids: [] }]);
  assert.equal(result.structurallyValid, true);
});
test('rejects unsupported exercise types, CEFR values and missing purpose/evaluation', () => {
  const result = validate([{ ...validExercise, exercise_type: 'essay', cefr_level: 'C9', learning_purpose: '', evaluation_definition: null }]);
  assert.equal(hasIssue(result, 'INVALID_EXERCISE_TYPE'), true); assert.equal(hasIssue(result, 'INVALID_CEFR_LEVEL'), true);
  assert.equal(hasIssue(result, 'LEARNING_PURPOSE_REQUIRED'), true); assert.equal(hasIssue(result, 'EVALUATION_DEFINITION_REQUIRED'), true);
});
test('does not accept a vague easy/medium/hard field as the only difficulty model', () => {
  const result = validate([{ ...validExercise, difficulty: { level: 'easy' } }]);
  assert.equal(hasIssue(result, 'DIFFICULTY_DIMENSIONS_REQUIRED'), true);
});
test('requires audio for listening and repeat-after-listening exercises', () => {
  const result = validate([{ ...validExercise, audio_asset_ids: [] }]);
  assert.equal(hasIssue(result, 'AUDIO_REQUIRED_FOR_EXERCISE_TYPE'), true);
});
test('validates explicit support level and numeric difficulty counts', () => {
  const result = validate([{ ...validExercise, exercise_type: 'word_to_meaning_matching', audio_asset_ids: [],
    difficulty: { number_of_steps: 0, support_level: 'expert' } }]);
  assert.equal(hasIssue(result, 'INVALID_DIFFICULTY_COUNT'), true); assert.equal(hasIssue(result, 'INVALID_SUPPORT_LEVEL'), true);
});
test('rejects missing catalogue references and duplicate exercise IDs', () => {
  const result = validate([
    { ...validExercise, source_refs: ['missing-source'] },
    { ...validExercise, prompt_text: 'duplicate id' },
  ]);
  assert.equal(hasIssue(result, 'MISSING_REFERENCE'), true); assert.equal(hasIssue(result, 'DUPLICATE_EXERCISE_ID'), true);
});