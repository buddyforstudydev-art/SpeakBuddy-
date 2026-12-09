import test from 'node:test';
import assert from 'node:assert/strict';

import { MODEL_PACK_MANIFEST } from '../src/model-pack-manifest.mjs';
import { validateModelPackManifest } from '../src/model-pack-validation.mjs';

test('the checked-in model-pack manifest passes schema validation', () => {
  const result = validateModelPackManifest(MODEL_PACK_MANIFEST);
  assert.deepEqual(result, { valid: true, errors: [] });
});

test('every catalogue entry has a unique stable id and explicit undecided artifact/license metadata', () => {
  const ids = MODEL_PACK_MANIFEST.packs.map((pack) => pack.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const pack of MODEL_PACK_MANIFEST.packs) {
    assert.equal(pack.artifact.modelVersion, null);
    assert.equal(pack.artifact.fileName, null);
    assert.equal(pack.artifact.sizeBytes, null);
    assert.equal(pack.artifact.sha256, null);
    assert.equal(pack.artifact.downloadUrl, null);
    assert.equal(pack.license.reviewStatus, 'needs-artifact-review');
    assert.equal(pack.license.redistributionAllowed, null);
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

test('manifest rejects file paths and traversal-style artifact filenames', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  manifest.packs[0].artifact = {
    modelVersion: '1.0.0',
    fileName: '../outside/model.onnx',
    sizeBytes: 100,
    sha256: 'a'.repeat(64),
    downloadUrl: 'https://example.invalid/model.onnx',
  };

  const result = validateModelPackManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('safe basename')));
});

test('licence approval requires redistribution permission and an identifiable licence', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  const license = manifest.packs[0].license;
  license.declaredSpdx = null;
  license.reviewStatus = 'approved';

  let result = validateModelPackManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('redistributionAllowed is true')));

  license.redistributionAllowed = true;
  result = validateModelPackManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('licence identifier or licence URL')));

  license.declaredSpdx = 'MIT';
  result = validateModelPackManifest(manifest);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test('a complete artifact and explicitly approved redistribution licence pass validation', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  manifest.packs[0].artifact = {
    modelVersion: '1.0.0',
    fileName: 'silero-vad.onnx',
    sizeBytes: 1024,
    sha256: 'a'.repeat(64),
    downloadUrl: 'https://example.invalid/silero-vad.onnx',
  };
  manifest.packs[0].license = {
    declaredSpdx: 'MIT',
    licenseUrl: null,
    redistributionAllowed: true,
    reviewStatus: 'approved',
  };

  const result = validateModelPackManifest(manifest);
  assert.deepEqual(result, { valid: true, errors: [] });
});


test('manifest rejects embedded credentials in artifact and licence URLs', () => {
  const artifactManifest = structuredClone(MODEL_PACK_MANIFEST);
  artifactManifest.packs[0].artifact.downloadUrl =
    'https://model-user:model-secret@example.invalid/model.onnx';

  const artifactResult = validateModelPackManifest(artifactManifest);
  assert.ok(artifactResult.errors.includes(
    'packs[0].artifact.downloadUrl must not contain embedded credentials.',
  ));

  const licenceManifest = structuredClone(MODEL_PACK_MANIFEST);
  licenceManifest.packs[0].license.licenseUrl =
    'https://review-user:review-secret@example.invalid/licence';

  const licenceResult = validateModelPackManifest(licenceManifest);
  assert.ok(licenceResult.errors.includes(
    'packs[0].license.licenseUrl must not contain embedded credentials.',
  ));
});
