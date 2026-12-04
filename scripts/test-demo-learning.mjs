import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/demoLearningRepository.ts', import.meta.url), 'utf8');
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
  getDemoTodaySnapshot,
  getDemoLearningPath,
  getDemoPlanOverview,
  getDemoLesson,
  isDemoSentenceAnswerCorrect,
  normalizeDemoAnswer,
} = moduleContext.exports;

test('today preview uses a safe bounded daily goal and is labelled as demo content', () => {
  assert.equal(getDemoTodaySnapshot(15).dailyGoalMinutes, 15);
  assert.equal(getDemoTodaySnapshot(0).dailyGoalMinutes, 5);
  assert.equal(getDemoTodaySnapshot(90).dailyGoalMinutes, 30);
  assert.equal(getDemoTodaySnapshot(10).label, 'DEMO PREVIEW');
});

test('the path and plan outline are deterministic and contain four weeks', () => {
  const first = getDemoLearningPath();
  const second = getDemoPlanOverview();
  assert.equal(first.length, 4);
  assert.equal(second.durationWeeks, 4);
  assert.deepEqual(
    first.map((week) => week.title),
    second.weeks.map((week) => week.title),
  );
});

test('only the authored sample lesson is available in this content preview', () => {
  const lesson = getDemoLesson('intro-basics');
  assert.equal(lesson.demoOnly, true);
  assert.equal(getDemoLesson('greetings-and-names'), null);
  assert.equal(lesson.activities.length, 6);
});

test('the demo lesson includes each of the six required activity patterns', () => {
  const lesson = getDemoLesson('intro-basics');
  const kinds = new Set(lesson.activities.map((activity) => activity.type));
  assert.deepEqual(
    [...kinds].sort(),
    [
      'guided-dialogue',
      'listen-and-pick',
      'quick-fire-qa',
      'read-aloud',
      'repeat',
      'sentence-completion',
    ],
  );
});

test('sentence completion uses normalized exact sample answers, not speech or CEFR scoring', () => {
  assert.equal(normalizeDemoAnswer(' IS! '), 'is');
  assert.equal(isDemoSentenceAnswerCorrect(' is. ', ['is']), true);
  assert.equal(isDemoSentenceAnswerCorrect('are', ['is']), false);
  assert.equal(isDemoSentenceAnswerCorrect('   ', ['is']), false);
});


test('repository reads return defensive copies of path, plan and nested lesson data', () => {
  const path = getDemoLearningPath();
  path[0].title = 'Mutated week';
  path[0].lessons[0].title = 'Mutated path lesson';

  const nextPath = getDemoLearningPath();
  assert.notEqual(nextPath[0].title, 'Mutated week');
  assert.notEqual(nextPath[0].lessons[0].title, 'Mutated path lesson');

  const lesson = getDemoLesson('intro-basics');
  lesson.activities[0].title = 'Mutated activity';
  lesson.activities[2].acceptedAnswers.push('wrong-answer');
  lesson.activities[4].choices[0].label = 'Mutated choice';

  const nextLesson = getDemoLesson('intro-basics');
  assert.notEqual(nextLesson.activities[0].title, 'Mutated activity');
  assert.equal(nextLesson.activities[2].acceptedAnswers.length, 1);
  assert.equal(nextLesson.activities[2].acceptedAnswers[0], 'is');
  assert.notEqual(nextLesson.activities[4].choices[0].label, 'Mutated choice');

  const plan = getDemoPlanOverview();
  plan.weeks[0].lessons.pop();
  assert.equal(getDemoPlanOverview().weeks[0].lessons.length, nextPath[0].lessons.length);
});
