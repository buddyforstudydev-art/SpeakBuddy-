import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function loadTypeScriptModule(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const context = { exports: {} };
  runInNewContext(compiled.outputText, { exports: context.exports, module: context });
  return context.exports;
}

const { resolveScreenPadding } = loadTypeScriptModule('../src/design-system/layout.ts');
const screenSource = readFileSync(new URL('../src/components/Screen.tsx', import.meta.url), 'utf8');
const textSource = readFileSync(new URL('../src/components/AppText.tsx', import.meta.url), 'utf8');
const buttonSource = readFileSync(new URL('../src/components/PrimaryButton.tsx', import.meta.url), 'utf8');
const { buttonSizes } = loadTypeScriptModule('../src/design-system/tokens.ts');
const optionSource = readFileSync(new URL('../src/components/OptionCard.tsx', import.meta.url), 'utf8');
const sectionSource = readFileSync(new URL('../src/components/SectionHeader.tsx', import.meta.url), 'utf8');

test('screen padding preserves top and bottom system safe areas', () => {
  const defaultInsets = resolveScreenPadding(0, 0, 12, 32);
  assert.equal(defaultInsets.paddingTop, 12);
  assert.equal(defaultInsets.paddingBottom, 32);

  const largeTopInset = resolveScreenPadding(36, 0, 12, 32);
  assert.equal(largeTopInset.paddingTop, 36);
  assert.equal(largeTopInset.paddingBottom, 32);

  const largeBottomInset = resolveScreenPadding(0, 48, 12, 32);
  assert.equal(largeBottomInset.paddingTop, 12);
  assert.equal(largeBottomInset.paddingBottom, 48);

  const invalidInsets = resolveScreenPadding(Number.NaN, -5, 12, 32);
  assert.equal(invalidInsets.paddingTop, 12);
  assert.equal(invalidInsets.paddingBottom, 32);
});

test('shared screen supports safe-area, keyboard and persistent tap behaviour', () => {
  assert.match(screenSource, /resolveScreenPadding\(insets\.top, insets\.bottom/);
  assert.match(screenSource, /automaticallyAdjustKeyboardInsets/);
  assert.match(screenSource, /keyboardShouldPersistTaps/);
  assert.match(screenSource, /screenPadding\.paddingBottom/);
});

test('shared text component respects larger system text scaling', () => {
  assert.match(textSource, /maxFontSizeMultiplier=\{2\}/);
});

test('shared primary and choice controls expose accessible semantics and practical targets', () => {
  assert.match(buttonSource, /accessibilityRole="button"/);
  assert.match(buttonSource, /busy: loading/);
  assert.match(buttonSource, /minHeight: metrics\.minHeight/);
  assert.equal(buttonSizes.medium.minHeight, 52);
  assert.ok(buttonSizes.large.minHeight >= 48);
  assert.ok(buttonSizes.compact.minHeight >= 48);
  assert.match(optionSource, /accessibilityRole="radio"/);
  assert.match(optionSource, /accessibilityState=\{\{ selected, disabled \}\}/);
  assert.match(optionSource, /minHeight: 64/);
  assert.match(sectionSource, /minHeight: 44/);
  assert.match(sectionSource, /minWidth: 44/);
});
