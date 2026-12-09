import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function loadTypeScriptModule(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const context = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: context.exports,
    module: context,
  });
  return context.exports;
}

const { colors } = loadTypeScriptModule('../src/design-system/tokens.ts');
const { contrastRatio, meetsWcagAaTextContrast } = loadTypeScriptModule('../src/design-system/contrast.ts');

const semanticTextColours = [
  'text',
  'secondary',
  'tertiary',
  'gold',
  'violet',
  'success',
  'warning',
  'error',
  'info',
];

const surfaces = {
  dark: {
    background: colors.dark.background,
    raised: colors.dark.raised,
    glass: '#1A1C21',
    glassStrong: '#23252B',
  },
  light: {
    background: colors.light.background,
    raised: colors.light.raised,
    glass: '#F0EDEA',
    glassStrong: '#E9E6E0',
  },
};

test('light theme semantic text colours meet WCAG AA on base and composited card surfaces', () => {
  for (const [surfaceName, background] of Object.entries(surfaces.light)) {
    for (const key of semanticTextColours) {
      const ratio = contrastRatio(colors.light[key], background);
      assert.ok(
        meetsWcagAaTextContrast(colors.light[key], background),
        `light.${key} on ${surfaceName} is ${ratio.toFixed(2)}:1; expected at least 4.5:1`,
      );
    }
  }
});

test('nested card accent text colours meet WCAG AA on the observed scenario-card surface', () => {
  const background = '#DFDCD8';
  for (const key of ['gold', 'tertiary', 'violet', 'success']) {
    const ratio = contrastRatio(colors.light[key], background);
    assert.ok(
      meetsWcagAaTextContrast(colors.light[key], background),
      `light.${key} on privacy nested card is ${ratio.toFixed(2)}:1; expected at least 4.5:1`,
    );
  }
});

test('dark theme semantic text colours meet WCAG AA on base and composited card surfaces', () => {
  for (const [surfaceName, background] of Object.entries(surfaces.dark)) {
    for (const key of semanticTextColours) {
      const ratio = contrastRatio(colors.dark[key], background);
      assert.ok(
        meetsWcagAaTextContrast(colors.dark[key], background),
        `dark.${key} on ${surfaceName} is ${ratio.toFixed(2)}:1; expected at least 4.5:1`,
      );
    }
  }
});

test('primary button label contrast meets WCAG AA in both themes', () => {
  for (const [themeName, theme] of Object.entries(colors)) {
    const ratio = contrastRatio(theme.onAccent, theme.goldSurface);
    assert.ok(
      meetsWcagAaTextContrast(theme.onAccent, theme.goldSurface),
      `${themeName} primary button label is ${ratio.toFixed(2)}:1; expected at least 4.5:1`,
    );
  }
});


test('danger action label contrast meets WCAG AA in both themes', () => {
  for (const [themeName, theme] of Object.entries(colors)) {
    const ratio = contrastRatio(theme.dangerText, theme.error);
    assert.ok(
      meetsWcagAaTextContrast(theme.dangerText, theme.error),
      themeName + ' danger button label is ' + ratio.toFixed(2) + ':1; expected at least 4.5:1',
    );
  }
});

test('keyboard focus ring meets non-text contrast in both themes', () => {
  const focusRings = { dark: '#5BB8FF', light: '#1A68A9' };
  for (const [themeName, theme] of Object.entries(colors)) {
    const ratio = contrastRatio(focusRings[themeName], theme.background);
    assert.ok(
      ratio >= 3,
      themeName + ' focus ring is ' + ratio.toFixed(2) + ':1; expected at least 3:1',
    );
  }
});


test('selected radio indicator colour meets non-text contrast in both themes', () => {
  for (const [themeName, theme] of Object.entries(colors)) {
    const ratio = contrastRatio(theme.background, theme.gold);
    assert.ok(
      ratio >= 3,
      themeName + ' selected radio indicator is ' + ratio.toFixed(2) + ':1; expected at least 3:1',
    );
  }
});
