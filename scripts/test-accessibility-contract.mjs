import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/design-system/accessibility.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });

const { resolveTextAccessibilityRole, resolvePanelAccessibility } = moduleContext.exports;

test('display and heading text variants announce heading semantics by default', () => {
  for (const variant of ['display', 'h1', 'h2', 'h3']) {
    assert.equal(resolveTextAccessibilityRole(variant), 'header');
  }
  assert.equal(resolveTextAccessibilityRole('body'), undefined);
  assert.equal(resolveTextAccessibilityRole('bodySmall'), undefined);
});

test('explicit semantic role overrides the heading default', () => {
  assert.equal(resolveTextAccessibilityRole('h1', 'text'), 'text');
  assert.equal(resolveTextAccessibilityRole('body', 'header'), 'header');
});

test('loading and error panels announce the correct live and busy states', () => {
  assert.equal(JSON.stringify(resolvePanelAccessibility('loading')), JSON.stringify({
    role: 'summary', liveRegion: 'polite', busy: true,
  }));
  assert.equal(JSON.stringify(resolvePanelAccessibility('error')), JSON.stringify({
    role: 'alert', liveRegion: 'assertive', busy: false,
  }));
  assert.equal(resolvePanelAccessibility('empty').liveRegion, 'polite');
});
