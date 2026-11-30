import test from 'node:test';
import assert from 'node:assert/strict';

import {
  applyAssetIntegrityResult,
  createUnverifiedAssetRecord,
  isAssetLoadable,
  verifyAssetIntegrity,
} from '../src/asset-registry.mjs';

const HASH = 'a'.repeat(64);

function makeRecord() {
  return createUnverifiedAssetRecord({
    packId: 'test-model',
    modelVersion: '1.0.0',
    fileName: 'test-model.bin',
    fileUri: 'file:///models/test-model.bin',
    expectedSha256: HASH,
    expectedSizeBytes: 4096,
  });
}

test('new local assets are not loadable before integrity verification', () => {
  const record = makeRecord();
  assert.equal(record.state, 'downloaded-unverified');
  assert.equal(isAssetLoadable(record), false);
});

test('matching SHA-256 and byte size marks the asset verified and loadable', () => {
  const record = makeRecord();
  const verified = applyAssetIntegrityResult(record, {
    sha256: HASH.toUpperCase(),
    sizeBytes: 4096,
  });

  assert.equal(verified.state, 'verified');
  assert.equal(verified.actualSha256, HASH);
  assert.equal(verified.failureReason, null);
  assert.equal(isAssetLoadable(verified), true);
});

test('SHA-256 mismatch marks the asset failed and blocks loading', () => {
  const result = verifyAssetIntegrity(makeRecord(), {
    sha256: 'b'.repeat(64),
    sizeBytes: 4096,
  });

  assert.deepEqual(result, { verified: false, reason: 'SHA-256 mismatch.' });
});

test('byte-size mismatch marks the asset failed and blocks loading', () => {
  const verified = applyAssetIntegrityResult(makeRecord(), {
    sha256: HASH,
    sizeBytes: 4095,
  });

  assert.equal(verified.state, 'failed');
  assert.equal(verified.failureReason, 'File size mismatch.');
  assert.equal(isAssetLoadable(verified), false);
});

test('invalid digest, size and non-private URI are rejected at record creation', () => {
  for (const fileUri of [
    'https://example.invalid/model.bin',
    'content://example.invalid/model.bin',
  ]) {
    assert.throws(() => createUnverifiedAssetRecord({
      packId: 'test-model',
      modelVersion: '1.0.0',
      fileName: 'model.bin',
      fileUri,
      expectedSha256: HASH,
      expectedSizeBytes: 100,
    }), /app-private file:\/\//);
  }

  assert.throws(() => createUnverifiedAssetRecord({
    packId: 'test-model',
    modelVersion: '1.0.0',
    fileName: 'model.bin',
    fileUri: 'file:///model.bin',
    expectedSha256: 'bad-hash',
    expectedSizeBytes: 100,
  }), /valid SHA-256/);

  assert.throws(() => createUnverifiedAssetRecord({
    packId: 'test-model',
    modelVersion: '1.0.0',
    fileName: 'model.bin',
    fileUri: 'file:///model.bin',
    expectedSha256: HASH,
    expectedSizeBytes: 0,
  }), /positive safe integer/);
});
