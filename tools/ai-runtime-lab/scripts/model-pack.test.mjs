import test from 'node:test';
import assert from 'node:assert/strict';

import { MODEL_PACK_MANIFEST } from '../src/model-pack-manifest.mjs';
import { validateModelPackManifest } from '../src/model-pack-validation.mjs';

test('the checked-in model-pack manifest passes schema validation', () => {
  const result = validateModelPackManifest(MODEL_PACK_MANIFEST);
  assert.deepEqual(result, { valid: true, errors: [] });
});

test('every catalogue entry has a unique stable id and explicit unconfigured artifact metadata', () => {
  const ids = MODEL_PACK_MANIFEST.packs.map((pack) => pack.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const pack of MODEL_PACK_MANIFEST.packs) {
    assert.equal(pack.artifact.modelVersion, null);
    assert.equal(pack.artifact.fileName, null);
    assert.equal(pack.artifact.sizeBytes, null);
    assert.equal(pack.artifact.sha256, null);
    assert.equal(pack.artifact.downloadUrl, null);
    assert.equal(pack.license.reviewStatus, 'needs-artifact-review');
  }
});

test('manifest rejects partially configured download metadata', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  manifest.packs[0].artifact.downloadUrl = 'https://example.invalid/model.onnx';

  const result = validateModelPackManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('must provide version, filename, byte size, SHA-256 and HTTPS URL together')));
});

test('manifest rejects insecure URLs and malformed checksums', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  manifest.packs[0].artifact = {
    modelVersion: '1.0.0',
    fileName: 'model.onnx',
    sizeBytes: 100,
    sha256: 'not-a-checksum',
    downloadUrl: 'http://example.invalid/model.onnx',
  };

  const result = validateModelPackManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('64-character hexadecimal SHA-256')));
  assert.ok(result.errors.some((error) => error.includes('must use HTTPS')));
});
