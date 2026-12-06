import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/phaseTwoPreview.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const phaseModule = { exports: {} };
runInNewContext(compiled.outputText, { exports: phaseModule.exports, module: phaseModule });

const {
  canSubmitPhaseTwoPreviewResponse,
  createPhaseTwoPreviewState,
  openPhaseTwoPreviewBriefing,
  pausePhaseTwoPreview,
  phaseTwoPreviewConfigs,
  resumePhaseTwoPreview,
  startPhaseTwoPreview,
  submitPhaseTwoPreviewResponse,
  updatePhaseTwoPreviewResponse,
} = phaseModule.exports;

for (const mode of ['debate', 'group-discussion']) {
  test(mode + ' preview follows overview, briefing, sequential turns and summary', () => {
    const config = phaseTwoPreviewConfigs[mode];
    let state = createPhaseTwoPreviewState(mode);

    assert.equal(state.screen, 'overview');
    assert.equal(state.turnIndex, 0);
    assert.equal(canSubmitPhaseTwoPreviewResponse(state), false);

    state = openPhaseTwoPreviewBriefing(state);
    assert.equal(state.screen, 'briefing');
    state = startPhaseTwoPreview(state);
    assert.equal(state.screen, 'session');

    config.turns.forEach((turn, index) => {
      assert.equal(state.turnIndex, index);
      assert.ok(turn.speakerLabel.length > 0);
      assert.ok(turn.learnerPrompt.length > 0);
      assert.equal(canSubmitPhaseTwoPreviewResponse(state), false);

      state = updatePhaseTwoPreviewResponse(state, 'A short sample response');
      assert.equal(canSubmitPhaseTwoPreviewResponse(state), true);
      const submitted = submitPhaseTwoPreviewResponse(state);
      assert.equal(submitted.response, '', 'submitted text must be cleared immediately');
      if (index === config.turns.length - 1) {
        assert.equal(submitted.screen, 'summary');
      } else {
        assert.equal(submitted.screen, 'session');
        assert.equal(submitted.turnIndex, index + 1);
      }
      state = submitted;
    });

    assert.equal(state.screen, 'summary');
    assert.equal(canSubmitPhaseTwoPreviewResponse(state), false);
    assert.equal(submitPhaseTwoPreviewResponse(state), state);
  });
}

test('a paused preview resumes at the same turn without persisting the typed response', () => {
  let state = createPhaseTwoPreviewState('debate');
  state = openPhaseTwoPreviewBriefing(state);
  state = startPhaseTwoPreview(state);
  state = updatePhaseTwoPreviewResponse(state, 'Temporary response');
  state = pausePhaseTwoPreview(state);

  assert.equal(state.screen, 'paused');
  assert.equal(state.response, 'Temporary response');

  state = resumePhaseTwoPreview(state);
  assert.equal(state.screen, 'session');
  assert.equal(state.turnIndex, 0);
  assert.equal(state.response, 'Temporary response');
});

test('preview responses are bounded and inactive screens cannot mutate them', () => {
  let state = createPhaseTwoPreviewState('group-discussion');
  state = updatePhaseTwoPreviewResponse(state, 'ignored');
  assert.equal(state.response, '');

  state = openPhaseTwoPreviewBriefing(state);
  state = startPhaseTwoPreview(state);
  state = updatePhaseTwoPreviewResponse(state, 'x'.repeat(900));
  assert.equal(state.response.length, 600);
});

test('group discussion uses three distinct simulated roles and no live identity claims', () => {
  const participants = phaseTwoPreviewConfigs['group-discussion'].participants;
  assert.equal(participants.length, 3);
  assert.equal(new Set(participants.map((participant) => participant.role)).size, 3);
  assert.ok(participants.every((participant) => !/real person|classmate|human peer/i.test(participant.contribution)));
});

test('feedback copy does not define numeric scores or CEFR placement', () => {
  for (const config of Object.values(phaseTwoPreviewConfigs)) {
    const copy = config.communicationFeedback + ' ' + config.taskFeedback;
    assert.doesNotMatch(copy, /\b(?:score|CEFR|percent|grade)\b/i);
  }
});
