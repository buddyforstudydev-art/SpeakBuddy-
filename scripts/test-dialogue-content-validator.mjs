import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/dialogueContentValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateDialogueContentLibrary } = moduleContext.exports;
const context = {
  availableScenarioIds: ['scenario-intro'], availableVocabularyIds: ['vocab-name'],
  availablePhraseIds: ['phrase-intro'], availableGrammarIds: ['grammar-be'],
  availableAudioAssetIds: ['audio-hello'], availableSourceIds: ['source-original-dialogue'],
};
const validDialogue = {
  id: 'dialogue-introductions-01', title: 'Meeting a classmate', cefr_level: 'A1',
  scenario_id: 'scenario-intro', learning_objectives: ['Exchange names and greetings.'],
  turns: [
    { speaker_id: 'speaker-a', text: 'Hello. My name is Asha.', audio_asset_id: 'audio-hello' },
    { speaker_id: 'speaker-b', text: 'Hi, Asha. I am Rohan.' },
  ],
  target_vocabulary_ids: ['vocab-name'], target_phrase_ids: ['phrase-intro'],
  target_grammar_ids: ['grammar-be'], audio_asset_ids: ['audio-hello'],
  comprehension_questions: [{ id: 'question-name', prompt_text: 'What is the first speaker called?', answer_key_required: true, answer_key: 'Asha' }],
  practice_variants: ['Replace the names.', { id: 'variant-location', description: 'Add where each speaker is from.' }],
  source_refs: ['source-original-dialogue'], review_status: 'draft',
};
function validate(dialogues = [validDialogue], customContext = context) { return validateDialogueContentLibrary({ dialogues, context: customContext }); }
function hasIssue(result, code) { return result.errors.some((item) => item.code === code); }

test('accepts a structurally complete draft dialogue', () => {
  const result = validate(); assert.equal(result.structurallyValid, true); assert.equal(result.dialogueCount, 1); assert.equal(result.errors.length, 0);
});
test('requires a valid scenario, CEFR level and at least two dialogue turns', () => {
  const result = validate([{ ...validDialogue, scenario_id: 'missing-scenario', cefr_level: 'C9', turns: [validDialogue.turns[0]] }]);
  assert.equal(hasIssue(result, 'MISSING_SCENARIO_REFERENCE'), true);
  assert.equal(hasIssue(result, 'INVALID_CEFR_LEVEL'), true);
  assert.equal(hasIssue(result, 'DIALOGUE_TURNS_REQUIRED'), true);
});
test('requires every turn to have a valid speaker and text and checks optional audio refs', () => {
  const result = validate([{
    ...validDialogue,
    turns: [{ speaker_id: '', text: '' }, { speaker_id: 'speaker-b', text: 'Hello.', audio_asset_id: 'missing-audio' }],
  }]);
  assert.equal(hasIssue(result, 'INVALID_SPEAKER_ID'), true);
  assert.equal(hasIssue(result, 'TURN_TEXT_REQUIRED'), true);
  assert.equal(hasIssue(result, 'MISSING_TURN_AUDIO_ASSET'), true);
});
test('requires answer keys only when explicitly required by a question record', () => {
  const validOpen = validate([{
    ...validDialogue, comprehension_questions: [{ id: 'open-q', prompt_text: 'What would you say next?' }],
  }]);
  assert.equal(validOpen.structurallyValid, true);
  const missingKey = validate([{
    ...validDialogue, comprehension_questions: [{ id: 'auto-q', prompt_text: 'Choose the greeting.', answer_key_required: true }],
  }]);
  assert.equal(hasIssue(missingKey, 'ANSWER_KEY_REQUIRED'), true);
});
test('rejects broken target/source/audio references and malformed variants', () => {
  const result = validate([{
    ...validDialogue, target_vocabulary_ids: ['missing-word'],
    source_refs: ['missing-source'], audio_asset_ids: ['missing-audio'], practice_variants: [''],
  }]);
  assert.equal(hasIssue(result, 'MISSING_REFERENCE'), true);
  assert.equal(hasIssue(result, 'INVALID_PRACTICE_VARIANT'), true);
});
test('rejects duplicate dialogue IDs and question IDs', () => {
  const duplicateQuestion = {
    ...validDialogue,
    comprehension_questions: [
      { id: 'same-question', prompt_text: 'Q1' },
      { id: 'same-question', prompt_text: 'Q2' },
    ],
  };
  const result = validate([validDialogue, duplicateQuestion]);
  assert.equal(hasIssue(result, 'DUPLICATE_DIALOGUE_ID'), true);
  assert.equal(hasIssue(result, 'DUPLICATE_QUESTION_ID'), true);
});
test('does not claim dialogue naturalness, licensing or release approval', () => {
  const result = validate(); assert.equal(Object.hasOwn(result, 'linguisticallyApproved'), false);
  assert.equal(Object.hasOwn(result, 'licenseCleared'), false);
});