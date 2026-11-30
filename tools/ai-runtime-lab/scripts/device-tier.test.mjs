import test from 'node:test';
import assert from 'node:assert/strict';

import { classifyRamTier, formatBytes } from '../src/device-tier.mjs';

const GIB = 1024 ** 3;

test('classifies devices with 4 GiB RAM as Tier L', () => {
  assert.equal(classifyRamTier(4 * GIB), 'Tier L');
});

test('classifies 6 GiB devices as Tier M candidate', () => {
  assert.equal(classifyRamTier(6 * GIB), 'Tier M candidate');
});

test('classifies devices with 8 GiB RAM as Tier H', () => {
  assert.equal(classifyRamTier(8 * GIB), 'Tier H');
});

test('does not invent a tier for gaps or invalid RAM values', () => {
  assert.equal(classifyRamTier(4.5 * GIB), 'Unclassified');
  assert.equal(classifyRamTier(0), 'Unclassified');
  assert.equal(classifyRamTier(Number.NaN), 'Unclassified');
  assert.equal(classifyRamTier(Number.POSITIVE_INFINITY), 'Unclassified');
});

test('formats storage and memory values without changing the source value', () => {
  assert.equal(formatBytes(GIB), '1.0 GB');
  assert.equal(formatBytes(512 * 1024 ** 2), '512 MB');
  assert.equal(formatBytes(-1), 'Unavailable');
});
