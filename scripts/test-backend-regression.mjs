import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// These suites exercise implementation contracts only. Content validator tests do
// not approve a canonical content schema, curriculum, production corpus or licence.
const suites = [
  { layer: 'domain-rules', script: 'scripts/test-language-learning-engine.mjs' },
  { layer: 'application-integration', script: 'scripts/test-language-learning-ui.mjs' },
  { layer: 'security-config', script: 'scripts/test-workflow-security.mjs' },
  { layer: 'domain', script: 'scripts/test-application-result.mjs' },
  { layer: 'domain', script: 'scripts/test-lesson-activity-completion.mjs' },
  { layer: 'domain', script: 'scripts/test-lesson-attempt-lifecycle.mjs' },
  { layer: 'domain', script: 'scripts/test-vocabulary-review-scheduler.mjs' },
  { layer: 'domain', script: 'scripts/test-learning-evidence-quality.mjs' },
  { layer: 'domain', script: 'scripts/test-competency-evidence-summary.mjs' },
  { layer: 'domain', script: 'scripts/test-progress-projection.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-vocabulary-content-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-grammar-content-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-lesson-content-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-exercise-content-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-speaking-task-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-phrase-content-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-assessment-definition-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-conversation-scenario-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-dialogue-content-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-content-source-rights-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-content-pack-manifest-validator.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-content-pack-preflight.mjs' },
  { layer: 'domain-validation', script: 'scripts/test-speakbuddy-content-pack-validator.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-lesson-attempt-repository.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-database-migrations.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-database-lifecycle.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-learner-profile-transaction.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-learner-profile-validation.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-local-reminders.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-streaks.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-local-learner-data.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-local-learner-session.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-appearance-settings.mjs' },
  { layer: 'repository-persistence', script: 'scripts/test-schema-data-dictionary.mjs' },
  { layer: 'application-integration', script: 'scripts/test-verified-progress-summary.mjs' },
  { layer: 'application-integration', script: 'scripts/test-async-resource-recovery.mjs' },
  { layer: 'application-integration', script: 'scripts/test-onboarding.mjs' },
  { layer: 'application-integration', script: 'scripts/test-profile-editing.mjs' },
  { layer: 'application-integration', script: 'scripts/test-lesson-attempt-application.mjs' },
  { layer: 'application-integration', script: 'scripts/test-lesson-preview-session.mjs' },
  { layer: 'application-integration', script: 'scripts/test-presentation-boundary.mjs' },
  { layer: 'application-integration', script: 'scripts/test-profile-presentation.mjs' },
  { layer: 'application-integration', script: 'scripts/test-learner-pack-availability.mjs' },
  { layer: 'application-integration', script: 'scripts/test-local-notification-navigation.mjs' },
  { layer: 'application-integration', script: 'scripts/test-learner-route-application-boundary.mjs' },
  { layer: 'native-lifecycle-contract', script: 'scripts/test-speech-capture-lifecycle-contract.mjs' },
  { layer: 'application-contract', script: 'scripts/test-speech-capture-contract.mjs' },
];

const identifiers = suites.map(({ script }) => script);
const duplicates = identifiers.filter((script, index) => identifiers.indexOf(script) !== index);
if (duplicates.length > 0) {
  console.error('Duplicate backend regression suite registrations:', [...new Set(duplicates)].join(', '));
  process.exit(1);
}

const missing = suites
  .map(({ script }) => script)
  .filter((script) => !existsSync(path.join(repositoryRoot, script)));
if (missing.length > 0) {
  console.error('Registered backend regression suite files are missing:', missing.join(', '));
  process.exit(1);
}

console.log('SpeakBuddy backend regression acceptance');
console.log('Suites: ' + suites.length + ' | deterministic, local-only test fixtures');
console.log('Coverage: domain rules, validators, repositories, SQLite migrations/lifecycle and application integration');
console.log('No production content, schema, curriculum, model or licensing approval is inferred from these tests.\n');

const failures = [];
for (let index = 0; index < suites.length; index += 1) {
  const suite = suites[index];
  console.log(
    '\n[' + (index + 1) + '/' + suites.length + '] ' + suite.layer + ' — ' + suite.script,
  );

  const result = spawnSync(process.execPath, [suite.script], {
    cwd: repositoryRoot,
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) {
    failures.push({ script: suite.script, reason: result.error.message });
  } else if (result.status !== 0) {
    failures.push({
      script: suite.script,
      reason: result.signal ? 'terminated by ' + result.signal : 'exit code ' + result.status,
    });
  }
}

console.log('\nBackend regression summary: ' + (suites.length - failures.length) + '/' + suites.length + ' suites passed.');
if (failures.length > 0) {
  console.error('Failed suites:');
  for (const failure of failures) {
    console.error('- ' + failure.script + ': ' + failure.reason);
  }
  process.exitCode = 1;
} else {
  console.log('All registered backend regression suites passed.');
}
