import test from 'node:test';
import assert from 'node:assert/strict';

import { MODEL_PACK_MANIFEST } from '../src/model-pack-manifest.mjs';
import {
  getModelPackReadiness,
  requireInstallableModelPack,
} from '../src/model-pack-readiness.mjs';

test('every currently selected model pack is blocked until artifact and licence decisions are complete', () => {
  for (const pack of MODEL_PACK_MANIFEST.packs) {
    const readiness = getModelPackReadiness(pack.id);

    assert.equal(readiness.canInstall, false, pack.id);
    assert.equal(readiness.artifact, null);
    assert.ok(readiness.blockers.some((item) => item.includes('licence')));
    assert.ok(readiness.blockers.some((item) => item.includes('Exact artifact version')));
  }
});

test('unknown pack IDs are reported as unavailable', () => {
  const readiness = getModelPackReadiness('missing-model');
  assert.equal(readiness.canInstall, false);
  assert.ok(readiness.blockers[0].includes('Unknown model pack'));
});

test('a pinned artifact is installable only after explicit redistribution approval', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  const pack = manifest.packs[0];

  pack.artifact = {
    modelVersion: '1.0.0',
    fileName: 'silero-vad.onnx',
    sizeBytes: 1024,
    sha256: 'a'.repeat(64),
    downloadUrl: 'https://example.invalid/silero-vad.onnx',
  };

  let readiness = getModelPackReadiness(pack.id, manifest);
  assert.equal(readiness.canInstall, false);
  assert.ok(readiness.blockers.some((item) => item.includes('licence')));

  pack.license = {
    declaredSpdx: 'MIT',
    licenseUrl: null,
    redistributionAllowed: true,
    reviewStatus: 'approved',
  };

  readiness = getModelPackReadiness(pack.id, manifest);
  assert.equal(readiness.canInstall, true);
  assert.deepEqual(readiness.blockers, []);
  assert.deepEqual(readiness.artifact, {
    modelVersion: '1.0.0',
    fileName: 'silero-vad.onnx',
    sizeBytes: 1024,
    sha256: 'a'.repeat(64),
    downloadUrl: 'https://example.invalid/silero-vad.onnx',
  });
});

test('the throwing install API refuses an unapproved or incomplete model pack', () => {
  assert.throws(
    () => requireInstallableModelPack('silero-vad'),
    /is not installable/,
  );
});

test('readiness refuses an invalid manifest rather than bypassing validation', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  manifest.packs[0].artifact.fileName = '../outside/model.onnx';

  const readiness = getModelPackReadiness('silero-vad', manifest);
  assert.equal(readiness.canInstall, false);
  assert.ok(readiness.blockers.includes('The model-pack manifest is invalid.'));
});


test('readiness rejects credential-bearing URLs before exposing an install action', () => {
  const manifest = structuredClone(MODEL_PACK_MANIFEST);
  const pack = manifest.packs[0];

  pack.artifact = {
    modelVersion: '1.0.0',
    fileName: 'silero-vad.onnx',
    sizeBytes: 1024,
    sha256: 'a'.repeat(64),
    downloadUrl: 'https://model-user:model-secret@example.invalid/silero-vad.onnx',
  };
  pack.license = {
    declaredSpdx: 'MIT',
    licenseUrl: null,
    redistributionAllowed: true,
    reviewStatus: 'approved',
  };

  const readiness = getModelPackReadiness(pack.id, manifest);
  assert.equal(readiness.canInstall, false);
  assert.equal(readiness.artifact, null);
  assert.ok(readiness.blockers.includes('The model-pack manifest is invalid.'));
  assert.ok(readiness.blockers.some((item) =>
    item.includes('artifact.downloadUrl must not contain embedded credentials.'),
  ));
});
