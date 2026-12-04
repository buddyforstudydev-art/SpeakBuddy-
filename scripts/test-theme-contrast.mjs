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

test('light theme semantic text colours meet WCAG AA against the app background', () => {
  const background = colors.light.background;
  for (const key of ['text', 'secondary', 'tertiary', 'gold', 'violet', 'success', 'warning', 'error', 'info']) {
    const ratio = contrastRatio(colors.light[key], background);
    assert.ok(
      meetsWcagAaTextContrast(colors.light[key], background),
      `light.${key} contrast is ${ratio.toFixed(2)}:1; expected at least 4.5:1`,
    );
  }
});

test('dark theme semantic text colours meet WCAG AA against the app background', () => {
  const background = colors.dark.background;
  for (const key of ['text', 'secondary', 'tertiary', 'gold', 'violet', 'success', 'warning', 'error', 'info']) {
    const ratio = contrastRatio(colors.dark[key], background);
    assert.ok(
      meetsWcagAaTextContrast(colors.dark[key], background),
      `dark.${key} contrast is ${ratio.toFixed(2)}:1; expected at least 4.5:1`,
    );
  }
});

test('primary button surface preserves readable dark foreground text in both themes', () => {
  for (const theme of [colors.light, colors.dark]) {
    assert.ok(
      meetsWcagAaTextContrast('#0A0C12', theme.goldSurface),
      `primary button label contrast is ${contrastRatio('#0A0C12', theme.goldSurface).toFixed(2)}:1`,
    );
  }
});
