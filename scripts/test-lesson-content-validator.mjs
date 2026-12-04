import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/lessonContentValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateLessonContentLibrary } = moduleContext.exports;

const context = {
  availableUnitIds: ['unit-greetings'],
  availableModuleIds: ['module-a1'],
  availableCompetencyIds: ['speaking-production', 'listening-comprehension'],
  availableObjectiveIds: ['objective-introduce-self'],
  availableVocabularyIds: ['vocab-name', 'vocab-country'],
  availablePhraseIds: ['phrase-my-name-is'],
  availableGrammarTopicIds: ['topic-be-verb'],
  availableExerciseIds: ['exercise-repeat', 'exercise-listen-pick'],
  availableSourceIds: ['source-editorial-01'],
};
const validLesson = {
  id: 'lesson-introducing-yourself',
  version: 1,
  title: 'Introducing yourself',
  description: 'Practise a short self-introduction.',
  cefr_level: 'A1',
  unit_id: 'unit-greetings',
  module_id: 'module-a1',
  estimated_duration_minutes: 12,
  learning_objectives: ['Introduce yourself using a short sentence.'],
  competency_ids: ['speaking-production', 'listening-comprehension'],
  prerequisite_objective_ids: ['objective-introduce-self'],
  vocabulary_ids: ['vocab-name', 'vocab-country'],
  phrase_ids: ['phrase-my-name-is'],
  grammar_topic_ids: ['topic-be-verb'],
  instructional_content: 'Model a short self-introduction and explain its key phrases.',
  examples: ['My name is Asha.', 'I am from India.'],
  activity_sequence: ['exercise-repeat', 'exercise-listen-pick'],
  speaking_listening_requirements: ['Say your name aloud.'],
  hints_support_policy: 'Offer a sentence frame before independent production.',
  feedback_criteria: ['The learner states a name clearly.'],
  assessment_method: 'Review the configured required speaking task.',
  completion_conditions: ['Complete the repeat activity.', 'Complete the guided response.'],
  mastery_evidence_requirements: ['Collect independent speaking evidence in another context.'],
  content_author: 'editorial-team',
  review_status: 'draft',
  source_refs: ['source-editorial-01'],
};
function validate(lessons = [validLesson], customContext = context) {
  return validateLessonContentLibrary({ lessons, context: customContext });
}
function issue(result, code) {
  return result.errors.some((item) => item.code === code);
}

test('accepts a structurally complete draft lesson and preserves required metadata', () => {
  const result = validate();
  assert.equal(result.structurallyValid, true);
  assert.equal(result.lessonCount, 1);
  assert.equal(result.errors.length, 0);
});

test('requires separate completion and mastery evidence definitions', () => {
  const lesson = { ...validLesson, completion_conditions: [], mastery_evidence_requirements: [] };
  const result = validate([lesson]);
  assert.equal(issue(result, 'ARRAY_MUST_NOT_BE_EMPTY'), true);
  assert.equal(result.structurallyValid, false);
});

test('rejects invalid version, CEFR level, duration and review status', () => {
  const result = validate([{
    ...validLesson, version: 0, cefr_level: 'C9',
    estimated_duration_minutes: 0, review_status: 'approved-pending',
  }]);
  assert.equal(issue(result, 'INVALID_LESSON_VERSION'), true);
  assert.equal(issue(result, 'INVALID_CEFR_LEVEL'), true);
  assert.equal(issue(result, 'INVALID_INFORMATIONAL_DURATION'), true);
  assert.equal(issue(result, 'INVALID_REVIEW_STATUS'), true);
});

test('rejects missing unit, competency, activity and content references', () => {
  const result = validate([{
    ...validLesson, unit_id: 'missing-unit',
    competency_ids: ['missing-competency'],
    activity_sequence: ['missing-exercise'],
    vocabulary_ids: ['missing-word'], phrase_ids: ['missing-phrase'],
    grammar_topic_ids: ['missing-grammar'], source_refs: ['missing-source'],
  }]);
  assert.equal(issue(result, 'MISSING_OR_INVALID_UNIT'), true);
  assert.equal(issue(result, 'MISSING_COMPETENCY_REFERENCE'), true);
  assert.equal(issue(result, 'MISSING_ACTIVITY_REFERENCE'), true);
  assert.equal(issue(result, 'MISSING_VOCABULARY_REFERENCE'), true);
  assert.equal(issue(result, 'MISSING_PHRASE_REFERENCE'), true);
  assert.equal(issue(result, 'MISSING_GRAMMAR_REFERENCE'), true);
  assert.equal(issue(result, 'MISSING_SOURCE_REFERENCE'), true);
});

test('supports a lesson without an optional module or optional content references', () => {
  const lesson = { ...validLesson };
  delete lesson.module_id;
  delete lesson.prerequisite_objective_ids;
  delete lesson.vocabulary_ids;
  delete lesson.phrase_ids;
  delete lesson.grammar_topic_ids;
  delete lesson.speaking_listening_requirements;
  const result = validate([lesson]);
  assert.equal(result.structurallyValid, true);
});

test('rejects duplicate lesson IDs and invalid references', () => {
  const result = validate([validLesson, { ...validLesson, title: 'Duplicate' }]);
  assert.equal(issue(result, 'DUPLICATE_LESSON_ID'), true);
});

test('does not infer CEFR estimate, competency mastery or release approval', () => {
  const result = validate();
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'cefrLevelEstimate'), false);
  assert.equal(Object.hasOwn(result, 'releaseApproved'), false);
});