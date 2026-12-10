import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  assertValidAssetInstallRow,
  isExpectedModelPackFileUri,
  validateAssetInstallRow,
} from '../src/asset-install-record-validation.mjs';

const modelRoot = 'file:///data/user/0/com.example.runtime/files/model-packs/';
const validRow = () => ({
  pack_id: 'silero-vad',
  model_version: '1.0.0',
  file_name: 'silero-vad.onnx',
  file_uri: modelRoot + 'silero-vad/silero-vad.onnx',
  expected_sha256: 'a'.repeat(64),
  expected_size_bytes: 4096,
  actual_sha256: 'a'.repeat(64),
  actual_size_bytes: 4096,
  state: 'verified',
  failure_reason: null,
  created_at_epoch_ms: 100,
  updated_at_epoch_ms: 200,
});

test('accepts a structurally valid, integrity-consistent verified asset row', () => {
  assert.deepEqual(validateAssetInstallRow(validRow()), { valid: true, errors: [] });
  assert.doesNotThrow(() => assertValidAssetInstallRow(validRow()));
});

test('rejects unknown, missing and incorrectly typed persisted fields', () => {
  const extra = { ...validRow(), downloaded_by: 'unexpected' };
  const missing = { ...validRow() };
  delete missing.file_uri;
  const wrongType = { ...validRow(), expected_size_bytes: '4096' };

  for (const row of [extra, missing, wrongType]) {
    assert.equal(validateAssetInstallRow(row).valid, false);
    assert.throws(() => assertValidAssetInstallRow(row), /invalid or unsafe record/);
  }
});

test('rejects unsafe identifiers, filenames, hashes, state values and timestamps', () => {
  const invalidRows = [
    { ...validRow(), pack_id: '../outside' },
    { ...validRow(), file_name: '../model.onnx' },
    { ...validRow(), expected_sha256: 'not-a-digest' },
    { ...validRow(), state: 'loaded' },
    { ...validRow(), created_at_epoch_ms: -1 },
    { ...validRow(), updated_at_epoch_ms: 99 },
  ];
  for (const row of invalidRows) assert.equal(validateAssetInstallRow(row).valid, false);
});

test('requires the measured digest and size to be paired and verified rows to match manifest values', () => {
  assert.equal(validateAssetInstallRow({
    ...validRow(),
    actual_sha256: null,
  }).valid, false);

  assert.equal(validateAssetInstallRow({
    ...validRow(),
    actual_sha256: 'b'.repeat(64),
  }).valid, false);

  assert.equal(validateAssetInstallRow({
    ...validRow(),
    actual_size_bytes: 4095,
  }).valid, false);
});

test('requires safe failure reasons only for failed rows', () => {
  assert.equal(validateAssetInstallRow({
    ...validRow(),
    state: 'failed',
    failure_reason: null,
  }).valid, false);

  assert.equal(validateAssetInstallRow({
    ...validRow(),
    state: 'verified',
    failure_reason: 'unexpected failure',
  }).valid, false);

  assert.equal(validateAssetInstallRow({
    ...validRow(),
    state: 'failed',
    failure_reason: 'Integrity mismatch.',
  }).valid, true);
});

test('rejects registry file URIs with traversal, encoded separators, alternate hosts, query or wrong pack paths', () => {
  const invalidUris = [
    'file:///data/user/0/com.example.runtime/files/model-packs/../secrets.bin',
    'file:///data/user/0/com.example.runtime/files/model-packs/%2e%2e/secrets.bin',
    'file:///data/user/0/com.example.runtime/files/model-packs/silero-vad/folder%2Fmodel.onnx',
    'file://localhost/data/user/0/com.example.runtime/files/model-packs/silero-vad/silero-vad.onnx',
    modelRoot + 'silero-vad/silero-vad.onnx?download=1',
    modelRoot + 'different-pack/silero-vad.onnx',
  ];

  for (const file_uri of invalidUris) {
    assert.equal(validateAssetInstallRow({ ...validRow(), file_uri }).valid, false, file_uri);
  }
});

test('validates removal paths against the exact current model directory and filename', () => {
  const valid = modelRoot + 'silero-vad/silero-vad.onnx';
  assert.equal(isExpectedModelPackFileUri(valid, modelRoot, 'silero-vad', 'silero-vad.onnx'), true);
  assert.equal(isExpectedModelPackFileUri(
    modelRoot + 'other/silero-vad.onnx', modelRoot, 'silero-vad', 'silero-vad.onnx',
  ), false);
  assert.equal(isExpectedModelPackFileUri(
    'file:///data/user/0/com.example.runtime/files/model-packs/../silero-vad/silero-vad.onnx',
    modelRoot, 'silero-vad', 'silero-vad.onnx',
  ), false);
});

test('SQLite reads and removal use strict row and canonical file-location guards', () => {
  const database = readFileSync(new URL('../src/asset-registry-database.ts', import.meta.url), 'utf8');
  const installer = readFileSync(new URL('../src/model-pack-installer.ts', import.meta.url), 'utf8');

  assert.match(database, /function assertInstallRow\(row: AssetInstallRow\)/);
  assert.match(database, /assertValidAssetInstallRow\(row\)/);
  assert.match(database, /isExpectedModelPackFileUri\(row\.file_uri/);
  assert.match(database, /assertInstallRow\(row\)/);
  assert.match(installer, /isExpectedModelPackFileUri\(record\.fileUri/);
  assert.match(installer, /new File\(modelDirectory, record\.fileName \+ '\.part'\)/);
});
