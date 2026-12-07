import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const preview = read('../app/dev/diagnostic-preview.tsx');
const diagnostic = read('../app/diagnostic.tsx');
const rootLayout = read('../app/_layout.tsx');
const routeRegistry = read('./test-route-registry.mjs');

test('diagnostic UI preview is development-only and is registered in Expo Router', () => {
  assert.match(preview, /if \(!__DEV__\) return <Redirect href="\/welcome" \/>;/);
  assert.match(diagnostic, /\{__DEV__ \? \(/);
  assert.match(diagnostic, /router\.push\('\/dev\/diagnostic-preview'\)/);
  assert.match(rootLayout, /name="dev\/diagnostic-preview"/);
  assert.match(routeRegistry, /'\/dev\/diagnostic-preview'/);
});

test('diagnostic preview contains exactly five task interfaces in the required order', () => {
  const taskBlock = preview.match(/const diagnosticTasks = \[([\s\S]*?)\] as const;/);
  assert.ok(taskBlock, 'the diagnostic task fixtures must be defined as one ordered list');
  assert.equal((taskBlock[1].match(/id: '/g) ?? []).length, 5);
  for (const title of [
    'PERSONAL RESPONSE',
    'READ ALOUD',
    'LISTENING RESPONSE',
    'DESCRIPTION',
    'FOLLOW-UP',
  ]) {
    assert.ok(taskBlock[1].includes(title), 'missing task type ' + title);
  }
  assert.match(preview, /ProgressBar/);
  assert.match(preview, /Continue to next task/);
  assert.match(preview, /View illustrative result/);
});

test('permission, recording, low-confidence and insufficient-evidence UI states are reachable', () => {
  assert.match(preview, /Preview permission granted/);
  assert.match(preview, /Preview permission denied/);
  assert.match(preview, /Recording state preview/);
  assert.match(preview, /Simulate unclear recognition/);
  assert.match(preview, /Try this task again/);
  assert.match(preview, /Mark as insufficient evidence/);
  assert.match(preview, /Task marked as insufficient evidence/);
  assert.match(preview, /No microphone is opened/);
  assert.match(preview, /no audio is captured/i);
});

test('illustrative placement and transcript fixtures cannot be mistaken for real learner evidence', () => {
  assert.match(preview, /EXAMPLE TRANSCRIPT · FIXTURE/);
  assert.match(preview, /ILLUSTRATIVE LEVEL/);
  assert.match(preview, /No learner result was created/);
  assert.match(preview, /did not assess your speech/);
  assert.match(preview, /This example is not a placement, certificate or statement about your English ability/);
});

test('preview is frontend-only and does not call microphone, storage or learner services', () => {
  assert.doesNotMatch(preview, /PermissionsAndroid|capturePcmDiagnostics|stopPcmCapture|AudioRecord/);
  assert.doesNotMatch(preview, /deferDiagnostic|getLearnerProfile|saveOnboardingDraft|completeOnboarding/);
  assert.doesNotMatch(preview, /expo-sqlite|SQLite|AsyncStorage|fetch\s*\(/);
});

test('live diagnostic page retains truthful inactive-assessment and continue-without-test behavior', () => {
  assert.match(diagnostic, /The speaking assessment is not active yet/);
  assert.match(diagnostic, /No microphone permission is requested/);
  assert.match(diagnostic, /Continue without speaking check/);
  assert.match(diagnostic, /deferDiagnostic\(\)/);
});
