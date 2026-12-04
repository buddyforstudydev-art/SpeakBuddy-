import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/phraseContentValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validatePhraseContentLibrary } = moduleContext.exports;

const context = {
  availableSourceIds: ['source-editorial-01'],
  availableDialogueIds: ['dialogue-intro-01'],
  availablePronunciationReferenceIds: ['pronunciation-thank-you'],
};
const validPhrase = {
  id: 'phrase-thank-you',
  text: 'Thank you for your help.',
  phrase_type: 'functional_expression',
  cefr_level: 'A1',
  meaning_en: 'A polite way to show gratitude.',
  meaning_hi: 'आभार व्यक्त करने का विनम्र तरीका।',
  register: 'polite, neutral',
  situation_tags: ['gratitude', 'everyday_conversation'],
  example_dialogue_ids: ['dialogue-intro-01'],
  accepted_variants: ['Thanks for your help.'],
  pronunciation_reference: 'pronunciation-thank-you',
  source_refs: ['source-editorial-01'],
  review_status: 'draft',
};
function validate(phrases = [validPhrase], customContext = context) {
  return validatePhraseContentLibrary({ phrases, context: customContext });
}
function issue(result, code) {
  return result.errors.some((item) => item.code === code);
}

test('accepts a structurally complete draft phrase record', () => {
  const result = validate();
  assert.equal(result.structurallyValid, true);
  assert.equal(result.phraseCount, 1);
  assert.equal(result.errors.length, 0);
});

test('requires text, meaning, Hindi help, register and situation context', () => {
  const result = validate([{
    ...validPhrase, text: '', meaning_en: '', meaning_hi: '', register: '', situation_tags: [],
  }]);
  assert.equal(issue(result, 'PHRASE_TEXT_REQUIRED'), true);
  assert.equal(issue(result, 'ENGLISH_MEANING_REQUIRED'), true);
  assert.equal(issue(result, 'HINDI_MEANING_REQUIRED'), true);
  assert.equal(issue(result, 'REGISTER_REQUIRED'), true);
  assert.equal(issue(result, 'ARRAY_MUST_NOT_BE_EMPTY'), true);
});

test('rejects invalid CEFR level and missing dialogue/source references', () => {
  const result = validate([{
    ...validPhrase, cefr_level: 'C9', example_dialogue_ids: ['missing-dialogue'],
    source_refs: ['missing-source'],
  }]);
  assert.equal(issue(result, 'INVALID_CEFR_LEVEL'), true);
  assert.equal(issue(result, 'MISSING_DIALOGUE_REFERENCE'), true);
  assert.equal(issue(result, 'MISSING_SOURCE_REFERENCE'), true);
});

test('validates optional pronunciation reference and accepted variants', () => {
  const phrase = { ...validPhrase };
  delete phrase.pronunciation_reference;
  delete phrase.accepted_variants;
  assert.equal(validate([phrase]).structurallyValid, true);
  const bad = validate([{ ...phrase, pronunciation_reference: 'missing-audio' }]);
  assert.equal(issue(bad, 'MISSING_PRONUNCIATION_REFERENCE'), true);
});

test('rejects duplicate phrase IDs and duplicate variant/situation values', () => {
  const result = validate([{
    ...validPhrase, situation_tags: ['everyday', 'everyday'],
    accepted_variants: ['Thanks.', 'Thanks.'],
  }, { ...validPhrase, text: 'Another phrase' }]);
  assert.equal(issue(result, 'DUPLICATE_PHRASE_ID'), true);
  assert.equal(issue(result, 'DUPLICATE_VALUE'), true);
});

test('does not imply linguistic review, licensing approval or production release', () => {
  const result = validate();
  assert.equal(Object.hasOwn(result, 'linguisticallyApproved'), false);
  assert.equal(Object.hasOwn(result, 'licenseCleared'), false);
  assert.equal(Object.hasOwn(result, 'releaseApproved'), false);
});