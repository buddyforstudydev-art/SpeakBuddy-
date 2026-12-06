import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const tailwind = require('../tailwind.config.js');
const rootLayout = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
const metroConfig = readFileSync(new URL('../metro.config.js', import.meta.url), 'utf8');

test('NativeWind uses class-based dark mode for web color-scheme overrides', () => {
  assert.equal(tailwind.darkMode, 'class');
  assert.equal(tailwind.presets.includes(require('nativewind/preset')), true);
});

test('NativeWind global stylesheet is loaded by the Expo Router root layout', () => {
  assert.match(rootLayout, /import\s+['"]\.\.\/global\.css['"]/);
});

test('Metro compiles the app stylesheet through NativeWind', () => {
  assert.match(metroConfig, /withNativeWind\(config,\s*\{\s*input:\s*["']\.\/global\.css["']/);
});
