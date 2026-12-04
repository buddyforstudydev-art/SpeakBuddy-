import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/contentPackManifestValidator.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { validateContentPackManifests } = moduleContext.exports;

const validManifest = {
  schema_version: '1.0', pack_id: 'core_app_content', pack_type: 'core_app_content',
  pack_version: '1.0.0', url: 'https://cdn.example.com/packs/core-1.0.0.zip',
  size_bytes: 102400, sha256: 'a'.repeat(64), minimum_app_version: '0.1.0',
  minimum_ram_mb: 2048, languages: ['en', 'hi-IN'], dependencies: [],
  content_schema_version: '1.0', curriculum_version: '1.0',
  cefr_level_coverage: ['Pre-A1', 'A1', 'A2'], content_revision_range: 'rev-001..rev-020',
  release_date: '2026-12-04', deprecated_content_ids: [], replaced_content_ids: [],
};
function validate(manifests = [validManifest]) { return validateContentPackManifests({ manifests }); }
function hasIssue(result, code) { return result.errors.some((item) => item.code === code); }

test('accepts a structurally complete content pack manifest', () => {
  const result = validate(); assert.equal(result.structurallyValid, true); assert.equal(result.manifestCount, 1); assert.equal(result.errors.length, 0);
});
test('requires HTTPS URL, non-zero size, SHA-256 digest and valid versions', () => {
  const result = validate([{ ...validManifest, url: 'http://cdn.example.com/pack.zip', size_bytes: 0, sha256: 'abc', pack_version: 'latest', minimum_app_version: '0.1' }]);
  assert.equal(hasIssue(result, 'HTTPS_PACK_URL_REQUIRED'), true);
  assert.equal(hasIssue(result, 'INVALID_PACK_SIZE'), true);
  assert.equal(hasIssue(result, 'INVALID_SHA256'), true);
  assert.equal(hasIssue(result, 'INVALID_PACK_VERSION'), true);
  assert.equal(hasIssue(result, 'INVALID_MINIMUM_APP_VERSION'), true);
});
test('validates optional RAM, language metadata, CEFR coverage and release date', () => {
  const result = validate([{ ...validManifest, minimum_ram_mb: -1, languages: ['english'], cefr_level_coverage: ['C9'], release_date: '2026-02-31' }]);
  assert.equal(hasIssue(result, 'INVALID_MINIMUM_RAM'), true);
  assert.equal(hasIssue(result, 'INVALID_LANGUAGE_TAG'), true);
  assert.equal(hasIssue(result, 'UNSUPPORTED_VALUE'), true);
  assert.equal(hasIssue(result, 'INVALID_RELEASE_DATE'), true);
});
test('requires the dependency array but permits a pack with no dependencies', () => {
  assert.equal(validate([{ ...validManifest, dependencies: [] }]).structurallyValid, true);
  const missing = { ...validManifest };
  delete missing.dependencies;
  assert.equal(hasIssue(validate([missing]), 'EXPECTED_ARRAY'), true);
});
test('requires stable pack ID, type, schema, curriculum and language/dependency fields', () => {
  const result = validate([{
    ...validManifest, pack_id: 'bad id', pack_type: '', schema_version: '',
    content_schema_version: '', curriculum_version: '', languages: [],
  }]);
  assert.equal(hasIssue(result, 'INVALID_STABLE_ID'), true);
  assert.equal(hasIssue(result, 'PACK_TYPE_REQUIRED'), true);
  assert.equal(hasIssue(result, 'SCHEMA_VERSION_REQUIRED'), true);
  assert.equal(hasIssue(result, 'CONTENT_SCHEMA_VERSION_REQUIRED'), true);
  assert.equal(hasIssue(result, 'CURRICULUM_VERSION_REQUIRED'), true);
  assert.equal(hasIssue(result, 'ARRAY_MUST_NOT_BE_EMPTY'), true);
});
test('rejects duplicate pack IDs and malformed dependencies', () => {
  const result = validate([validManifest, { ...validManifest, url: 'https://cdn.example.com/other.zip', dependencies: ['bad id'] }]);
  assert.equal(hasIssue(result, 'DUPLICATE_PACK_ID'), true);
  assert.equal(hasIssue(result, 'INVALID_STABLE_ID'), true);
});
test('validates deprecated and replaced IDs without claiming bytes were verified', () => {
  const result = validate([{ ...validManifest, deprecated_content_ids: ['old-content'], replaced_content_ids: ['previous-content'] }]);
  assert.equal(result.structurallyValid, true);
  assert.equal(Object.hasOwn(result, 'hashVerified'), false);
  assert.equal(Object.hasOwn(result, 'installed'), false);
});