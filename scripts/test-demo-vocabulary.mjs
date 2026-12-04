import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/demoVocabularyRepository.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, {
  exports: moduleContext.exports,
  module: moduleContext,
});

const {
  getDemoVocabulary,
  getDemoVocabularyWord,
  searchDemoVocabulary,
} = moduleContext.exports;

test('sample word bank contains unique stable IDs and is labelled as demonstration content', () => {
  const words = getDemoVocabulary();
  const ids = words.map((entry) => entry.id);
  assert.ok(words.length > 0);
  assert.equal(new Set(ids).size, ids.length);
  for (const word of words) {
    assert.equal(word.demoOnly, true);
    assert.ok(word.word.trim());
    assert.ok(word.meaning.trim());
    assert.ok(word.example.trim());
  }
});

test('word detail lookup returns null for unknown content IDs', () => {
  assert.equal(getDemoVocabularyWord('introduce').word, 'introduce');
  assert.equal(getDemoVocabularyWord('unknown-word'), null);
});

test('search filters both word and meaning without changing the source catalogue', () => {
  const all = getDemoVocabulary();
  assert.equal(searchDemoVocabulary('').length, all.length);
  assert.ok(searchDemoVocabulary('confident').some((entry) => entry.id === 'confident'));
  assert.ok(searchDemoVocabulary('feeling sure').some((entry) => entry.id === 'confident'));
  assert.equal(searchDemoVocabulary('no matching term').length, 0);
  assert.equal(getDemoVocabulary().length, all.length);
});


test('catalogue, detail and search return defensive copies', () => {
  const catalogue = getDemoVocabulary();
  catalogue[0].word = 'mutated';
  const detail = getDemoVocabularyWord('introduce');
  detail.meaning = 'mutated meaning';
  const matches = searchDemoVocabulary('confident');
  matches[0].word = 'mutated match';

  assert.equal(getDemoVocabulary()[0].word, 'introduce');
  assert.notEqual(getDemoVocabularyWord('introduce').meaning, 'mutated meaning');
  assert.equal(searchDemoVocabulary('confident')[0].word, 'confident');
});


test('review sample is bounded, deterministic and isolated from the catalogue', () => {
  const { getDemoVocabularyReviewSet } = moduleContext.exports;
  const first = getDemoVocabularyReviewSet(5);
  assert.equal(first.length, 5);
  assert.equal(getDemoVocabularyReviewSet(0).length, 0);
  assert.equal(getDemoVocabularyReviewSet(500).length, getDemoVocabulary().length);
  assert.equal(getDemoVocabularyReviewSet(Number.NaN).length, 5);

  first[0].word = 'mutated';
  assert.equal(getDemoVocabularyReviewSet(5)[0].word, 'introduce');
});
