import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';

const cache = new Map();
function loadModule(relativePath) {
  const absolutePath = resolve(process.cwd(), relativePath);
  if (cache.has(absolutePath)) return cache.get(absolutePath);
  const source = readFileSync(absolutePath, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const moduleContext = { exports: {} };
  cache.set(absolutePath, moduleContext.exports);
  const localRequire = (specifier) => {
    if (!specifier.startsWith('./')) throw new Error('Unexpected external import: ' + specifier);
    return loadModule(resolve(dirname(absolutePath), specifier + '.ts'));
  };
  runInNewContext(compiled.outputText, {
    exports: moduleContext.exports, module: moduleContext, require: localRequire,
  });
  return moduleContext.exports;
}
const { validateSpeakBuddyContentPack } = loadModule('src/domain/speakBuddyContentPackValidator.ts');

const sourceRights = {
  id: 'source-owned-content', source_provider: 'SpeakBuddy Editorial', resource_id: 'owned-original-pack',
  license_name_version: 'Original SpeakBuddy Content 1.0',
  license_evidence_url: 'https://example.com/ownership-evidence',
  commercial_use_permitted: 'yes', modification_permitted: 'yes', redistribution_permitted: 'yes',
  attribution_required: false, share_alike_obligations: 'None.', derivative_obligations: 'None.',
  model_voice_dataset_restrictions: 'Not applicable.', date_checked: '2026-12-04',
  reviewer: 'content-owner-01', approval_status: 'approved', affected_content_ids: ['vocab-example'],
};
const vocabulary = {
  schema_version: '1.0', id: 'vocab-example', lemma: 'hello', part_of_speech: 'interjection',
  cefr_level: 'A1', topic_tags: ['greetings'],
  senses: [{
    sense_id: 'vocab-hello-sense-01', definition_en: 'A greeting used when meeting someone.',
    definition_hi: 'किसी से मिलते समय अभिवादन के लिए कहा जाने वाला शब्द।',
    example_sentence_ids: ['example-hello-01'],
  }],
  forms: [], pronunciation: { ipa: '/həˈloʊ/', locale: 'en' },
  source_refs: ['source-owned-content'], content_version: 1,
  review: {
    status: 'approved', linguistic: 'approved', level_fit: 'approved',
    hindi: 'approved', licensing: 'not_applicable_original', approved_by: ['editor-01'],
  },
};
const manifest = {
  schema_version: '1.0', pack_id: 'level_a1', pack_type: 'level_a1',
  pack_version: '1.0.0', url: 'https://cdn.example.com/level-a1.zip',
  size_bytes: 1024, sha256: 'a'.repeat(64), minimum_app_version: '0.1.0',
  languages: ['en', 'hi-IN'], dependencies: [], content_schema_version: '1.0',
  curriculum_version: '1.0', cefr_level_coverage: ['A1'],
};
const catalogues = {
  unitIds: [], moduleIds: [], competencyIds: [], objectiveIds: [],
  exampleSentenceIds: ['example-hello-01'], pronunciationReferenceIds: [],
  vocabularyIds: [], phraseIds: [], grammarTopicIds: [], exerciseIds: [],
  speakingTaskIds: [], assessmentIds: [], scenarioIds: [], dialogueIds: [],
  rubricIds: [], passMasteryPolicyRefs: [], audioAssetIds: [], pronunciationLocales: ['en'],
};
const baseCandidate = {
  manifest, requiredContentTypes: ['vocabulary'], catalogues,
  content: {
    vocabularyEntries: [vocabulary], phrases: [], grammarTopics: [], lessons: [],
    exercises: [], speakingTasks: [], assessments: [], scenarios: [], dialogues: [],
  },
  sources: [sourceRights], assets: [],
  mandatoryReviewResults: [{ contentId: 'vocab-example', complete: true }],
};

test('validates a declared content type and reaches pack-build readiness through one API', () => {
  const result = validateSpeakBuddyContentPack(baseCandidate);
  assert.equal(result.structurallyValid, true);
  assert.equal(result.decision, 'ready_for_pack_build');
  assert.deepEqual(JSON.parse(JSON.stringify(result.sections.map((x) => x.name))), ['vocabulary']);
  assert.equal(result.preflight.approvedContentCount, 1);
  assert.equal(result.preflight.rightsDecisionCount, 1);
  assert.equal(Object.hasOwn(result, 'released'), false);
  assert.equal(Object.hasOwn(result, 'installed'), false);
});

test('requires a declared content type and rejects undeclared non-empty sections', () => {
  const noTypes = validateSpeakBuddyContentPack({ ...baseCandidate, requiredContentTypes: [] });
  assert.equal(noTypes.decision, 'blocked');
  assert.ok(noTypes.errors.some((x) => x.code === 'CONTENT_TYPES_REQUIRED'));

  const hiddenSection = validateSpeakBuddyContentPack({
    ...baseCandidate,
    content: { ...baseCandidate.content, phrases: [{ id: 'phrase-not-declared' }] },
  });
  assert.equal(hiddenSection.decision, 'blocked');
  assert.ok(hiddenSection.errors.some((x) => x.code === 'UNDECLARED_CONTENT_TYPE'));

});

test('requires mandatory review completion and approved record status', () => {
  const pending = validateSpeakBuddyContentPack({
    ...baseCandidate, mandatoryReviewResults: [{ contentId: 'vocab-example', complete: false }],
  });
  assert.equal(pending.decision, 'blocked');
  assert.ok(pending.errors.some((x) => x.code === 'CONTENT_REVIEW_INCOMPLETE'));

});

test('blocks missing reference IDs and unapproved source rights', () => {
  const missingExample = {
    ...baseCandidate,
    catalogues: { ...catalogues, exampleSentenceIds: [] },
  };
  const missing = validateSpeakBuddyContentPack(missingExample);
  assert.equal(missing.decision, 'blocked');
  assert.ok(missing.errors.some((x) => x.code === 'SECTION_MISSING_EXAMPLE_SENTENCE_REFERENCE'));

  const rights = validateSpeakBuddyContentPack({
    ...baseCandidate, sources: [{ ...sourceRights, redistribution_permitted: 'unclear' }],
  });
  assert.equal(rights.decision, 'blocked');
  assert.ok(rights.errors.some((x) => x.code === 'REDISTRIBUTION_UNCLEAR'));

});

test('blocks manifest validation failures and mandatory review duplicates', () => {
  const badManifest = validateSpeakBuddyContentPack({
    ...baseCandidate, manifest: { ...manifest, sha256: 'bad' },
  });
  assert.equal(badManifest.decision, 'blocked');
  assert.ok(badManifest.errors.some((x) => x.code === 'MANIFEST_INVALID_SHA256'));

  const duplicateReview = validateSpeakBuddyContentPack({
    ...baseCandidate, mandatoryReviewResults: [
      { contentId: 'vocab-example', complete: true },
      { contentId: 'vocab-example', complete: true },
    ],
  });
  assert.equal(duplicateReview.decision, 'blocked');
  assert.ok(duplicateReview.errors.some((x) => x.code === 'DUPLICATE_MANDATORY_REVIEW_RESULT'));

});

test('keeps content sections modular and validates each explicitly selected category', () => {
  const result = validateSpeakBuddyContentPack({
    ...baseCandidate,
    requiredContentTypes: ['vocabulary', 'phrases'],
    content: { ...baseCandidate.content, phrases: [{
      id: 'phrase-hello', text: 'Hello, nice to meet you.', phrase_type: 'functional_expression',
      cefr_level: 'A1', meaning_en: 'A greeting used when meeting someone.',
      meaning_hi: 'किसी से मिलने पर बोला जाने वाला अभिवादन।', register: 'neutral',
      situation_tags: ['greetings'], example_dialogue_ids: ['dialogue-ref-01'],
      accepted_variants: [], source_refs: ['source-owned-content'], review_status: 'approved',
    }] },
    catalogues: { ...catalogues, dialogueIds: ['dialogue-ref-01'] },
    sources: [{ ...sourceRights, affected_content_ids: ['vocab-example', 'phrase-hello'] }],
    mandatoryReviewResults: [
      { contentId: 'vocab-example', complete: true },
      { contentId: 'phrase-hello', complete: true },
    ],
  });
  assert.equal(result.structurallyValid, true);
  assert.deepEqual(JSON.parse(JSON.stringify(result.sections.map((x) => x.name))), ['vocabulary', 'phrases']);
});