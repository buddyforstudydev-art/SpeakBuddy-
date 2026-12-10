import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const web = readFileSync(new URL('../modules/speakbuddy-audio/index.web.ts', import.meta.url), 'utf8');
const ios = readFileSync(new URL('../modules/speakbuddy-audio/index.ios.ts', import.meta.url), 'utf8');
const native = readFileSync(new URL('../modules/speakbuddy-audio/index.ts', import.meta.url), 'utf8');

test('web adapter never loads the Android native module', () => {
  assert.doesNotMatch(web, /requireNativeModule|SpeakBuddyAudio/);
  assert.match(web, /only on the Android development build/);
  assert.match(web, /export function capturePcmDiagnostics/);
  assert.match(web, /export function stopPcmCapture/);
});

test('iOS adapter reports unsupported capture without loading Android native code', () => {
  assert.doesNotMatch(ios, /requireNativeModule|SpeakBuddyAudio/);
  assert.match(ios, /only on Android/);
});

test('Android remains the only platform that resolves the native Expo module', () => {
  assert.match(native, /requireNativeModule<SpeakBuddyAudioNativeModule>\\('SpeakBuddyAudio'\\)/);
});
