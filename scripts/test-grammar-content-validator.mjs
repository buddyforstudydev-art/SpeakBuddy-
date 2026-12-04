import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/grammarContentValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateGrammarContentLibrary } = moduleContext.exports;

const context = {
  availableSourceIds: ['source-editorial-01'],
  availableExerciseIds: ['exercise-past-positive', 'exercise-past-question'],
  availableGrammarTopicIds: ['topic-present-simple'],
};
const validTopic = {
  id: 'topic-past-simple-positive',
  title: 'Past simple: affirmative statements',
  cefr_level: 'A1',
  learning_outcomes: ['Describe a completed past event.'],
  form_pattern: 'Subject + past-tense verb + object.',
  meaning_and_use: 'Use this form for completed events in the past.',
  simple_explanation_en: 'Use the past form of the verb for a finished event.',
  explanation_hi: 'बीते हुए और पूरे हो चुके काम के लिए verb का past form इस्तेमाल करें।',
  positive_examples: ['I visited my friend yesterday.'],
  negative_examples: ['I did not visit my friend yesterday.'],
  question_examples: ['Did you visit your friend yesterday?'],
  common_learner_errors: ['I did visited my friend.'],
  correction_guidance: 'After did, use the base form of the verb.',
  practice_exercise_ids: ['exercise-past-positive'],
  prerequisite_topic_ids: ['topic-present-simple'],
  source_refs: ['source-editorial-01'],
  review_status: 'draft',
};
function validate(topics = [validTopic], customContext = context) {
  return validateGrammarContentLibrary({ topics, context: customContext });
}
function issue(result, code) {
  return result.errors.some((item) => item.code === code);
}

test('accepts a structurally complete draft grammar topic', () => {
  const result = validate();
  assert.equal(result.structurallyValid, true);
  assert.equal(result.topicCount, 1);
  assert.equal(result.errors.length, 0);
});

test('requires all instructional content fields and examples', () => {
  const result = validate([{
    ...validTopic, title: '', explanation_hi: '', positive_examples: [],
  }]);
  assert.equal(issue(result, 'REQUIRED_TEXT'), true);
  assert.equal(issue(result, 'ARRAY_MUST_NOT_BE_EMPTY'), true);
});

test('rejects invalid CEFR level and review status', () => {
  const result = validate([{ ...validTopic, cefr_level: 'C2', review_status: 'pending' }]);
  assert.equal(issue(result, 'INVALID_CEFR_LEVEL'), true);
  assert.equal(issue(result, 'INVALID_REVIEW_STATUS'), true);
});

test('validates source, exercise and prerequisite references', () => {
  const result = validate([{
    ...validTopic,
    practice_exercise_ids: ['missing-exercise'],
    prerequisite_topic_ids: ['missing-topic'],
    source_refs: ['missing-source'],
  }]);
  assert.equal(issue(result, 'MISSING_PRACTICE_EXERCISE'), true);
  assert.equal(issue(result, 'MISSING_PREREQUISITE_TOPIC'), true);
  assert.equal(issue(result, 'MISSING_SOURCE_REFERENCE'), true);
});

test('rejects duplicate topic IDs, duplicate list entries and self prerequisites', () => {
  const duplicate = {
    ...validTopic,
    prerequisite_topic_ids: ['topic-past-simple-positive'],
    source_refs: ['source-editorial-01', 'source-editorial-01'],
  };
  const result = validate([validTopic, duplicate]);
  assert.equal(issue(result, 'DUPLICATE_TOPIC_ID'), true);
  assert.equal(issue(result, 'SELF_PREREQUISITE'), true);
  assert.equal(issue(result, 'DUPLICATE_VALUE'), true);
});

test('accepts omitted optional negative and question examples', () => {
  const topic = { ...validTopic };
  delete topic.negative_examples;
  delete topic.question_examples;
  const result = validate([topic]);
  assert.equal(result.structurallyValid, true);
});

test('does not claim pedagogical approval or CEFR mastery', () => {
  const result = validate();
  assert.equal(Object.hasOwn(result, 'approved'), false);
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'cefrLevelEstimate'), false);
});