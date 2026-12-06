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
  const module = { exports: {} };
  runInNewContext(compiled.outputText, { exports: module.exports, module });
  return module.exports;
}

const layout = loadTypeScriptModule('../src/design-system/responsiveLayout.ts');
const tabs = readFileSync(new URL('../app/(tabs)/_layout.tsx', import.meta.url), 'utf8');
const screen = readFileSync(new URL('../src/components/Screen.tsx', import.meta.url), 'utf8');
const words = readFileSync(new URL('../app/(tabs)/words.tsx', import.meta.url), 'utf8');
const config = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));

test('phones retain bottom navigation and compact labels', () => {
  const narrow = layout.resolveResponsiveNavigation(360);
  assert.equal(narrow.position, 'bottom');
  assert.equal(narrow.variant, 'uikit');
  assert.equal(narrow.labelPosition, 'below-icon');
  const thresholdBelow = layout.resolveResponsiveNavigation(767);
  assert.equal(thresholdBelow.position, 'bottom');
});

test('tablets and expanded foldable windows use a left navigation rail', () => {
  for (const width of [768, 1024, 1440]) {
    const result = layout.resolveResponsiveNavigation(width);
    assert.equal(result.position, 'left');
    assert.equal(result.variant, 'material');
    assert.equal(result.labelPosition, 'beside-icon');
  }
});

test('responsive layout safely falls back for invalid width values', () => {
  assert.equal(layout.resolveResponsiveNavigation(Number.NaN).position, 'bottom');
  assert.equal(layout.resolveResponsiveNavigation(Number.POSITIVE_INFINITY).position, 'bottom');
});

test('phone content uses compact gutters and wide screens use generous gutters', () => {
  assert.equal(layout.resolveResponsiveScreenLayout(360).horizontalPadding, 20);
  assert.equal(layout.resolveResponsiveScreenLayout(767).horizontalPadding, 20);
  assert.equal(layout.resolveResponsiveScreenLayout(768).horizontalPadding, 32);
  assert.equal(layout.resolveResponsiveScreenLayout(1024).horizontalPadding, 32);
  assert.equal(layout.resolveResponsiveScreenLayout(1440).maxWidth, 960);
});

test('tab shell applies dynamic position as window dimensions change', () => {
  assert.match(tabs, /useWindowDimensions/);
  assert.match(tabs, /resolveResponsiveNavigation\(width\)/);
  assert.match(tabs, /tabBarPosition: navigationLayout\.position/);
  assert.match(tabs, /tabBarVariant: navigationLayout\.variant/);
  assert.match(tabs, /tabBarLabelPosition: navigationLayout\.labelPosition/);
  assert.match(tabs, /width: 216/);
});

test('shared screen constrains reading width and adapts content gutters', () => {
  assert.match(screen, /useWindowDimensions/);
  assert.match(screen, /resolveResponsiveScreenLayout\(width\)/);
  assert.match(screen, /maxWidth: responsiveLayout\.maxWidth/);
  assert.match(screen, /paddingHorizontal: responsiveLayout\.horizontalPadding/);
  assert.match(screen, /width: '100%'/);
});

test('Android orientation supports landscape windows and foldable postures', () => {
  assert.equal(config.expo.orientation, 'default');
});

test('vocabulary switches to a real list/detail workspace only at wide tablet widths', () => {
  assert.equal(layout.shouldUseWordsMasterDetail(1023), false);
  assert.equal(layout.shouldUseWordsMasterDetail(1024), true);
  assert.equal(layout.shouldUseWordsMasterDetail(1280), true);
  assert.equal(layout.shouldUseWordsMasterDetail(Number.NaN), false);
  assert.match(words, /useWindowDimensions/);
  assert.match(words, /shouldUseWordsMasterDetail\(width\)/);
  assert.match(words, /masterDetail/);
  assert.match(words, /Selected word/);
  assert.match(words, /Open full word detail/);
  assert.ok(words.includes("router.push(`/word/${entry.id}`)"));
  assert.ok(words.includes("router.push(`/word/${selectedWord.id}`)"));
});
