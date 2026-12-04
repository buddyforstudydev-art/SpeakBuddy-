import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/vocabularyContentValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateVocabularyContentPack } = moduleContext.exports;

const validEntry = {
  schema_version: '1.0',
  id: 'vocab_example_0001',
  lemma: 'example',
  part_of_speech: 'noun',
  cefr_level: 'A1',
  topic_tags: ['learning', 'communication'],
  senses: [{
    sense_id: 'vocab_example_0001_s1',
    definition_en: 'Something that helps explain an idea.',
    definition_hi: 'किसी विचार को समझाने में मदद करने वाली चीज़।',
    usage_note: 'Often used with give, show or provide.',
    example_sentence_ids: ['sent_example_0001', 'sent_example_0002'],
  }],
  forms: [],
  pronunciation: { ipa: '/ɪɡˈzɑːmpəl/', locale: 'en', primary_stress_syllable: 2 },
  source_refs: ['source_internal_editorial_001'],
  review: {
    status: 'draft',
    linguistic: 'pending',
    level_fit: 'pending',
    hindi: 'pending',
    licensing: 'not_applicable_original',
    approved_by: [],
  },
  content_version: 1,
};
const context = {
  availableSourceIds: ['source_internal_editorial_001'],
  availableExampleSentenceIds: ['sent_example_0001', 'sent_example_0002'],
  supportedPronunciationLocales: ['en'],
};
function validate(entries = [validEntry], customContext = context) {
  return validateVocabularyContentPack({ entries, context: customContext });
}
function hasIssue(result, code) {
  return result.errors.some((issue) => issue.code === code);
}

test('accepts a structurally valid draft vocabulary record', () => {
  const result = validate();
  assert.equal(result.structurallyValid, true);
  assert.equal(result.entryCount, 1);
  assert.equal(result.errors.length, 0);
  assert.equal(Object.hasOwn(result, 'releaseEligible'), false);
});

test('rejects missing required fields and unsupported CEFR values', () => {
  const missing = { ...validEntry, lemma: '  ', cefr_level: 'C1' };
  const result = validate([missing]);
  assert.equal(result.structurallyValid, false);
  assert.equal(hasIssue(result, 'REQUIRED_TEXT'), true);
  assert.equal(hasIssue(result, 'INVALID_CEFR_LEVEL'), true);
});

test('rejects duplicate entry and sense identifiers across one pack', () => {
  const second = { ...validEntry, lemma: 'another', senses: [{ ...validEntry.senses[0], sense_id: 'vocab_example_0001_s1' }] };
  const result = validate([validEntry, second]);
  assert.equal(hasIssue(result, 'DUPLICATE_ENTRY_ID'), true);
  assert.equal(hasIssue(result, 'DUPLICATE_SENSE_ID'), true);
});

test('rejects missing source and example references', () => {
  const result = validate([validEntry], {
    availableSourceIds: [],
    availableExampleSentenceIds: ['sent_example_0001'],
    supportedPronunciationLocales: ['en'],
  });
  assert.equal(hasIssue(result, 'MISSING_SOURCE_REFERENCE'), true);
  assert.equal(hasIssue(result, 'MISSING_EXAMPLE_SENTENCE_REFERENCE'), true);
});

test('rejects unsupported pronunciation locales and malformed IPA wrappers', () => {
  const result = validate([{
    ...validEntry,
    pronunciation: { ipa: 'not an IPA field', locale: 'en-GB' },
  }]);
  assert.equal(hasIssue(result, 'INVALID_IPA_WRAPPER'), true);
  assert.equal(hasIssue(result, 'UNSUPPORTED_PRONUNCIATION_LOCALE'), true);
});

test('requires all declared review decisions before status can be approved', () => {
  const approvedButIncomplete = {
    ...validEntry,
    review: { ...validEntry.review, status: 'approved', approved_by: ['reviewer-01'] },
  };
  const result = validate([approvedButIncomplete]);
  assert.equal(hasIssue(result, 'APPROVAL_REVIEW_INCOMPLETE'), true);
  const approved = {
    ...validEntry,
    review: {
      ...validEntry.review, status: 'approved', linguistic: 'approved',
      level_fit: 'approved', hindi: 'approved', approved_by: ['reviewer-01'],
    },
  };
  assert.equal(validate([approved]).structurallyValid, true);
});

test('rejects empty packs, invalid content versions and invalid review metadata', () => {
  assert.equal(hasIssue(validate([]), 'EMPTY_CONTENT_PACK'), true);
  const invalid = {
    ...validEntry, content_version: 0,
    review: { ...validEntry.review, status: 'pending', licensing: 'unknown' },
  };
  const result = validate([invalid]);
  assert.equal(hasIssue(result, 'INVALID_CONTENT_VERSION'), true);
  assert.equal(hasIssue(result, 'INVALID_REVIEW_STATUS'), true);
  assert.equal(hasIssue(result, 'INVALID_LICENSING_DECISION'), true);
});

test('requires Hindi definition and unique non-empty topic tags', () => {
  const invalid = {
    ...validEntry, topic_tags: ['learning', 'learning'],
    senses: [{ ...validEntry.senses[0], definition_hi: '' }],
  };
  const result = validate([invalid]);
  assert.equal(hasIssue(result, 'DUPLICATE_VALUE'), true);
  assert.equal(hasIssue(result, 'HINDI_DEFINITION_REQUIRED'), true);
});