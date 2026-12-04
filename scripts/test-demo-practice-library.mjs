import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/demoPracticeLibrary.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });

const { getDemoGrammarQuestions, isDemoGrammarAnswerCorrect } = moduleContext.exports;

test('grammar sample contains valid unique questions and answer choices', () => {
  const questions = getDemoGrammarQuestions();
  assert.ok(questions.length >= 3);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);

  for (const question of questions) {
    assert.ok(question.prompt.trim());
    assert.ok(question.instruction.trim());
    assert.ok(question.explanation.trim());
    assert.ok(question.options.length >= 2);
    assert.equal(new Set(question.options.map((option) => option.id)).size, question.options.length);
    assert.ok(question.options.some((option) => option.id === question.correctOptionId));
    assert.equal(isDemoGrammarAnswerCorrect(question.id, question.correctOptionId), true);
    assert.equal(isDemoGrammarAnswerCorrect(question.id, 'not-an-answer'), false);
  }
});

test('grammar sample repository returns copies so screen state cannot mutate shared fixtures', () => {
  const first = getDemoGrammarQuestions();
  first[0].options[0].label = 'mutated';
  first.pop();

  const second = getDemoGrammarQuestions();
  assert.notEqual(second[0].options[0].label, 'mutated');
  assert.equal(second.length, 3);
});

test('unknown grammar question identifiers never produce a correct answer', () => {
  assert.equal(isDemoGrammarAnswerCorrect('unknown-question', 'went'), false);
});
