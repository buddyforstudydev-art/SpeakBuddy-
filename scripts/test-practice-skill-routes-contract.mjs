import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const grammar = read('../app/practice/grammar.tsx');
const freeTalk = read('../app/practice/free-talk.tsx');
const rolePlay = read('../app/practice/role-play.tsx');
const listening = read('../app/practice/listening.tsx');
const pronunciation = read('../app/practice/pronunciation.tsx');
const packs = read('../app/packs/index.tsx');
const packRepository = read('../src/data/learnerPackAvailability.ts');
const packFacade = read('../src/application/packAvailability.ts');
const words = read('../app/(tabs)/words.tsx');
const wordDetail = read('../app/word/[wordId].tsx');
const wordReview = read('../app/words/review.tsx');

test('Grammar preview has clear progress, accessible choices and temporary sample feedback', () => {
  assert.match(grammar, /ScreenHeader/);
  assert.match(grammar, /ProgressBar/);
  assert.match(grammar, /Sample question/);
  assert.match(grammar, /getGrammarSampleQuestions/);
  assert.match(grammar, /checkGrammarSampleAnswer/);
  assert.match(grammar, /accessibilityRole="radiogroup"/);
  assert.match(grammar, /accessibilityLiveRegion="polite"/);
  assert.match(grammar, /Try this question again/);
  assert.match(grammar, /accepted option stays hidden/i);
  assert.match(grammar, /grammar-preview-complete/);
  assert.match(grammar, /No grammar result was recorded/);
  assert.match(grammar, /View preview summary/);
  assert.match(grammar, /No grammar result was recorded/);
  assert.doesNotMatch(grammar, /saveLearnerProgress\s*\(|recordAssessment\s*\(|markMastered\s*\(|fetch\(|insertAsync|updateAsync/i);
});

test('Listening readiness explains the missing assets and offers a real next route', () => {
  assert.match(listening, /ScreenHeader/);
  assert.match(listening, /What a lesson will include/);
  assert.match(listening, /playControl/);
  assert.match(listening, /Replay ten seconds/);
  assert.match(listening, /Show transcript/);
  assert.match(listening, /No verified transcript is installed/);
  assert.match(listening, /accessibilityRole="radiogroup" accessibilityLabel="Preview playback speed"/);
  assert.match(listening, /Selected preview speed/);
  for (const state of ['Interrupted playback', 'Transcript unavailable', 'Playback finished', 'Audio file missing']) {
    assert.ok(listening.includes(state), 'missing listening player state ' + state);
  }
  assert.match(listening, /AppBottomSheet/);
  assert.match(listening, /Audio pack not installed/);
  assert.match(listening, /No listening audio is installed/);
  assert.match(listening, /router\.push\('\/packs'\)/);
  assert.match(listening, /Return to Practice/);
  assert.doesNotMatch(listening, /playAudio|Audio\.Sound|createAudioPlayer|requestRecordingPermission|startRecording|playbackObject/i);
});

test('Listening and pronunciation waveforms expose accessible image semantics and disabled labels retain contrast', () => {
  assert.match(listening, /accessible\s+accessibilityRole="image"\s+accessibilityLabel="Audio waveform unavailable/);
  assert.match(listening, /styles\.speedChip, \{ backgroundColor: selected \? colors\.glassStrong : colors\.glass, borderColor: selected \? colors\.violet : colors\.border \}/);
  assert.doesNotMatch(listening, /backgroundColor: colors\.glass, borderColor: colors\.border, opacity:/);
  assert.match(pronunciation, /accessible accessibilityRole="image" style=\{styles\.waveform\}/);
});

test('Pronunciation readiness is accent-respectful and does not request microphone access', () => {
  assert.match(pronunciation, /ScreenHeader/);
  assert.match(pronunciation, /not here to remove your natural accent/);
  assert.match(pronunciation, /Reliable word timing/);
  assert.match(pronunciation, /EXPECTED WORD/);
  assert.match(pronunciation, /RECOGNIZED WORD/);
  assert.match(pronunciation, /Confidence unavailable/);
  assert.match(pronunciation, /Preview word-level feedback states/);
  assert.match(pronunciation, /Accepted pronunciation variant/);
  assert.match(pronunciation, /Recognition uncertainty is not a pronunciation mistake/);
  assert.match(pronunciation, /PHRASE TO PRACTISE/);
  assert.match(pronunciation, /Start speaking/);
  assert.match(pronunciation, /Word-level feedback preview/);
  assert.match(pronunciation, /AppBottomSheet/);
  assert.match(pronunciation, /microphone is not requested/i);
  assert.match(pronunciation, /Explore sample words/);
  assert.doesNotMatch(pronunciation, /requestRecordingPermission|startRecording|Audio\.Sound|pronunciationScore|phonemeScore/i);
});

test('Free Talk, Role-play and Pack Manager radio filters expose the required checked state', () => {
  for (const source of [freeTalk, rolePlay, packs]) {
    assert.match(source, /accessibilityRole="radiogroup"/);
    assert.match(source, /accessibilityRole="radio"/);
    assert.match(source, /accessibilityState={{ checked: selected }}/);
    assert.match(source, /aria-checked={selected}/);
  }
});

test('Free Talk and Role-play search include opening prompts and learner examples', () => {
  for (const source of [freeTalk, rolePlay]) {
    assert.match(source, /scenario\.openingLine/);
    assert.match(source, /scenario\.sampleLearnerReply/);
  }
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

test('Pack manager transfer walkthrough exposes offline recovery and guarded demo states without file or network operations', () => {
  for (const state of ['Queued', 'Preparing', 'Offline · demo', 'Downloading', 'Verifying', 'Ready to use']) {
    assert.ok(packs.includes("title: '" + state + "'"), 'missing pack transfer preview state: ' + state);
  }
  for (const transition of [
    'Continue to preflight', 'Continue on Wi-Fi', 'Use mobile data',
    'Confirm mobile data for this transfer', 'Keep Wi-Fi only', 'Waiting for Wi-Fi',
    'Simulate low storage', 'Pause demo transfer', 'Resume demo transfer',
    'Continue to verification', 'Pass integrity preview', 'Simulate integrity failure',
    'Retry demo attempt', 'Confirm cancellation', 'Keep transfer', 'Restart walkthrough',
    'Simulate offline', 'Simulate connection restored',
    'Preview pack removal', 'Remove downloaded pack?', 'Confirm sample removal',
    'Keep this pack', 'Example optional speech pack', 'Sample pack removed · demo',
  ]) {
    assert.ok(packs.includes(transition), 'missing guarded Pack Manager transition: ' + transition);
  }
  assert.match(packs, /VISUAL DEMO ONLY/);
  assert.match(packs, /NO FILES OR NETWORK/);
  assert.match(packs, /No pack was downloaded, verified or installed/);
  assert.match(packs, /does not create, retain, delete or install a file/);
  assert.doesNotMatch(packs, /FileSystem\.(download|write|delete)|fetch\(/);
});

test('Listening player walkthrough explains visual playback states without producing sound', () => {
  assert.match(listening, /Preview player control states/);
  assert.match(listening, /Listening player states/);
  assert.match(listening, /NO AUDIO PLAYBACK/);
  assert.match(listening, /No sound is produced/);
  assert.match(listening, /No listening response or assessment is recorded/);
});

test('Pronunciation capture walkthrough is visual-only and never requests the microphone', () => {
  assert.match(pronunciation, /Preview speaking states/);
  assert.match(pronunciation, /Speaking attempt states/);
  assert.match(pronunciation, /Permission denied/);
  assert.match(pronunciation, /Recognition unclear/);
  assert.match(pronunciation, /Retry this phrase/);
  assert.match(pronunciation, /Word-level feedback states/);
  assert.match(pronunciation, /teacher-reviewed, versioned variant list/);
  assert.match(pronunciation, /NO AUDIO CAPTURE/);
  assert.match(pronunciation, /microphone is not requested/);
  assert.match(pronunciation, /no recording buffer is created/i);
  assert.doesNotMatch(pronunciation, /requestRecordingPermission|startRecording|uploadAudio|speechToText/);
});

test('Vocabulary catalogue exposes working part-of-speech filters and preserves the sample boundary', () => {
  assert.match(words, /searchVocabularyPreview\(query\)/);
  assert.match(words, /wordFilters/);
  assert.match(words, /All words/);
  assert.match(words, /Nouns/);
  assert.match(words, /Verbs/);
  assert.match(words, /Adjectives/);
  assert.match(words, /matchesPartOfSpeech/);
  assert.match(words, /accessibilityRole="radiogroup"/);
  assert.match(words, /accessibilityRole="radio"/);
  assert.match(words, /accessibilityState=\{\{ checked: selected \}\}/);
  assert.match(words, /No matching sample words/);
  assert.match(words, /Clear search and filters/);
  assert.match(words, /Core-3000/);
  assert.match(words, /not the Core-3000/);
  assert.doesNotMatch(words, /fetch\(|saveLearnerProgress|markMastered|updateAsync|insertAsync/i);
});

test('Word detail can launch a one-word recall preview without persisting a queue entry', () => {
  assert.match(wordDetail, /MEANING/);
  assert.match(wordDetail, /EXAMPLE IN CONTEXT/);
  assert.match(wordDetail, /Learning hint/);
  assert.match(wordDetail, /Review this word/);
  assert.match(wordDetail, /pathname: '\/words\/review', params: \{ wordId: entry\.id \}/);
  assert.match(wordDetail, /Review the five-word sample queue/);
  assert.match(wordDetail, /No word is added to a persistent learner queue/);
  assert.doesNotMatch(wordDetail, /saveVocabulary|addToReviewQueue|scheduleReview|fetch\(/i);
});

test('Vocabulary review provides queue, reveal, feedback, exit recovery and truthful summary states', () => {
  assert.match(wordReview, /getSampleVocabularyReviewSet/);
  assert.match(wordReview, /Review again/);
  assert.match(wordReview, /Getting there/);
  assert.match(wordReview, /I know it/);
  assert.match(wordReview, /Reveal meaning and example/);
  assert.match(wordReview, /feedbackChoice/);
  assert.match(wordReview, /Next sample word/);
  assert.match(wordReview, /View review summary/);
  assert.match(wordReview, /View sample review queue/);
  assert.match(wordReview, /Sample review queue/);
  assert.match(wordReview, /Reviewed in this preview/);
  assert.match(wordReview, /Leave this sample review/);
  assert.match(wordReview, /Exit and discard preview/);
  assert.match(wordReview, /No learning record was saved/);
  assert.match(wordReview, /do not update mastery, vocabulary coverage, review dates/);
  assert.doesNotMatch(wordReview, /recordVocabularyReview\s*\(|saveVocabularyReview\s*\(|updateVocabularySchedule\s*\(|fetch\(|insertAsync|updateAsync/i);
});
