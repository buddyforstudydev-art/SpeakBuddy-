import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/contentSourceRightsValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateContentSourceRegistry, evaluateContentSourceReleaseReadiness } = moduleContext.exports;

const validSource = {
  id: 'source-dictionary-entry-01', source_provider: 'Example Learner Dictionary',
  resource_id: 'entry-hello-01', author_creator: 'Editorial reference team',
  license_name_version: 'Commercial Content Licence 2.0',
  license_evidence_url: 'https://example.com/license', archived_license_evidence_ref: null,
  commercial_use_permitted: 'yes', modification_permitted: 'yes', redistribution_permitted: 'yes',
  attribution_required: true, attribution_text: 'Source: Example Learner Dictionary.',
  share_alike_obligations: 'None.', derivative_obligations: 'None.',
  model_voice_dataset_restrictions: 'Not a model or voice dataset.',
  date_checked: '2026-12-04', reviewer: 'legal-reviewer-01', approval_status: 'approved',
  affected_content_ids: ['vocab-hello'],
};
function validate(sources = [validSource]) { return validateContentSourceRegistry({ sources }); }
function hasIssue(result, code) { return result.errors.some((item) => item.code === code); }

test('accepts a complete and reviewed rights assessment record', () => {
  const result = validate(); assert.equal(result.structurallyValid, true); assert.equal(result.sourceCount, 1);
});
test('accepts archived licence evidence when no URL exists', () => {
  const result = validate([{ ...validSource, license_evidence_url: null, archived_license_evidence_ref: 'legal-archive/licence-01.pdf' }]);
  assert.equal(result.structurallyValid, true);
});
test('requires attribution text if attribution is required', () => {
  const result = validate([{ ...validSource, attribution_text: '' }]);
  assert.equal(hasIssue(result, 'ATTRIBUTION_TEXT_REQUIRED'), true);
});
test('rejects invalid dates, rights decisions, missing reviewer and affected content IDs', () => {
  const result = validate([{
    ...validSource, date_checked: '2026-02-31', commercial_use_permitted: 'maybe',
    reviewer: '', affected_content_ids: [],
  }]);
  assert.equal(hasIssue(result, 'INVALID_DATE_CHECKED'), true);
  assert.equal(hasIssue(result, 'INVALID_RIGHTS_DECISION'), true);
  assert.equal(hasIssue(result, 'REQUIRED_TEXT'), true);
  assert.equal(hasIssue(result, 'AFFECTED_CONTENT_IDS_REQUIRED'), true);
});

test('blocks unclear or prohibited commercial use and redistribution', () => {
  const result = evaluateContentSourceReleaseReadiness({
    sources: [
      { ...validSource, id: 'unclear-commercial', commercial_use_permitted: 'unclear' },
      { ...validSource, id: 'no-redistribution', redistribution_permitted: 'no' },
    ],
  });
  assert.equal(result.allEligibleForReleaseReview, false);
  assert.equal(result.decisions[0].status, 'blocked');
  assert.ok(result.decisions[0].reasonCodes.includes('COMMERCIAL_USE_UNCLEAR'));
  assert.ok(result.decisions[1].reasonCodes.includes('REDISTRIBUTION_PROHIBITED'));
});

test('blocks unapproved rights reviews and modification without permission', () => {
  const result = evaluateContentSourceReleaseReadiness({
    sources: [
      { ...validSource, id: 'pending-source', approval_status: 'pending' },
      { ...validSource, id: 'modified-source', modification_permitted: 'unclear' },
    ],
    modifiedSourceIds: ['modified-source'],
  });
  assert.equal(result.decisions[0].reasonCodes.includes('RIGHTS_REVIEW_NOT_APPROVED'), true);
  assert.equal(result.decisions[1].reasonCodes.includes('MODIFICATION_UNCLEAR'), true);
});

test('eligible records are only ready for a release review, not actually released', () => {
  const result = evaluateContentSourceReleaseReadiness({ sources: [validSource] });
  assert.equal(result.allEligibleForReleaseReview, true);
  assert.equal(result.decisions[0].status, 'eligible_for_release_review');
  assert.equal(Object.hasOwn(result.decisions[0], 'released'), false);
});