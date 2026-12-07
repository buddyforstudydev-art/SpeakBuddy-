import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const matrixPath = '../Docs/CONTENT_REQUIREMENTS_RECONCILIATION.md';
const matrix = readFileSync(new URL(matrixPath, import.meta.url), 'utf8');

const sourceDocuments = [
  '../Docs/Product & Engineering Documentation Pack.md',
  '../Docs/Learning_System_Specification.md',
  '../Docs/Learning_Methodology_and_Curriculum_Specification.md',
  '../Docs/Diagnostic_Assessment_and_Learner_Placement_Specification.md',
  '../Docs/Educational_Content_Library_Specification (1).md',
  '../Docs/AI_Learning_and_Intelligence_System_Specification.md',
  '../Docs/Personalization_and_Progress_Tracking_Specification.md',
  '../Docs/PHASE_2_DECISION_REGISTER.md',
];

const implementationEvidence = [
  '../Docs/BACKEND_IMPLEMENTATION_PLAN.md',
  '../src/domain/vocabularyContentValidator.ts',
  '../src/domain/grammarContentValidator.ts',
  '../src/domain/lessonContentValidator.ts',
  '../src/domain/exerciseContentValidator.ts',
  '../src/domain/speakingTaskValidator.ts',
  '../src/domain/phraseContentValidator.ts',
  '../src/domain/assessmentDefinitionValidator.ts',
  '../src/domain/conversationScenarioValidator.ts',
  '../src/domain/dialogueContentValidator.ts',
  '../src/domain/contentSourceRightsValidator.ts',
  '../src/domain/contentPackManifestValidator.ts',
  '../src/domain/contentPackPreflight.ts',
  '../src/domain/speakBuddyContentPackValidator.ts',
  '../src/data/lessonAttemptRepository.ts',
  '../src/application/learnerProfile.ts',
];

function read(relativePath) {
  return readFileSync(new URL(relativePath, import.meta.url), 'utf8');
}

test('all declared source specifications and implementation evidence files exist', () => {
  for (const path of [...sourceDocuments, ...implementationEvidence]) {
    assert.doesNotThrow(() => read(path), 'Missing reconciliation source/evidence file: ' + path);
    const reference = path.startsWith('../src/')
      ? path.split('/').at(-1)
      : path.replace(/^\.\.\//, '');
    assert.ok(matrix.includes(reference), 'Matrix must reference ' + reference);
  }
});

test('requirement traceability IDs are unique and the matrix has adequate cross-source coverage', () => {
  const lines = matrix.split('\n');
  const matrixStart = lines.findIndex((line) => line === '## 3. Requirement traceability matrix');
  const matrixEnd = lines.findIndex((line, index) => index > matrixStart && line === '## 4. Reconciled conflicts and decisions that must remain open');
  assert.ok(matrixStart >= 0 && matrixEnd > matrixStart, 'Requirement matrix section boundaries must exist');
  const ids = lines.slice(matrixStart, matrixEnd)
    .map((line) => line.match(/^\| ([A-Z0-9]+-\d{2}) \|/)?.[1])
    .filter(Boolean);
  assert.ok(ids.length >= 25, 'Expected at least 25 traceable content/learning requirements');
  assert.equal(new Set(ids).size, ids.length, 'Requirement IDs must be unique');

  for (const prefix of ['P-', 'CUR-', 'LS-', 'D-', 'CL-', 'AI-', 'PG-', 'P2-']) {
    assert.ok(ids.some((id) => id.startsWith(prefix)), 'Missing requirement family ' + prefix);
  }
});

test('authority, implementation evidence and unresolved decisions remain explicit', () => {
  for (const phrase of [
    'Draft v0.1',
    'conceptually established',
    'proposed baseline for product-owner approval',
    'proposed for review and approval',
    'PARENT-SOURCE',
    'BASELINE-CONCEPT',
    'PROPOSED',
    'OPEN',
    'CODE-STRUCTURAL',
    'DEMO',
    'NOT-CONNECTED',
    'GATED',
    'validator',
    'never treated as proof',
    'Task 10 remains the approval gate',
    'does not approve a canonical content schema',
  ]) {
    assert.ok(matrix.toLowerCase().includes(phrase.toLowerCase()), 'Missing authority/gap distinction: ' + phrase);
  }
  assert.match(matrix, /3,000-word/i);
  assert.ok(matrix.includes('A1'));
  assert.ok(matrix.includes('B2'));
  assert.ok(matrix.includes('Pre-A1'));
  assert.ok(matrix.includes('C2'));
  assert.match(matrix, /teacher calibration/);
  assert.match(matrix, /commercial\/redistribution\/modification permission/);
  assert.match(matrix, /Scripted text-only previews/);
});

test('implementation evidence distinguishes validators from approved production content', () => {
  assert.match(matrix, /structural validators/i);
  assert.match(matrix, /not evidence that the canonical content model is approved/i);
  assert.match(matrix, /No production plan generator\/adaptive replanning/i);
  assert.match(matrix, /No diagnostic capture\/evaluation pipeline/i);
  assert.match(matrix, /No approved\/linguistically reviewed Core-3000 corpus/i);
  assert.match(matrix, /no production VAD\/STT\/LLM\/TTS/i);
});

test('Task10 remains an explicit product and curriculum approval gate', () => {
  assert.match(matrix, /Task 10 remains the approval gate/i);
  assert.match(matrix, /curriculum\/English editorial sign-off/i);
  assert.match(matrix, /Canonical schema fields, validator alignment and implementation must remain gated/i);
  assert.match(matrix, /Task 10 remains BLOCKED; Tasks 11–16 cannot proceed to production implementation/i);
});
