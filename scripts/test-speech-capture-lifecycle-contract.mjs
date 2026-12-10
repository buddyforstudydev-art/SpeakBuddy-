import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../modules/speakbuddy-audio/android/src/main/java/expo/modules/speakbuddyaudio/SpeakBuddyAudioModule.kt', import.meta.url), 'utf8');

test('capture cancellation interrupts a blocking AudioRecord read and preserves cleanup', () => {
  assert.match(source, /AudioRecord\.READ_BLOCKING/);
  const cancellation = source.match(/private fun cancelActiveCapture\(reason: String\): Boolean \{([\s\S]*?)\n  \}/);
  assert.ok(cancellation, 'native cancellation handler must exist');
  const body = cancellation[1];
  const stopReason = body.indexOf('session.stopReason.compareAndSet(null, reason)');
  const cancelled = body.indexOf('session.cancelled.set(true)');
  const stopRecorder = body.indexOf('session.recorder.stop()');
  assert.ok(stopReason >= 0 && cancelled > stopReason, 'record the reason before marking capture cancelled');
  assert.ok(stopRecorder > cancelled, 'stop AudioRecord after marking the session cancelled');
  assert.match(body, /catch \(_:\s*IllegalStateException\)/, 'stop must tolerate a recorder that is not recording or already stopped');
  assert.match(source, /recorder\.release\(\)/, 'capture cleanup must release the native recorder');
  assert.match(source, /if \(activeCapture === session\) activeCapture = null/, 'cleanup must clear only its own active session');
});

test('capture cancellation remains bounded to supported lifecycle reasons', () => {
  assert.match(source, /reason == "user" \|\| reason == "screen_unmounted"/);
  assert.match(source, /cancelActiveCapture\("app_background"\)/);
  assert.match(source, /cancelActiveCapture\("module_destroyed"\)/);
});


test('serializes recorder start, cancellation and final stop against lifecycle races', () => {
  assert.match(source, /val recorderLock: Any = Any\(\)/);
  assert.match(source, /synchronized\(session\.recorderLock\)\s*\{\s*if \(!session\.cancelled\.get\(\)\)\s*\{\s*recorder\.startRecording\(\)/);
  assert.match(source, /synchronized\(session\.recorderLock\)\s*\{\s*session\.stopReason\.compareAndSet\(null, reason\)/);
  assert.match(source, /synchronized\(session\.recorderLock\)\s*\{\s*if \(recorder\.recordingState == AudioRecord\.RECORDSTATE_RECORDING\)/);
});
