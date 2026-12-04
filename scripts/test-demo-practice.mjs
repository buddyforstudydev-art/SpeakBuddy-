import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/demoPracticeRepository.ts', import.meta.url), 'utf8');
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
  getDemoPracticeScenarios,
  getDemoPracticeScenario,
} = moduleContext.exports;

test('practice repository exposes separate Free Talk and Role-play modes', () => {
  assert.ok(getDemoPracticeScenarios('free-talk').length > 0);
  assert.ok(getDemoPracticeScenarios('role-play').length > 0);
  assert.equal(getDemoPracticeScenarios('free-talk').every((item) => item.mode === 'free-talk'), true);
  assert.equal(getDemoPracticeScenarios('role-play').every((item) => item.mode === 'role-play'), true);
});

test('scenario identifiers are unique and each scenario is explicit demo content', () => {
  const scenarios = getDemoPracticeScenarios();
  const ids = scenarios.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const scenario of scenarios) {
    assert.equal(scenario.demoOnly, true);
    assert.ok(scenario.title.trim());
    assert.ok(scenario.objective.trim());
    assert.ok(scenario.openingLine.trim());
    assert.ok(scenario.sampleLearnerReply.trim());
    assert.ok(scenario.sampleBuddyReply.trim());
  }
});

test('Free Talk resolves its deterministic sample prompt', () => {
  const scenario = getDemoPracticeScenario('free-talk');
  assert.equal(scenario.id, 'daily-reflection');
  assert.equal(scenario.mode, 'free-talk');
});

test('Role-play requires a known scenario identifier', () => {
  assert.equal(getDemoPracticeScenario('role-play', 'order-a-drink').title, 'Order a drink');
  assert.equal(getDemoPracticeScenario('role-play', 'unknown-scenario'), null);
  assert.equal(getDemoPracticeScenario('free-talk', 'order-a-drink'), null);
});
