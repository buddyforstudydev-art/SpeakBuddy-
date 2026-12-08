import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const grammar = read('../app/practice/grammar.tsx');
const listening = read('../app/practice/listening.tsx');
const pronunciation = read('../app/practice/pronunciation.tsx');
const packs = read('../app/packs/index.tsx');
const packRepository = read('../src/data/learnerPackAvailability.ts');
const packFacade = read('../src/application/packAvailability.ts');

test('Grammar preview has clear progress, accessible choices and temporary sample feedback', () => {
  assert.match(grammar, /ScreenHeader/);
  assert.match(grammar, /ProgressBar/);
  assert.match(grammar, /Sample question/);
  assert.match(grammar, /getGrammarSampleQuestions/);
  assert.match(grammar, /checkGrammarSampleAnswer/);
  assert.match(grammar, /accessibilityRole="radiogroup"/);
  assert.match(grammar, /accessibilityLiveRegion="polite"/);
  assert.match(grammar, /Finish preview/);
  assert.match(grammar, /Nothing has been saved/);
  assert.doesNotMatch(grammar, /save.*Progress|recordAssessment|markMastered|fetch\(|insertAsync|updateAsync/i);
});

test('Listening readiness explains the missing assets and offers a real next route', () => {
  assert.match(listening, /ScreenHeader/);
  assert.match(listening, /What a lesson will include/);
  assert.match(listening, /playControl/);
  assert.match(listening, /Replay ten seconds/);
  assert.match(listening, /AppBottomSheet/);
  assert.match(listening, /Audio pack not installed/);
  assert.match(listening, /No listening audio is installed/);
  assert.match(listening, /router\.push\('\/packs'\)/);
  assert.match(listening, /Return to Practice/);
  assert.doesNotMatch(listening, /playAudio|Audio\.Sound|createAudioPlayer|requestRecordingPermission|startRecording|playbackObject/i);
});

test('Pronunciation readiness is accent-respectful and does not request microphone access', () => {
  assert.match(pronunciation, /ScreenHeader/);
  assert.match(pronunciation, /not here to remove your natural accent/);
  assert.match(pronunciation, /Reliable word timing/);
  assert.match(pronunciation, /PHRASE TO PRACTISE/);
  assert.match(pronunciation, /Start speaking/);
  assert.match(pronunciation, /Word-level clarity/);
  assert.match(pronunciation, /AppBottomSheet/);
  assert.match(pronunciation, /No microphone permission is requested/);
  assert.match(pronunciation, /Explore sample words/);
  assert.doesNotMatch(pronunciation, /requestRecordingPermission|startRecording|Audio\.Sound|pronunciationScore|phonemeScore/i);
});

test('Pack Manager reports source-backed pack states without fake installation actions', () => {
  assert.match(packs, /getPackAvailability/);
  assert.match(packs, /Content availability/);
  assert.match(packs, /BUNDLED PREVIEW/);
  assert.match(packs, /NOT INTEGRATED/);
  assert.match(packs, /BLOCKED/);
  assert.match(packs, /Installation is not connected/);
  assert.match(packs, /Search packs/);
  assert.match(packs, /View details for/);
  assert.match(packs, /AppBottomSheet/);
  assert.match(packs, /Requirements still open/);
  assert.match(packFacade, /LearnerPackAvailability/);
  assert.match(packRepository, /canInstall: false/);
  assert.match(packRepository, /canRemove: false/);
  assert.doesNotMatch(packs, /Download pack|Pause download|Resume download|Delete pack|installPack|downloadPack|removePack/i);
});

test('All four routes provide an accessible route back into the learner journey', () => {
  for (const source of [grammar, listening, pronunciation]) {
    assert.match(source, /accessibilityLabel="Return to Practice"/);
    assert.match(source, /ScreenHeader/);
  }
  assert.match(packs, /accessibilityLabel="Go back to the previous screen"/);
  assert.match(packs, /Return to Settings/);
});
