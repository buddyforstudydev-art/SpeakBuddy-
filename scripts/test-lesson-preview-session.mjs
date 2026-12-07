import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/application/lessonPreviewSession.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const {
  createLessonPreviewSession,
  updateLessonPreviewResponse,
  selectLessonPreviewChoice,
  canSubmitLessonPreviewActivity,
  shouldAdvanceLessonPreviewActivity,
  submitLessonPreviewActivity,
  advanceLessonPreviewActivity,
  getLessonPreviewActionLabel,
} = moduleContext.exports;

const activities = [
  { id: 'repeat', type: 'repeat', title: 'Repeat', instruction: 'Read it', prompt: 'Hello.' },
  { id: 'read', type: 'read-aloud', title: 'Read', instruction: 'Read it', prompt: 'I live in India.' },
  { id: 'complete', type: 'sentence-completion', title: 'Complete', instruction: 'Fill it', prompt: 'My name ___ Asha.', acceptedAnswers: ['is'] },
  {
    id: 'listen', type: 'listen-and-pick', title: 'Choose', instruction: 'Read transcript',
    prompt: 'I am from Jaipur.',
    choices: [{ id: 'a', label: 'Lives in Jaipur now.' }, { id: 'b', label: 'Comes from Jaipur.' }],
    correctChoiceId: 'b',
  },
  { id: 'quick', type: 'quick-fire-qa', title: 'Answer', instruction: 'Write', prompt: 'Where do you live?' },
  { id: 'dialogue', type: 'guided-dialogue', title: 'Reply', instruction: 'Write', prompt: 'What is your name?' },
];
const acceptSentence = (answer, accepted) => accepted.includes(answer.trim().toLowerCase());

function activeState(index = 0) {
  const state = createLessonPreviewSession('intro-basics', activities.length);
  return index === 0 ? state : { ...state, activityIndex: index };
}

test('session starts at the first activity with no response or feedback', () => {
  const state = createLessonPreviewSession('intro-basics', activities.length);
  assert.equal(state.status, 'active');
  assert.equal(state.activityIndex, 0);
  assert.equal(state.response, '');
  assert.equal(state.selectedChoiceId, null);
  assert.equal(state.feedback, null);
  assert.equal(state.readyForNext, false);
});

test('session rejects an empty lesson ID or an invalid activity count', () => {
  assert.throws(() => createLessonPreviewSession('', 1), /needs an ID/);
  assert.throws(() => createLessonPreviewSession('empty', 0), /at least one activity/);
});

test('repeat and read-aloud can advance as text-only previews', () => {
  for (const index of [0, 1]) {
    const state = activeState(index);
    const activity = activities[index];
    assert.equal(shouldAdvanceLessonPreviewActivity(state, activity), true);
    assert.equal(getLessonPreviewActionLabel(state, activity, activities.length), 'Continue text preview');
    const next = advanceLessonPreviewActivity(state, activity, activities.length);
    if (index === activities.length - 1) assert.equal(next.status, 'completed');
    else assert.equal(next.activityIndex, index + 1);
  }
});

test('sentence completion offers retry feedback and only advances on an accepted answer', () => {
  const activity = activities[2];
  let state = updateLessonPreviewResponse(activeState(2), 'are');
  assert.equal(canSubmitLessonPreviewActivity(state, activity), true);
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  assert.equal(state.readyForNext, false);
  assert.equal(state.feedback.kind, 'retry');
  assert.equal(advanceLessonPreviewActivity(state, activity, activities.length), state);

  state = updateLessonPreviewResponse(state, 'is');
  assert.equal(state.feedback, null);
  assert.equal(state.readyForNext, false);
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  assert.equal(state.readyForNext, true);
  assert.equal(state.feedback.kind, 'example');
  assert.equal(advanceLessonPreviewActivity(state, activity, activities.length).activityIndex, 3);
});

test('listen-and-pick validates the selected choice and explains either outcome', () => {
  const activity = activities[3];
  const initial = activeState(3);
  assert.equal(canSubmitLessonPreviewActivity(initial, activity), false);
  assert.equal(selectLessonPreviewChoice(initial, activity, 'missing'), initial);

  let state = selectLessonPreviewChoice(initial, activity, 'a');
  assert.equal(canSubmitLessonPreviewActivity(state, activity), true);
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  assert.equal(state.readyForNext, false);
  assert.equal(state.feedback.kind, 'retry');
  assert.match(state.feedback.message, /try another option/i);
  assert.doesNotMatch(state.feedback.message, /Comes from Jaipur/i);
  assert.equal(advanceLessonPreviewActivity(state, activity, activities.length), state);

  state = selectLessonPreviewChoice(state, activity, 'b');
  assert.equal(state.feedback, null);
  assert.equal(state.readyForNext, false);
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  assert.equal(state.feedback.kind, 'example');
  assert.match(state.feedback.message, /not a listening assessment/i);
});

test('quick-fire and guided dialogue require text and remain temporary', () => {
  for (const index of [4, 5]) {
    const activity = activities[index];
    let state = activeState(index);
    assert.equal(canSubmitLessonPreviewActivity(state, activity), false);
    state = updateLessonPreviewResponse(state, 'A short sample response.');
    assert.equal(canSubmitLessonPreviewActivity(state, activity), true);
    assert.equal(getLessonPreviewActionLabel(state, activity, activities.length), index === 4 ? 'Submit sample response' : 'Preview my reply');
    state = submitLessonPreviewActivity(state, activity, acceptSentence);
    assert.equal(state.readyForNext, true);
    assert.equal(state.feedback.kind, 'info');
    assert.match(state.feedback.message, /not saved|No AI model/i);
    const next = advanceLessonPreviewActivity(state, activity, activities.length);
    if (index === activities.length - 1) assert.equal(next.status, 'completed');
    else assert.equal(next.activityIndex, index + 1);
  }
});

test('advancing resets response, selection, feedback and readiness', () => {
  const activity = activities[4];
  let state = updateLessonPreviewResponse(activeState(4), 'Temporary response');
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  const next = advanceLessonPreviewActivity(state, activity, activities.length);
  assert.equal(next.activityIndex, 5);
  assert.equal(next.response, '');
  assert.equal(next.selectedChoiceId, null);
  assert.equal(next.feedback, null);
  assert.equal(next.readyForNext, false);
});

test('final activity completes exactly once and cannot advance again', () => {
  const activity = activities[5];
  let state = updateLessonPreviewResponse(activeState(5), 'Hello Buddy.');
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  const completed = advanceLessonPreviewActivity(state, activity, activities.length);
  assert.equal(completed.status, 'completed');
  assert.equal(completed.lessonId, 'intro-basics');
  assert.equal(completed.activityCount, 6);
  assert.equal(advanceLessonPreviewActivity(completed, activity, activities.length), completed);
  assert.equal(getLessonPreviewActionLabel(completed, activity, activities.length), 'Preview complete');
});

test('editing a response clears feedback and prevents stale advancement', () => {
  const activity = activities[4];
  let state = updateLessonPreviewResponse(activeState(4), 'A response');
  state = submitLessonPreviewActivity(state, activity, acceptSentence);
  assert.equal(state.readyForNext, true);
  state = updateLessonPreviewResponse(state, '');
  assert.equal(state.feedback, null);
  assert.equal(state.readyForNext, false);
  assert.equal(advanceLessonPreviewActivity(state, activity, activities.length), state);
});
