import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/learnerPackAvailability.ts', import.meta.url), 'utf8');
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

const { getLearnerPackAvailability } = moduleContext.exports;

test('learner pack inventory distinguishes embedded preview from production packs', () => {
  const packs = getLearnerPackAvailability();
  assert.equal(
    JSON.stringify(packs.map((pack) => pack.id)),
    JSON.stringify(['preview-content', 'production-lessons', 'speech-models']),
  );
  assert.equal(packs[0].state, 'bundled-preview');
  assert.equal(packs[1].state, 'not-integrated');
  assert.equal(packs[2].state, 'blocked');
});

test('learner-facing pack inventory exposes no install or remove actions before integration', () => {
  for (const pack of getLearnerPackAvailability()) {
    assert.equal(pack.canInstall, false);
    assert.equal(pack.canRemove, false);
  }
});

test('speech-model pack remains blocked by separate runtime, artifact and licence gates', () => {
  const pack = getLearnerPackAvailability().find((item) => item.id === 'speech-models');
  assert.ok(pack.blockers.includes('not-connected-to-learner-app'));
  assert.ok(pack.blockers.includes('exact-artifact-metadata-not-pinned'));
  assert.ok(pack.blockers.includes('redistribution-review-pending'));
});
