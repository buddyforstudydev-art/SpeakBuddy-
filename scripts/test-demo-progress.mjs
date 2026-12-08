import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/demoProgressRepository.ts', import.meta.url), 'utf8');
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
  getDemoProgressOverview,
  getDemoSkillDetail,
} = moduleContext.exports;

test('progress overview never fabricates progress evidence or numeric scores', () => {
  const progress = getDemoProgressOverview();
  assert.equal(progress.hasVerifiedEvidence, false);
  assert.equal(progress.statusLabel, 'NOT YET MEASURED');
  assert.match(progress.note, /No validated competency assessment results/);
  assert.match(progress.note, /shown separately/);
  assert.equal(progress.skills.every((skill) => skill.evidenceState === 'not-yet-measured'), true);
});

test('skill registry uses unique stable IDs and readable descriptions', () => {
  const skills = getDemoProgressOverview().skills;
  const ids = skills.map((skill) => skill.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const skill of skills) {
    assert.ok(skill.name.trim());
    assert.ok(skill.description.trim());
  }
});

test('skill registry uses the seven product-defined competencies in stable order', () => {
  const skills = getDemoProgressOverview().skills;
  assert.deepEqual(
    skills.map((skill) => skill.id),
    ['listening', 'fluency', 'pronunciation', 'grammar', 'vocabulary', 'interaction', 'discourse'],
  );
  assert.deepEqual(
    skills.map((skill) => skill.name),
    [
      'Listening comprehension',
      'Speaking fluency',
      'Pronunciation and intelligibility',
      'Grammar in use',
      'Vocabulary',
      'Interaction',
      'Discourse and coherence',
    ],
  );
  assert.ok(skills.every((skill) => skill.evidenceState === 'not-yet-measured'));
});

test('skill detail returns null for unknown identifiers', () => {
  assert.equal(getDemoSkillDetail('speaking').name, 'Speaking');
  assert.equal(getDemoSkillDetail('unknown-skill'), null);
});


test('progress overview and skill detail return defensive copies', () => {
  const overview = getDemoProgressOverview();
  overview.skills[0].name = 'Mutated skill';

  const detail = getDemoSkillDetail('speaking');
  detail.description = 'Mutated description';

  const nextOverview = getDemoProgressOverview();
  const nextDetail = getDemoSkillDetail('speaking');
  assert.equal(nextOverview.skills[0].name, 'Speaking');
  assert.notEqual(nextDetail.description, 'Mutated description');
});
