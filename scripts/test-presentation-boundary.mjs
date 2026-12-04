import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

function collectFiles(directory, relative = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const nextRelative = relative ? relative + '/' + entry.name : entry.name;
    const absolute = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectFiles(absolute, nextRelative);
    }

    if (entry.isFile() && entry.name.endsWith('.tsx')) {
      return [{ relative: nextRelative, absolute }];
    }

    return [];
  });
}

const appRoot = fileURLToPath(new URL('../app/', import.meta.url));
const screens = collectFiles(appRoot);
const dataDependencyPattern = /(?:\bfrom\s*|\bimport\s*\(\s*)['"]@\/data\//g;

test('learner presentation screens depend on application services, not data repositories', () => {
  const violations = [];

  for (const screen of screens) {
    // Developer QA tools exercise isolated native/storage adapters and are not learner UI.
    if (screen.relative.startsWith('dev/')) continue;

    const source = readFileSync(screen.absolute, 'utf8');
    if (dataDependencyPattern.test(source)) {
      violations.push(screen.relative);
    }
    dataDependencyPattern.lastIndex = 0;
  }

  assert.deepEqual(violations, [], [
    'Presentation screens must call application use cases instead of importing data repositories.',
    'Violations:',
    ...violations.map((path) => '- ' + path),
  ].join('\n'));
});

test('application use-case facades exist for the learner feature groups', () => {
  const required = [
    '../src/application/learnerProfile.ts',
    '../src/application/onboarding.ts',
    '../src/application/learningPreview.ts',
    '../src/application/practicePreview.ts',
    '../src/application/vocabularyPreview.ts',
    '../src/application/progressPreview.ts',
    '../src/application/packAvailability.ts',
  ];

  for (const path of required) {
    assert.doesNotThrow(() => readFileSync(new URL(path, import.meta.url), 'utf8'), path);
  }
});
