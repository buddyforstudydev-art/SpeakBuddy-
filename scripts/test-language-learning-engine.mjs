import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function compile(path, dependencies = {}) {
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports,
    module,
    require: (specifier) => {
      if (Object.hasOwn(dependencies, specifier)) return dependencies[specifier];
      throw new Error('Unexpected import: ' + specifier);
    },
    Object, Array, Set, Map, String, Number, TypeError,
  });
  return module.exports;
}

const engine = compile('src/domain/languageLearningEngine.ts');
const worldFixture = {
  id: 'everyday-english', number: 1, title: 'Everyday English', subtitle: 'Preview world',
  levelLabel: 'A1-TARGETED DESIGN PREVIEW', outcome: 'Introduce yourself.',
  focusAreas: [], missions: [
    { id: 'meet-someone-new', title: 'Meet someone new', objective: 'Introduce yourself.', availability: 'preview-available', lessonId: 'intro-basics' },
    { id: 'planned-mission', title: 'Planned mission', objective: 'Ask a question.', availability: 'planned-not-authored' },
  ],
  note: 'Preview only.',
};
const lessonFixture = {
  id: 'intro-basics', title: 'Your first introduction',
  objective: 'Share your name.', skill: 'Speaking foundations', durationMinutes: 6,
  recommendationReason: 'A demo lesson.',
  languageFocus: {
    vocabulary: [
      { term: 'name', meaning: 'A personal identifier.', example: 'My name is Asha.' },
      { term: 'from', meaning: 'Place of origin.', example: 'I am from Pune.' },
      { term: 'study', meaning: 'Learn a subject.', example: 'I study English.' },
      { term: 'enjoy', meaning: 'Take pleasure in.', example: 'I enjoy reading.' },
    ],
    grammar: { pattern: 'My name is…', explanation: 'Use is.', examples: ['My name is Asha.'] },
    usefulPhrases: [{ phrase: 'Nice to meet you.', purpose: 'Greet someone.' }],
    speakingChallenge: { prompt: 'Introduce yourself.', sentenceStarters: ['My name is…', 'I am from…'] },
  },
};
const data = compile('src/data/languageWorldPreviewRepository.ts', {
  './demoLearningRepository': {
    getDemoLanguageWorldPreview: () => worldFixture,
    getDemoLesson: (id) => id === 'intro-basics' ? lessonFixture : null,
  },
});

test('mission engine exposes a contextual sequence from situation to retrieval', () => {
  const ids = engine.LANGUAGE_MISSION_STAGES.map((stage) => stage.id);
  assert.equal(JSON.stringify(ids), JSON.stringify([
    'context', 'vocabulary', 'grammar', 'phrases', 'guided-practice', 'speaking', 'retrieval',
  ]));
  assert.equal(engine.LANGUAGE_MISSION_STAGES[1].title, 'Meet the words');
  assert.equal(engine.LANGUAGE_MISSION_STAGES[2].title, 'Notice grammar in use');
});

test('grammar answer evaluation normalizes case, whitespace and terminal punctuation', () => {
  assert.equal(engine.evaluateGrammarAnswer('  IS. ', ['is']).isCorrect, true);
  assert.equal(engine.evaluateGrammarAnswer('Am', ['is']).isCorrect, false);
  assert.equal(engine.evaluateGrammarAnswer('   ', ['is']).isCorrect, false);
  assert.equal(engine.normalizeLanguageAnswer('I am from Pune!'), 'i am from pune');
});

test('guided sentence preview checks target vocabulary presence, not grammar mastery', () => {
  const accepted = engine.evaluateGuidedPracticeDraft('My name is Asha.', ['name', 'from']);
  assert.equal(accepted.containsTargetLanguage, true);
  assert.equal(accepted.matchedTargetWords[0], 'name');
  const missing = engine.evaluateGuidedPracticeDraft('Hello there.', ['name', 'from']);
  assert.equal(missing.containsTargetLanguage, false);
  assert.equal(missing.matchedTargetWords.length, 0);
});

test('active recall normalizes case and punctuation without creating retention status', () => {
  assert.equal(engine.evaluateVocabularyRecallAnswer(' NAME. ', 'name').isMatch, true);
  assert.equal(engine.evaluateVocabularyRecallAnswer('from', 'name').isMatch, false);
  assert.equal(engine.evaluateVocabularyRecallAnswer('   ', 'name').isMatch, false);
});

test('mission journey derives a next step without inventing an achievement score', () => {
  const first = engine.deriveMissionJourney();
  assert.equal(first.completedCount, 0);
  assert.equal(first.totalCount, 7);
  assert.equal(first.nextStageId, 'context');
  const next = engine.deriveMissionJourney(['context', 'vocabulary']);
  assert.equal(next.completedCount, 2);
  assert.equal(next.nextStageId, 'grammar');
  assert.equal(next.stages[2].status, 'current');
  const finished = engine.deriveMissionJourney(['context', 'vocabulary', 'grammar', 'phrases', 'guided-practice', 'speaking', 'retrieval']);
  assert.equal(finished.completedCount, 7);
  assert.equal(finished.nextStageId, null);
});

test('world and mission repository exposes preview content while planned missions remain unavailable', () => {
  const worlds = data.getLanguageWorldPreviewList();
  assert.equal(worlds.length, 1);
  assert.equal(worlds[0].id, 'everyday-english');
  const mission = data.getLanguageMissionPreviewById('meet-someone-new');
  assert.equal(mission.id, 'meet-someone-new');
  assert.equal(mission.demoOnly, true);
  assert.equal(mission.vocabulary.length, 4);
  assert.equal(mission.grammarPatterns.length, 4);
  assert.equal(mission.phrases.length, 3);
  assert.equal(data.getLanguageMissionPreviewById('planned-mission'), null);
  assert.equal(data.getLanguageMissionPreviewById('unknown'), null);
});

test('mission vocabulary is searchable and returned as defensive copies', () => {
  const matches = data.getLanguageMissionVocabulary('from');
  assert.equal(matches.length, 2);
  assert.equal(JSON.stringify(matches.map((word) => word.id)), JSON.stringify(['world1-from', 'world1-enjoy']));
  matches[0].word = 'mutated';
  assert.equal(data.getLanguageMissionWordById('world1-from').word, 'from');
  assert.equal(data.getLanguageMissionWordById('missing'), null);
});

test('grammar pattern lookup returns isolated options and accepted answer lists', () => {
  const pattern = data.getLanguageGrammarPatternById('my-name-is');
  assert.equal(pattern.acceptedAnswers[0], 'is');
  pattern.options[0].label = 'changed';
  assert.equal(data.getLanguageGrammarPatternById('my-name-is').options[0].label, 'is');
  assert.equal(data.getLanguageGrammarPatternById('missing'), null);
});
