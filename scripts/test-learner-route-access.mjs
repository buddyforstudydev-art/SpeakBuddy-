import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const routeAccessSource = readFileSync(new URL('../src/navigation/learnerRouteAccess.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(routeAccessSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const {
  normalizeLearnerReturnPath,
  requiresLearnerProfile,
  resolveLearnerRouteAccess,
} = moduleContext.exports;

const rootLayout = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
const privacy = readFileSync(new URL('../app/privacy.tsx', import.meta.url), 'utf8');
const welcome = readFileSync(new URL('../app/welcome.tsx', import.meta.url), 'utf8');
const onboarding = readFileSync(new URL('../app/onboarding.tsx', import.meta.url), 'utf8');
const diagnostic = readFileSync(new URL('../app/diagnostic.tsx', import.meta.url), 'utf8');
const me = readFileSync(new URL('../app/(tabs)/me.tsx', import.meta.url), 'utf8');

const incomplete = { onboardingCompleted: false, diagnosticStatus: 'not_started' };
const needsDiagnostic = { onboardingCompleted: true, diagnosticStatus: 'not_started' };
const ready = { onboardingCompleted: true, diagnosticStatus: 'deferred' };

function expectDecision(actual, kind, destination) {
  assert.equal(actual.kind, kind);
  assert.equal(actual.destination, destination);
}

test('public entry routes do not require a learner profile; learner routes do', () => {
  assert.equal(requiresLearnerProfile('/'), false);
  assert.equal(requiresLearnerProfile('/welcome'), false);
  assert.equal(requiresLearnerProfile('/privacy'), false);
  assert.equal(requiresLearnerProfile('/practice/grammar'), true);
  assert.equal(requiresLearnerProfile('/profile/edit'), true);
  assert.equal(requiresLearnerProfile('/lesson/player/sample-lesson'), true);
});

test('new and incomplete learners cannot open protected learner routes directly', () => {
  expectDecision(resolveLearnerRouteAccess(null, '/lesson/player/first-lesson'), 'redirect', '/welcome');
  expectDecision(resolveLearnerRouteAccess(incomplete, '/practice/grammar'), 'redirect', '/onboarding');
  expectDecision(resolveLearnerRouteAccess(incomplete, '/diagnostic'), 'redirect', '/onboarding');
});

test('the first onboarding entry must pass through the current-build privacy notice', () => {
  expectDecision(resolveLearnerRouteAccess(null, '/onboarding', false), 'redirect', '/privacy');
  expectDecision(resolveLearnerRouteAccess(null, '/onboarding', true), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(incomplete, '/onboarding', false), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(null, '/privacy'), 'allow', undefined);
});

test('completed learners are sent through diagnostic before opening protected routes', () => {
  expectDecision(resolveLearnerRouteAccess(needsDiagnostic, '/lesson/first-lesson'), 'redirect', '/diagnostic');
  expectDecision(resolveLearnerRouteAccess(needsDiagnostic, '/onboarding'), 'redirect', '/diagnostic');
  expectDecision(resolveLearnerRouteAccess(needsDiagnostic, '/diagnostic'), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(ready, '/diagnostic'), 'redirect', '/(tabs)/learn');
  expectDecision(resolveLearnerRouteAccess(ready, '/practice/grammar'), 'allow', undefined);
});

test('development preview can inspect setup screens only with an active existing learner profile', () => {
  expectDecision(resolveLearnerRouteAccess(ready, '/onboarding', false, true, true), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(ready, '/diagnostic', false, true, true), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(needsDiagnostic, '/onboarding', false, true, true), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(ready, '/onboarding', false, false, true), 'redirect', '/welcome');
  expectDecision(resolveLearnerRouteAccess(null, '/onboarding', false, true, true), 'redirect', '/privacy');
  expectDecision(resolveLearnerRouteAccess(needsDiagnostic, '/onboarding', false, true, false), 'redirect', '/diagnostic');
  expectDecision(resolveLearnerRouteAccess(ready, '/onboarding', false, true, false), 'redirect', '/(tabs)/learn');
  expectDecision(resolveLearnerRouteAccess(ready, '/diagnostic', false, true, false), 'redirect', '/(tabs)/learn');
});

test('signed-out local profiles cannot open protected routes but can access Welcome and Privacy', () => {
  expectDecision(resolveLearnerRouteAccess(ready, '/(tabs)/learn', false, false), 'redirect', '/welcome');
  expectDecision(resolveLearnerRouteAccess(ready, '/profile/edit', false, false), 'redirect', '/welcome');
  expectDecision(resolveLearnerRouteAccess(ready, '/welcome', false, false), 'allow', undefined);
  expectDecision(resolveLearnerRouteAccess(ready, '/privacy', false, false), 'allow', undefined);
});

test('only known same-app learner destinations can be resumed after setup', () => {
  assert.equal(normalizeLearnerReturnPath('/practice/grammar'), '/practice/grammar');
  assert.equal(normalizeLearnerReturnPath('/practice/debate'), '/practice/debate');
  assert.equal(normalizeLearnerReturnPath('/practice/group-discussion'), '/practice/group-discussion');
  assert.equal(normalizeLearnerReturnPath('/lesson/player/first-lesson'), '/lesson/player/first-lesson');
  assert.equal(normalizeLearnerReturnPath('/progress/skill/speaking'), '/progress/skill/speaking');
  assert.equal(normalizeLearnerReturnPath('/profile/edit'), '/profile/edit');
  assert.equal(normalizeLearnerReturnPath('/weekly-review'), '/weekly-review');
  assert.equal(normalizeLearnerReturnPath('/language'), '/language');
  assert.equal(normalizeLearnerReturnPath('/language/everyday-english'), '/language/everyday-english');
  assert.equal(normalizeLearnerReturnPath('/language/mission/meet-someone-new'), '/language/mission/meet-someone-new');
  for (const stage of ['words', 'grammar', 'phrases', 'practice', 'speak', 'retrieval']) {
    const destination = '/language/mission/meet-someone-new/' + stage;
    assert.equal(normalizeLearnerReturnPath(destination), destination);
  }
  assert.equal(normalizeLearnerReturnPath('/language/mission/../settings'), null);
  assert.equal(normalizeLearnerReturnPath('/language/mission/meet-someone-new/admin'), null);
  assert.equal(normalizeLearnerReturnPath('/practice'), '/(tabs)/practice');
  for (const unsafe of [
    'https://example.com',
    '//example.com',
    '/welcome',
    '/privacy',
    '/onboarding',
    '/diagnostic',
    '/dev/native-storage-check',
    '/lesson/../settings',
    '/lesson/has%2Fslash',
    '/settings?admin=true',
    '/settings#top',
    '/\\settings',
  ]) {
    assert.equal(normalizeLearnerReturnPath(unsafe), null, unsafe);
  }
});

test('root navigation applies a route access guard before rendering protected screens', () => {
  assert.match(rootLayout, /usePathname\(\)/);
  assert.match(rootLayout, /useGlobalSearchParams/);
  assert.match(rootLayout, /__DEV__ &&/);
  assert.match(rootLayout, /previewMode/);
  assert.match(rootLayout, /getLearnerProfile\(\)/);
  assert.match(rootLayout, /resolveLearnerRouteAccess/);
  assert.match(rootLayout, /isLocalLearnerSessionActive/);
  assert.match(rootLayout, /Opening your learning setup/);
  assert.match(rootLayout, /saved learner profile could not be read/i);
  assert.match(rootLayout, /router\.replace/);
  assert.match(rootLayout, /Keep Expo Router mounted while the access check is pending/);
  assert.match(rootLayout, /<RootStack colors=\{colors\} mode=\{mode\} \/>/);
  assert.match(rootLayout, /pointerEvents=\{accessBlocked \? 'none' : 'auto'\}/);
});

test('Welcome, Privacy, Onboarding and Diagnostic safely preserve a valid internal destination', () => {
  assert.match(welcome, /normalizeLearnerReturnPath/);
  assert.match(welcome, /router\.push\(privacyHref\)/);
  assert.match(privacy, /normalizeLearnerReturnPath/);
  assert.match(privacy, /pathname: '\/onboarding'/);
  assert.match(privacy, /noticeSeen: '1'/);
  assert.match(onboarding, /normalizeLearnerReturnPath/);
  assert.match(onboarding, /pathname: '\/diagnostic'/);
  assert.match(onboarding, /params: \{ next \}/);
  assert.match(diagnostic, /normalizeLearnerReturnPath/);
  assert.match(diagnostic, /router\.replace\(next \?\? '\/\(tabs\)\/learn'\)/);
});


test('development first-launch preview is read-only and returns to the existing learner session', () => {
  assert.match(me, /\{__DEV__ \? \(/);
  assert.match(me, /Preview first-launch journey/);
  assert.match(me, /router\.push\('\/welcome\?preview=1'\)/);

  assert.match(welcome, /const previewMode = __DEV__ && params\.preview === '1'/);
  assert.match(welcome, /router\.push\(privacyHref\)/);
  assert.match(privacy, /const previewMode = __DEV__ && params\.preview === '1'/);
  assert.match(privacy, /previewMode \? \{ preview: '1' \} : \{\}/);

  assert.match(onboarding, /const previewMode = __DEV__ && params\.preview === '1'/);
  assert.match(onboarding, /if \(!previewMode\) await saveOnboardingDraft\(draft\)/);
  assert.match(onboarding, /\} else if \(previewMode\) \{/);
  assert.ok(onboarding.includes("params: { ...(next ? { next } : {}), preview: '1' }"));
  assert.match(onboarding, /await completeOnboarding\(draft\)/);

  assert.match(diagnostic, /const previewMode = __DEV__ && params\.preview === '1'/);
  assert.match(diagnostic, /if \(!previewMode\) await deferDiagnostic\(\)/);
  assert.match(diagnostic, /router\.replace\(next \?\? '\/\(tabs\)\/learn'\)/);
  assert.match(diagnostic, /does not change the saved diagnostic state/);

  assert.match(routeAccessSource, /developmentPreview &&/);
  assert.match(routeAccessSource, /profile &&/);
  assert.match(routeAccessSource, /sessionActive/);
  assert.match(routeAccessSource, /pathname === '\/onboarding' \|\| pathname === '\/diagnostic'/);
  assert.match(rootLayout, /sessionActive/);
  assert.match(rootLayout, /__DEV__ &&/);
});
