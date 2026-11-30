import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ASSET_INSTALL_STATES,
  assertAssetInstallTransition,
  canTransitionAssetInstallState,
} from '../src/asset-install-state.mjs';

test('declares the complete model asset lifecycle', () => {
  assert.deepEqual(ASSET_INSTALL_STATES, [
    'planned',
    'downloading',
    'downloaded-unverified',
    'verified',
    'failed',
    'removing',
  ]);
});

test('allows only forward install, verify, retry and removal transitions', () => {
  const allowed = [
    ['planned', 'downloading'],
    ['planned', 'failed'],
    ['planned', 'removing'],
    ['downloading', 'downloaded-unverified'],
    ['downloading', 'failed'],
    ['downloading', 'removing'],
    ['downloaded-unverified', 'verified'],
    ['downloaded-unverified', 'failed'],
    ['downloaded-unverified', 'removing'],
    ['verified', 'failed'],
    ['verified', 'removing'],
    ['failed', 'planned'],
    ['failed', 'removing'],
    ['removing', 'failed'],
  ];

  for (const [from, to] of allowed) {
    assert.equal(canTransitionAssetInstallState(from, to), true, from + ' -> ' + to);
    assert.doesNotThrow(() => assertAssetInstallTransition(from, to));
  }
});

test('rejects skipped verification, reverse progress and invalid states', () => {
  const rejected = [
    ['planned', 'verified'],
    ['downloading', 'verified'],
    ['downloaded-unverified', 'downloading'],
    ['verified', 'downloading'],
    ['failed', 'verified'],
    ['removing', 'verified'],
    ['removing', 'planned'],
    ['unknown', 'failed'],
  ];

  for (const [from, to] of rejected) {
    assert.equal(canTransitionAssetInstallState(from, to), false, from + ' -> ' + to);
    assert.throws(() => assertAssetInstallTransition(from, to), /Invalid model asset state transition/);
  }
});
