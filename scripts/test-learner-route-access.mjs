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

const incomplete = { onboardingCompleted: false, diagnosticStatus: 'not_started' };
const needsDiagnostic = { onboardingCompleted: true, diagnosticStatus: 'not_started' };
const ready = { onboardingCompleted: true, diagnosticStatus: 'deferred' };

test('public entry routes do not require a learner profile; learner routes do', () => {
  assert.equal(requiresLearnerProfile('/'), false);
  assert.equal(requiresLearnerProfile('/welcome'), false);
  assert.equal(requiresLearnerProfile('/privacy'), false);
  assert.equal(requiresLearnerProfile('/practice/grammar'), true);
  assert.equal(requiresLearnerProfile('/lesson/player/sample-lesson'), true);
});

test('new and incomplete learners cannot open protected learner routes directly', () => {
  assert.deepEqual(resolveLearnerRouteAccess(null, '/lesson/player/first-lesson'), {
    kind: 'redirect', destination: '/welcome',
  });
  assert.deepEqual(resolveLearnerRouteAccess(incomplete, '/practice/grammar'), {
    kind: 'redirect', destination: '/onboarding',
  });
  assert.deepEqual(resolveLearnerRouteAccess(incomplete, '/diagnostic'), {
    kind: 'redirect', destination: '/onboarding',
  });
});

test('the first onboarding entry must pass through the current-build privacy notice', () => {
  assert.deepEqual(resolveLearnerRouteAccess(null, '/onboarding', false), {
    kind: 'redirect', destination: '/privacy',
  });
  assert.deepEqual(resolveLearnerRouteAccess(null, '/onboarding', true), { kind: 'allow' });
  assert.deepEqual(resolveLearnerRouteAccess(incomplete, '/onboarding', false), { kind: 'allow' });
  assert.deepEqual(resolveLearnerRouteAccess(null, '/privacy'), { kind: 'allow' });
});

test('completed learners are sent through diagnostic before opening protected routes', () => {
  assert.deepEqual(resolveLearnerRouteAccess(needsDiagnostic, '/lesson/first-lesson'), {
    kind: 'redirect', destination: '/diagnostic',
  });
  assert.deepEqual(resolveLearnerRouteAccess(needsDiagnostic, '/onboarding'), {
    kind: 'redirect', destination: '/diagnostic',
  });
  assert.deepEqual(resolveLearnerRouteAccess(needsDiagnostic, '/diagnostic'), { kind: 'allow' });
  assert.deepEqual(resolveLearnerRouteAccess(ready, '/diagnostic'), {
    kind: 'redirect', destination: '/(tabs)/learn',
  });
  assert.deepEqual(resolveLearnerRouteAccess(ready, '/practice/grammar'), { kind: 'allow' });
});

test('only known same-app learner destinations can be resumed after setup', () => {
  assert.equal(normalizeLearnerReturnPath('/practice/grammar'), '/practice/grammar');
  assert.equal(normalizeLearnerReturnPath('/lesson/player/first-lesson'), '/lesson/player/first-lesson');
  assert.equal(normalizeLearnerReturnPath('/progress/skill/speaking'), '/progress/skill/speaking');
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
  assert.match(rootLayout, /getLearnerProfile\(\)/);
  assert.match(rootLayout, /resolveLearnerRouteAccess/);
  assert.match(rootLayout, /Opening your learning setup/);
  assert.match(rootLayout, /saved learner profile could not be read/i);
  assert.match(rootLayout, /router\.replace/);
});

test('Welcome, Privacy, Onboarding and Diagnostic safely preserve a valid internal destination', () => {
  assert.match(welcome, /normalizeLearnerReturnPath/);
  assert.match(welcome, /router\.push\(privacyHref\)/);
  assert.match(privacy, /normalizeLearnerReturnPath/);
  assert.match(privacy, /noticeSeen=1/);
  assert.match(onboarding, /normalizeLearnerReturnPath/);
  assert.match(onboarding, /diagnostic\?next=/);
  assert.match(diagnostic, /normalizeLearnerReturnPath/);
  assert.match(diagnostic, /router\.replace\(next \?\? '\/\(tabs\)\/learn'\)/);
});
