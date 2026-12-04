import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function loadCompiledModule(path, localRequire = () => { throw new Error('Unexpected test dependency.'); }) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const moduleContext = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: moduleContext.exports,
    module: moduleContext,
    require: localRequire,
  });
  return moduleContext.exports;
}
const rightsModule = loadCompiledModule('../src/domain/contentSourceRightsValidator.ts');
const preflightModule = loadCompiledModule(
  '../src/domain/contentPackPreflight.ts',
  (specifier) => {
    if (specifier === './contentSourceRightsValidator') return rightsModule;
    throw new Error('Unexpected module import: ' + specifier);
  },
);
const { evaluateContentPackPreflight } = preflightModule;

const validSource = {
  id: 'source-owned-content-01', source_provider: 'SpeakBuddy editorial', resource_id: 'owned-content-pack',
  license_name_version: 'Owned original content 1.0', license_evidence_url: 'https://example.com/ownership-record',
  commercial_use_permitted: 'yes', modification_permitted: 'yes', redistribution_permitted: 'yes',
  attribution_required: false, share_alike_obligations: 'None.', derivative_obligations: 'None.',
  model_voice_dataset_restrictions: 'Not applicable.', date_checked: '2026-12-04',
  reviewer: 'content-owner-01', approval_status: 'approved', affected_content_ids: ['lesson-01'],
};
const baseInput = {
  manifestValidation: { structurallyValid: true, errors: [] },
  sourceRegistryValidation: { structurallyValid: true, errors: [] },
  requiredStructureCheckNames: ['vocabulary', 'lessons'],
  structureChecks: [
    { name: 'vocabulary', structurallyValid: true, errorCount: 0 },
    { name: 'lessons', structurallyValid: true, errorCount: 0 },
  ],
  requiredContentIds: ['lesson-01'],
  contentReviews: [{ contentId: 'lesson-01', reviewStatus: 'approved', mandatoryReviewsComplete: true }],
  requiredSourceIds: ['source-owned-content-01'],
  sources: [validSource],
  requiredAssetIds: ['audio-01'],
  assetMeasurements: [{
    assetId: 'audio-01', relativePath: 'audio/lesson-01.wav',
    expectedBytes: 2048, measuredBytes: 2048,
    expectedSha256: 'b'.repeat(64), measuredSha256: 'b'.repeat(64),
    rightsSourceId: 'source-owned-content-01',
  }],
};

test('allows only a pack build preflight when structure, review, rights and asset integrity all pass', () => {
  const result = evaluateContentPackPreflight(baseInput);
  assert.equal(result.decision, 'ready_for_pack_build');
  assert.equal(result.readyForPackBuild, true);
  assert.equal(result.approvedContentCount, 1);
  assert.equal(result.verifiedAssetCount, 1);
  assert.equal(result.rightsDecisionCount, 1);
  assert.equal(Object.hasOwn(result, 'released'), false);
  assert.equal(Object.hasOwn(result, 'installed'), false);
});

test('blocks failed manifest and structure checks', () => {
  const result = evaluateContentPackPreflight({
    ...baseInput, manifestValidation: { structurallyValid: false, errors: [{ code: 'BAD' }] },
    structureChecks: [{ name: 'vocabulary', structurallyValid: false, errorCount: 2 }],
  });
  assert.equal(result.readyForPackBuild, false);
  assert.ok(result.issues.some((item) => item.code === 'MANIFEST_VALIDATION_FAILED'));
  assert.ok(result.issues.some((item) => item.code === 'CONTENT_STRUCTURE_VALIDATION_FAILED'));
});

test('blocks a missing required validator result and an invalid source registry', () => {
  const missingCheck = evaluateContentPackPreflight({
    ...baseInput, requiredStructureCheckNames: ['vocabulary', 'lessons', 'dialogues'],
  });
  assert.ok(missingCheck.issues.some((item) => item.code === 'REQUIRED_STRUCTURE_CHECK_MISSING'));
  const sourceFailure = evaluateContentPackPreflight({
    ...baseInput, sourceRegistryValidation: { structurallyValid: false, errors: [{ code: 'bad-rights' }] },
  });
  assert.ok(sourceFailure.issues.some((item) => item.code === 'SOURCE_REGISTRY_VALIDATION_FAILED'));
});

test('blocks draft content and incomplete mandatory editorial review', () => {
  const result = evaluateContentPackPreflight({
    ...baseInput, contentReviews: [{ contentId: 'lesson-01', reviewStatus: 'reviewed', mandatoryReviewsComplete: false }],
  });
  assert.equal(result.readyForPackBuild, false);
  assert.ok(result.issues.some((item) => item.code === 'CONTENT_REVIEW_INCOMPLETE'));
});

test('blocks missing source rights records and prohibited redistribution', () => {
  const missing = evaluateContentPackPreflight({ ...baseInput, requiredSourceIds: ['missing-source'] });
  assert.ok(missing.issues.some((item) => item.code === 'SOURCE_RIGHTS_RECORD_MISSING'));
  const prohibited = evaluateContentPackPreflight({
    ...baseInput, sources: [{ ...validSource, redistribution_permitted: 'no' }],
  });
  assert.ok(prohibited.issues.some((item) => item.code === 'REDISTRIBUTION_PROHIBITED'));
});

test('blocks unsafe paths and size/hash mismatches even with an approved source', () => {
  const result = evaluateContentPackPreflight({
    ...baseInput,
    assetMeasurements: [{
      assetId: 'audio-01', relativePath: '../private/audio.wav',
      expectedBytes: 2048, measuredBytes: 1000,
      expectedSha256: 'b'.repeat(64), measuredSha256: 'c'.repeat(64),
      rightsSourceId: 'source-owned-content-01',
    }],
  });
  assert.equal(result.readyForPackBuild, false);
  assert.ok(result.issues.some((item) => item.code === 'UNSAFE_ASSET_PATH'));
  assert.ok(result.issues.some((item) => item.code === 'ASSET_SIZE_MISMATCH_OR_UNMEASURED'));
  assert.ok(result.issues.some((item) => item.code === 'ASSET_SHA256_MISMATCH_OR_UNMEASURED'));
});

test('requires every required content review and asset measurement exactly once', () => {
  const duplicateReview = evaluateContentPackPreflight({
    ...baseInput, contentReviews: [
      ...baseInput.contentReviews,
      { contentId: 'lesson-01', reviewStatus: 'approved', mandatoryReviewsComplete: true },
    ],
  });
  assert.ok(duplicateReview.issues.some((item) => item.code === 'DUPLICATE_CONTENT_REVIEW'));
  const missingAsset = evaluateContentPackPreflight({ ...baseInput, assetMeasurements: [] });
  assert.ok(missingAsset.issues.some((item) => item.code === 'ASSET_MEASUREMENT_MISSING'));
});