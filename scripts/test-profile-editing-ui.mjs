import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const profile = read('../app/profile.tsx');
const edit = read('../app/profile/edit.tsx');
const settings = read("../app/settings/[section].tsx");

test('profile remains a read-only summary and links to the dedicated editor', () => {
  assert.match(profile, /Edit learning preferences/);
  assert.match(profile, /\/profile\/edit/);
  assert.doesNotMatch(profile, /TextInput|updateLearnerPreferences/);
  assert.match(profile, /does not assign a proficiency level/);
  assert.match(profile, /useFocusEffect/);
  assert.match(profile, /hasFocusedOnce\.current/);
  assert.match(profile, /retry\(\)/);
});

test('settings Learning section exposes profile editing', () => {
  assert.match(settings, /Edit learning preferences/);
  assert.match(settings, /\/profile\/edit/);
  assert.doesNotMatch(settings, /Profile editing is not active/);
});

test('system navigation backs through preference steps and protects unsaved edits', () => {
  assert.match(edit, /usePreventRemove/);
  assert.match(edit, /accessibilityRole="radio"/);
  assert.match(edit, /accessibilityState=\{\{ selected, checked: selected \}\}/);
  assert.match(edit, /aria-checked=\{selected\}/);
  assert.match(edit, /step > 0 \|\| isDirty/);
  assert.match(edit, /navigation\.dispatch\(data\.action\)/);
  assert.match(edit, /setSavedProfileDraft\(draft\)/);
  assert.match(edit, /if \(isDirty\) return/);
  assert.match(edit, /Discard profile changes\?/);
  assert.match(edit, /Your preferences are being saved/);
});

test('preference editor covers every saved onboarding dimension', () => {
  assert.match(edit, /learningGoals/);
  assert.match(edit, /deadlines/);
  assert.match(edit, /dailyMinutesOptions/);
  assert.match(edit, /nativeLanguages/);
  assert.match(edit, /comfortOptions/);
  assert.match(edit, /goalDetail/);
  assert.match(edit, /Save preferences/);
  assert.match(edit, /Cancel editing preferences/);
  assert.match(edit, /Clear language search/);
  assert.match(edit, /do not change a diagnostic result/);
  assert.match(edit, /generate a new learning plan/);
});


test('settings profile reads ignore stale retry results and invalidate on section exit', () => {
  assert.match(settings, /const mountedRef = useRef\(false\)/);
  assert.match(settings, /const profileRequestId = useRef\(0\)/);
  assert.match(settings, /const requestId = \+\+profileRequestId\.current/);
  assert.match(settings, /requestId === profileRequestId\.current/);
  assert.match(settings, /profileRequestId\.current \+= 1/);
  assert.match(settings, /if \(mountedRef\.current && requestId === profileRequestId\.current\)/);
  assert.match(settings, /return \(\) => \{\s*profileRequestId\.current \+= 1;/);
});

test('settings async export, share and deletion handlers avoid state updates after unmount', () => {
  assert.match(settings, /mountedRef\.current = false/);
  assert.match(settings, /if \(!mountedRef\.current\) return/);
  assert.match(settings, /if \(mountedRef\.current\) setDataBusy\(false\)/);
  assert.match(settings, /if \(mountedRef\.current\) router\.replace\('\/welcome'\)/);
  assert.match(settings, /if \(mountedRef\.current\) \{\s*setDataError\(true\)/);
});


test('profile editor loads ignore stale retry responses and invalidate requests on unmount', () => {
  assert.match(edit, /const mountedRef = useRef\(false\)/);
  assert.match(edit, /const loadRequestIdRef = useRef\(0\)/);
  assert.match(edit, /const requestId = \+\+loadRequestIdRef\.current/);
  assert.match(edit, /requestId !== loadRequestIdRef\.current/);
  assert.match(edit, /requestId === loadRequestIdRef\.current/);
  assert.match(edit, /mountedRef\.current = false/);
  assert.match(edit, /loadRequestIdRef\.current \+= 1/);
  assert.match(edit, /if \(!mountedRef\.current \|\| requestId !== loadRequestIdRef\.current\) return/);
});

test('profile editor serializes preference saves and avoids state updates after unmount', () => {
  assert.match(edit, /const saveInFlightRef = useRef\(false\)/);
  assert.match(edit, /saving \|\| saveInFlightRef\.current/);
  assert.match(edit, /saveInFlightRef\.current = true/);
  assert.match(edit, /saveInFlightRef\.current = false/);
  assert.match(edit, /if \(mountedRef\.current\) \{/);
  assert.match(edit, /if \(mountedRef\.current\) setSaving\(false\)/);
});
