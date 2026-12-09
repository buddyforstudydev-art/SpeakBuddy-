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


const componentSources = {
  appText: readFileSync(new URL('../src/components/AppText.tsx', import.meta.url), 'utf8'),
  primaryButton: readFileSync(new URL('../src/components/PrimaryButton.tsx', import.meta.url), 'utf8'),
  optionCard: readFileSync(new URL('../src/components/OptionCard.tsx', import.meta.url), 'utf8'),
  progressBar: readFileSync(new URL('../src/components/ProgressBar.tsx', import.meta.url), 'utf8'),
  statePanel: readFileSync(new URL('../src/components/StatePanel.tsx', import.meta.url), 'utf8'),
  screen: readFileSync(new URL('../src/components/Screen.tsx', import.meta.url), 'utf8'),
  tabs: readFileSync(new URL('../app/(tabs)/_layout.tsx', import.meta.url), 'utf8'),
  reminders: readFileSync(new URL('../app/reminders.tsx', import.meta.url), 'utf8'),
};

const tokenSource = readFileSync(new URL('../src/design-system/tokens.ts', import.meta.url), 'utf8');
const tokenModule = { exports: {} };
const tokenCompiled = ts.transpileModule(tokenSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
runInNewContext(tokenCompiled.outputText, { exports: tokenModule.exports, module: tokenModule });
const { buttonSizes } = tokenModule.exports;

test('shared text component keeps scalable text and semantic heading roles', () => {
  assert.ok(componentSources.appText.includes('maxFontSizeMultiplier={2}'));
  assert.match(componentSources.appText, /accessibilityRole={resolvedRole}/);
  assert.match(componentSources.appText, /resolveTextAccessibilityRole\(variant, accessibilityRole\)/);
});

test('shared action button exposes its name, role, disabled and busy states', () => {
  assert.match(componentSources.primaryButton, /accessibilityRole="button"/);
  assert.match(componentSources.primaryButton, /accessibilityLabel={accessibilityLabel \?\? label}/);
  assert.match(componentSources.primaryButton, /disabled: unavailable/);
  assert.match(componentSources.primaryButton, /busy: loading/);
  for (const [name, metrics] of Object.entries(buttonSizes)) {
    assert.ok(metrics.minHeight >= 48, name + ' button target is below 48dp');
  }
});

test('choice cards expose radio semantics and selection state while hiding decorative indicators', () => {
  assert.match(componentSources.optionCard, /accessibilityRole="radio"/);
  assert.match(componentSources.optionCard, /accessibilityLabel=\{description \? \x60\$\{label\}\. \$\{description\}\x60 : label\}/);
  assert.match(componentSources.optionCard, /aria-checked=\{selected\}/);
  assert.match(componentSources.optionCard, /accessibilityState=\{\{ checked: selected, selected, disabled \}\}/);
  assert.match(componentSources.optionCard, /accessibilityElementsHidden/);
  assert.match(componentSources.optionCard, /importantForAccessibility="no-hide-descendants"/);
});

test('daily reminder switch exposes checked state to web and native assistive technology', () => {
  assert.match(componentSources.reminders, /accessibilityRole="switch"/);
  assert.match(componentSources.reminders, /aria-checked=\{active\}/);
  assert.match(componentSources.reminders, /accessibilityState=\{\{ checked: active, disabled: busy \|\| !snapshot\.supported \}\}/);
});

test('progress indicator exposes a bounded, labelled progress value', () => {
  assert.match(componentSources.progressBar, /accessibilityRole="progressbar"/);
  assert.match(componentSources.progressBar, /accessibilityLabel={label}/);
  assert.match(componentSources.progressBar, /min: 0, max: 100, now: percentage/);
  assert.match(componentSources.progressBar, /Math\.min\(100, Math\.max\(0, Math\.round\(value\)\)\)/);
});

test('loading and error panels expose busy and live announcement semantics', () => {
  assert.match(componentSources.statePanel, /accessibilityLiveRegion={accessibility\.liveRegion}/);
  assert.match(componentSources.statePanel, /accessibilityState=\{\{ busy: accessibility\.busy \}\}/);
  assert.match(componentSources.statePanel, /accessibilityLabel=\{\x60\$\{title\}\. \$\{description\}\x60\}/);
});

test('scrollable screen layout preserves keyboard inset adjustment', () => {
  assert.match(componentSources.screen, /automaticallyAdjustKeyboardInsets/);
  assert.match(componentSources.screen, /<ScrollView/);
});

test('all five learner tabs have explicit assistive-technology labels', () => {
  const expected = [
    ['learn', 'Learn home'],
    ['practice', 'Practice and speaking'],
    ['words', 'Vocabulary and review'],
    ['progress', 'Learning progress'],
    ['me', 'Profile and settings'],
  ];
  for (const [route, label] of expected) {
    assert.ok(
      componentSources.tabs.includes(`<Tabs.Screen name="${route}" options={{ title: '${route === 'me' ? 'Me' : route[0].toUpperCase() + route.slice(1)}', tabBarAccessibilityLabel: '${label}' }} />`),
      route + ' tab is missing its explicit accessibility label',
    );
  }
});


const dialogWebSource = readFileSync(new URL('../src/components/AppDialog.web.tsx', import.meta.url), 'utf8');
const bottomSheetWebSource = readFileSync(new URL('../src/components/AppBottomSheet.web.tsx', import.meta.url), 'utf8');
const globalCss = readFileSync(new URL('../global.css', import.meta.url), 'utf8');

test('web confirmation dialogs trap keyboard focus, close on Escape and restore the prior focus target', () => {
  assert.match(dialogWebSource, /document\.addEventListener\('keydown'/);
  assert.match(dialogWebSource, /event\.key === 'Escape'/);
  assert.match(dialogWebSource, /event\.key !== 'Tab'/);
  assert.match(dialogWebSource, /event\.shiftKey/);
  assert.match(dialogWebSource, /previousFocus\?\.isConnected/);
  assert.match(dialogWebSource, /aria-modal=\{true\}/);
  assert.match(dialogWebSource, /role="dialog"/);
});

test('web bottom sheets retain keyboard focus trap and focus restoration contracts', () => {
  assert.match(bottomSheetWebSource, /document\.addEventListener\('keydown'/);
  assert.match(bottomSheetWebSource, /event\.key === 'Escape'/);
  assert.match(bottomSheetWebSource, /event\.shiftKey/);
  assert.match(bottomSheetWebSource, /previousFocus\?\.isConnected/);
});

test('web controls show a theme-aware visible keyboard focus indicator', () => {
  assert.match(globalCss, /:focus-visible/);
  assert.match(globalCss, /outline:\s*3px solid/);
  assert.match(globalCss, /outline-offset:\s*3px/);
  assert.match(globalCss, /\.dark\s*\{/);
});


test('selected radio indicator uses the active theme background token for sufficient non-text contrast', () => {
  assert.match(componentSources.optionCard, /backgroundColor: colors\.background/);
  assert.doesNotMatch(componentSources.optionCard, /backgroundColor: '#0A0C12'/);
});
