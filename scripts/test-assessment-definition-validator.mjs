import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/assessmentDefinitionValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateAssessmentDefinitions } = moduleContext.exports;

const context = {
  availableCompetencyIds: ['speaking-production', 'listening-comprehension'],
  availableTaskIds: ['task-intro', 'task-listen-select'],
  availableRubricIds: ['rubric-diagnostic-v1'],
  availablePassMasteryPolicyRefs: ['policy-diagnostic-v1'],
};
const validAssessment = {
  id: 'assessment-unit-01',
  assessment_type: 'unit_check',
  cefr_level_or_range: 'A1-A2',
  competency_ids: ['speaking-production', 'listening-comprehension'],
  task_ids: ['task-intro', 'task-listen-select'],
  time_budget_seconds: 600,
  scoring_rubric_id: 'rubric-diagnostic-v1',
  pass_or_mastery_policy_ref: 'policy-diagnostic-v1',
  retry_policy: { max_attempts: 2 },
  evidence_requirements: ['independent-speech-sample', 'listening-response'],
  version: 1,
  review_status: 'draft',
};
function validate(assessments = [validAssessment], customContext = context) {
  return validateAssessmentDefinitions({ assessments, context: customContext });
}
function issue(result, code) {
  return result.errors.some((item) => item.code === code);
}

test('accepts a structurally complete draft assessment definition', () => {
  const result = validate();
  assert.equal(result.structurallyValid, true);
  assert.equal(result.assessmentCount, 1);
  assert.equal(result.errors.length, 0);
});

test('accepts single-level CEFR and level ranges using supported levels', () => {
  assert.equal(validate([{ ...validAssessment, cefr_level_or_range: 'Pre-A1' }]).structurallyValid, true);
  assert.equal(validate([{ ...validAssessment, cefr_level_or_range: 'Pre-A1-A1' }]).structurallyValid, true);
  assert.equal(validate([{ ...validAssessment, cefr_level_or_range: 'Pre-A1 to A1' }]).structurallyValid, true);
  assert.equal(validate([{ ...validAssessment, cefr_level_or_range: 'A1 to A2' }]).structurallyValid, true);
  assert.equal(validate([{ ...validAssessment, cefr_level_or_range: 'B2–C1' }]).structurallyValid, true);
});

test('rejects malformed CEFR range, budget and assessment version', () => {
  const result = validate([{
    ...validAssessment, cefr_level_or_range: 'A1-C9',
    time_budget_seconds: 0, version: 0,
  }]);
  assert.equal(issue(result, 'INVALID_CEFR_LEVEL_OR_RANGE'), true);
  assert.equal(issue(result, 'INVALID_TIME_BUDGET'), true);
  assert.equal(issue(result, 'INVALID_ASSESSMENT_VERSION'), true);
});

test('rejects missing competency, task, rubric and pass/mastery policy references', () => {
  const result = validate([{
    ...validAssessment,
    competency_ids: ['unknown-competency'],
    task_ids: ['unknown-task'],
    scoring_rubric_id: 'unknown-rubric',
    pass_or_mastery_policy_ref: 'unknown-policy',
  }]);
  assert.equal(result.errors.filter((item) => item.code === 'MISSING_REFERENCE').length, 2);
  assert.equal(issue(result, 'MISSING_SCORING_RUBRIC'), true);
  assert.equal(issue(result, 'MISSING_PASS_MASTERY_POLICY'), true);
});

test('requires retry policy, evidence requirements and review status', () => {
  const result = validate([{
    ...validAssessment, retry_policy: {}, evidence_requirements: [], review_status: 'unknown',
  }]);
  assert.equal(issue(result, 'RETRY_POLICY_REQUIRED'), true);
  assert.equal(issue(result, 'EVIDENCE_REQUIREMENTS_REQUIRED'), true);
  assert.equal(issue(result, 'INVALID_REVIEW_STATUS'), true);
});

test('rejects duplicate assessment IDs and duplicate references', () => {
  const duplicate = { ...validAssessment, task_ids: ['task-intro', 'task-intro'] };
  const result = validate([validAssessment, duplicate]);
  assert.equal(issue(result, 'DUPLICATE_ASSESSMENT_ID'), true);
  assert.equal(issue(result, 'DUPLICATE_REFERENCE'), true);
});

test('does not produce learner score, pass decision, mastery or CEFR placement', () => {
  const result = validate();
  assert.equal(Object.hasOwn(result, 'score'), false);
  assert.equal(Object.hasOwn(result, 'passed'), false);
  assert.equal(Object.hasOwn(result, 'mastery'), false);
  assert.equal(Object.hasOwn(result, 'cefrPlacement'), false);
});