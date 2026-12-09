import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/design-system/tokens.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, {
  exports: moduleContext.exports,
  module: moduleContext,
});

const { colors, typography, fontWeights, buttonSizes, cardSurfaces } = moduleContext.exports;

test('every typography variant has one centralized font weight', () => {
  assert.deepEqual(Object.keys(fontWeights).sort(), Object.keys(typography).sort());
  for (const variant of Object.keys(typography)) {
    assert.ok(['400', '500', '600', '700'].includes(fontWeights[variant]));
    assert.ok(typography[variant].fontSize > 0);
    assert.ok(typography[variant].lineHeight >= typography[variant].fontSize);
  }
});

test('all button sizes preserve a minimum accessible interaction height', () => {
  assert.deepEqual(Object.keys(buttonSizes).sort(), ['compact', 'large', 'medium']);
  for (const metrics of Object.values(buttonSizes)) {
    assert.ok(metrics.minHeight >= 48);
    assert.ok(metrics.paddingHorizontal >= 12);
  }
  assert.equal(buttonSizes.medium.minHeight, 52);
  assert.equal(buttonSizes.large.minHeight, 56);
  assert.equal(buttonSizes.compact.minHeight, 48);
});

test('card surfaces resolve to semantic palette tokens in both themes', () => {
  assert.deepEqual(Object.keys(cardSurfaces).sort(), ['default', 'raised', 'soft']);
  assert.equal(cardSurfaces.default.background, 'glass');
  assert.equal(cardSurfaces.raised.background, 'raised');
  assert.equal(cardSurfaces.soft.background, 'glassStrong');

  for (const palette of Object.values(colors)) {
    for (const surface of Object.values(cardSurfaces)) {
      assert.ok(Object.hasOwn(palette, surface.background));
      assert.ok(Object.hasOwn(palette, surface.border));
      assert.ok(surface.elevation === 'flat' || surface.elevation === 'raised');
    }
  }
});


test('dark and light palettes expose the same semantic colour tokens', () => {
  assert.deepEqual(Object.keys(colors.dark).sort(), Object.keys(colors.light).sort());
  for (const [themeName, palette] of Object.entries(colors)) {
    for (const [token, value] of Object.entries(palette)) {
      assert.ok(/^#[0-9a-f]{6}$/i.test(value) || /^rgba?\(/i.test(value), themeName + '.' + token + ' must be a supported CSS color token');
    }
    assert.ok(palette.dangerText, themeName + ' must define destructive-action label contrast');
  }
});

const sharedButtonSource = readFileSync(new URL('../src/components/PrimaryButton.tsx', import.meta.url), 'utf8');
const sectionHeaderSource = readFileSync(new URL('../src/components/SectionHeader.tsx', import.meta.url), 'utf8');

test('shared action components use semantic foreground and radius tokens', () => {
  assert.match(sharedButtonSource, /textColor:\s*colors\.onAccent/);
  assert.doesNotMatch(sharedButtonSource, /textColor:\s*['"]#0A0C12['"]/);
  assert.match(sectionHeaderSource, /import \{ radius, spacing \} from ['"]@\/design-system\/tokens['"]/);
  assert.match(sectionHeaderSource, /borderRadius:\s*radius\.sm/);
  assert.doesNotMatch(sectionHeaderSource, /borderRadius:\s*12/);
});
