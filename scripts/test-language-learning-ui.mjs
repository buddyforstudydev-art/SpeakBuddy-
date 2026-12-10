import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

function read(path) {
  return readFileSync(new URL('../' + path, import.meta.url), 'utf8');
}

const routeFiles = [
  'app/language/index.tsx',
  'app/language/[worldId].tsx',
  'app/language/mission/[missionId].tsx',
  'app/language/mission/[missionId]/words.tsx',
  'app/language/mission/[missionId]/grammar.tsx',
  'app/language/mission/[missionId]/phrases.tsx',
  'app/language/mission/[missionId]/practice.tsx',
  'app/language/mission/[missionId]/speak.tsx',
  'app/language/mission/[missionId]/retrieval.tsx',
];
for (const path of routeFiles) assert.equal(existsSync(new URL('../' + path, import.meta.url)), true, 'missing route ' + path);

const routeSources = routeFiles.map((path) => read(path));
for (const [index, source] of routeSources.entries()) {
  assert.match(source, /@\/application\/languageLearning/);
  assert.doesNotMatch(source, /getDatabase\s*\(|fetch\s*\(|requestRecordingPermission|startRecording|uploadAudio/);
  assert.match(source, /StatePanel/);
  assert.match(source, /Screen/);
  assert.ok(source.includes('PREVIEW') || source.includes('preview') || source.includes('not installed') || source.includes('sample'), 'route should state its current availability boundary: ' + routeFiles[index]);
}

const mission = read(routeFiles[2]);
for (const area of ["vocabulary: 'words'", "grammar: 'grammar'", "phrases: 'phrases'", "'guided-practice': 'practice'", "speaking: 'speak'", "retrieval: 'retrieval'"]) {
  assert.ok(mission.includes(area), 'mission hub must map ' + area);
}
assert.match(mission, /getLanguageMissionJourney/);
assert.match(mission, /do not create a learner score/);

const wordsRoute = read(routeFiles[3]);
assert.match(wordsRoute, /Search mission vocabulary/);
assert.match(wordsRoute, /getLanguageMissionWords/);
assert.match(wordsRoute, /\/word\/\[wordId\]/);
assert.match(wordsRoute, /Notice the grammar behind these words/);

const grammarRoute = read(routeFiles[4]);
assert.match(grammarRoute, /checkLanguageGrammarAnswer/);
assert.match(grammarRoute, /THE SENTENCE FRAME/);
assert.match(grammarRoute, /Use it with the mission words/);
assert.match(grammarRoute, /No learner result was saved/);
assert.doesNotMatch(grammarRoute, /markMastered|recordAssessment|fetch\s*\(/i);

const guidedPracticeRoute = read(routeFiles[6]);
assert.match(guidedPracticeRoute, /checkGuidedPracticeDraft/);
assert.match(guidedPracticeRoute, /Write your guided practice sentence/);
assert.match(guidedPracticeRoute, /only looks for target vocabulary/);
assert.doesNotMatch(guidedPracticeRoute, /saveAttempt|recordMastery|fetch\s*\(/i);

const speakingRoute = read(routeFiles[7]);
assert.match(speakingRoute, /does not request microphone permission/);
assert.match(speakingRoute, /Open the text-based guided lesson preview/);

const retrievalRoute = read(routeFiles[8]);
assert.match(retrievalRoute, /checkVocabularyRecallAnswer/);
assert.match(retrievalRoute, /Type your recalled vocabulary word/);
assert.match(retrievalRoute, /does not persist review history/);
assert.doesNotMatch(retrievalRoute, /saveReview|markRetained|fetch\s*\(/i);

const learningFacade = read('src/application/languageLearning.ts');
for (const exported of ['getLanguageWorlds', 'getLanguageWorld', 'getLanguageMission', 'getLanguageMissionWords', 'getLanguageWord', 'getLanguageGrammarPattern', 'checkLanguageGrammarAnswer', 'checkGuidedPracticeDraft', 'checkVocabularyRecallAnswer']) {
  assert.ok(learningFacade.includes('function ' + exported), 'missing application use case ' + exported);
}
assert.doesNotMatch(learningFacade, /fetch\s*\(|getDatabase\s*\(|requestRecordingPermission/);

const wordsTabForMission = read('app/(tabs)/words.tsx');
assert.match(wordsTabForMission, /getLanguageMissionWords/);
assert.match(wordsTabForMission, /WORDS FROM THE CURRENT MISSION/);
assert.match(wordsTabForMission, /Open all mission words/);
const vocabularyFacade = read('src/application/vocabularyPreview.ts');
assert.match(vocabularyFacade, /searchDemoVocabulary/);
assert.doesNotMatch(vocabularyFacade, /getLanguageMissionWords|getLanguageWord/);
const wordDetailForMission = read('app/word/[wordId].tsx');
assert.match(wordDetailForMission, /getLanguageWord\(wordId\) \?\? getVocabularyWordPreview\(wordId\)/);

const learn = read('app/(tabs)/learn.tsx');
const worldCard = read('src/components/LanguageWorldCard.tsx');
assert.match(learn, /\/language\/mission\/\$\{missionId\}/);
assert.match(worldCard, /onStartMission\(firstAvailableMission\.id\)/);
assert.match(worldCard, /Explore all missions in this world/);

const wordsTab = read('app/(tabs)/words.tsx');
assert.match(wordsTab, /ONE CONNECTED LEARNING LOOP/);
assert.match(wordsTab, /Explore Language Worlds/);
assert.match(wordsTab, /Open Grammar in Use in context/);

const practiceTab = read('app/(tabs)/practice.tsx');
assert.match(practiceTab, /router\.push\('\/language\/mission\/meet-someone-new\/grammar'\)/);
const legacyGrammarRoute = read('app/practice/grammar.tsx');
assert.match(legacyGrammarRoute, /\/language\/mission\/meet-someone-new\/grammar/);

const wordDetail = read('app/word/[wordId].tsx');
assert.match(wordDetail, /See the grammar pattern using this word/);

const lessonDetail = read('app/lesson/[lessonId].tsx');
assert.match(lessonDetail, /Open connected Language World mission/);
assert.match(lessonDetail, /Start sample lesson/);

console.log('Language Worlds UI contract: routes, mission links, word/grammar integration and preview safeguards passed.');


const phrasesRoute = read(routeFiles[5]);
assert.match(grammarRoute, /Explore natural phrases/);
assert.match(phrasesRoute, /Build your own sentence/);
assert.match(phrasesRoute, /Use these phrases in speaking/);
assert.match(guidedPracticeRoute, /Use this in speaking/);
assert.match(speakingRoute, /Recall the mission words/);
assert.match(retrievalRoute, /Use these words in speaking/);
assert.match(retrievalRoute, /Return to mission/);
