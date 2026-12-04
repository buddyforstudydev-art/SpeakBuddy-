import { validateVocabularyContentPack } from './vocabularyContentValidator';
import { validatePhraseContentLibrary } from './phraseContentValidator';
import { validateGrammarContentLibrary } from './grammarContentValidator';
import { validateLessonContentLibrary } from './lessonContentValidator';
import { validateExerciseContentLibrary } from './exerciseContentValidator';
import { validateSpeakingTaskLibrary } from './speakingTaskValidator';
import { validateAssessmentDefinitions } from './assessmentDefinitionValidator';
import { validateConversationScenarioLibrary } from './conversationScenarioValidator';
import { validateDialogueContentLibrary } from './dialogueContentValidator';
import { validateContentSourceRegistry } from './contentSourceRightsValidator';
import { validateContentPackManifests } from './contentPackManifestValidator';
import { evaluateContentPackPreflight } from './contentPackPreflight';
import type { ContentAssetMeasurement, ContentReviewRecord } from './contentPackPreflight';
import type { ContentSourceRightsRecord } from './contentSourceRightsValidator';

export type SpeakBuddyContentType =
  | 'vocabulary'
  | 'phrases'
  | 'grammar'
  | 'lessons'
  | 'exercises'
  | 'speaking_tasks'
  | 'assessments'
  | 'scenarios'
  | 'dialogues';

export type ContentPackReferenceCatalogues = Readonly<{
  unitIds: readonly string[];
  moduleIds: readonly string[];
  competencyIds: readonly string[];
  objectiveIds: readonly string[];
  exampleSentenceIds: readonly string[];
  pronunciationReferenceIds: readonly string[];
  vocabularyIds: readonly string[];
  phraseIds: readonly string[];
  grammarTopicIds: readonly string[];
  exerciseIds: readonly string[];
  speakingTaskIds: readonly string[];
  assessmentIds: readonly string[];
  scenarioIds: readonly string[];
  dialogueIds: readonly string[];
  rubricIds: readonly string[];
  passMasteryPolicyRefs: readonly string[];
  audioAssetIds: readonly string[];
  pronunciationLocales: readonly string[];
}>;

export type SpeakBuddyContentPackCandidate = Readonly<{
  manifest: unknown;
  requiredContentTypes: readonly SpeakBuddyContentType[];
  catalogues: ContentPackReferenceCatalogues;
  content: Readonly<{
    vocabularyEntries: readonly unknown[];
    phrases: readonly unknown[];
    grammarTopics: readonly unknown[];
    lessons: readonly unknown[];
    exercises: readonly unknown[];
    speakingTasks: readonly unknown[];
    assessments: readonly unknown[];
    scenarios: readonly unknown[];
    dialogues: readonly unknown[];
  }>;
  sources: readonly unknown[];
  assets: readonly ContentAssetMeasurement[];
  mandatoryReviewResults: readonly Readonly<{ contentId: string; complete: boolean }>[];
  modifiedSourceIds?: readonly string[];
}>;

export type ContentPackSectionResult = Readonly<{
  name: SpeakBuddyContentType;
  recordCount: number;
  structurallyValid: boolean;
  errors: readonly Readonly<{ code: string; path: string }>[];
}>;

export type SpeakBuddyContentPackValidationResult = Readonly<{
  structurallyValid: boolean;
  decision: 'blocked' | 'ready_for_pack_build';
  manifestValidation: Readonly<{ structurallyValid: boolean; errors: readonly unknown[] }>;
  sourceRegistryValidation: Readonly<{ structurallyValid: boolean; errors: readonly unknown[] }>;
  sections: readonly ContentPackSectionResult[];
  preflight: ReturnType<typeof evaluateContentPackPreflight>;
  errors: readonly Readonly<{ code: string; path: string }>[];
}>;

const CONTENT_TYPE_TO_NAME: Readonly<Record<SpeakBuddyContentType, string>> = {
  vocabulary: 'vocabulary',
  phrases: 'phrases',
  grammar: 'grammar',
  lessons: 'lessons',
  exercises: 'exercises',
  speaking_tasks: 'speaking-tasks',
  assessments: 'assessments',
  scenarios: 'scenarios',
  dialogues: 'dialogues',
};
const ALL_CONTENT_TYPES: readonly SpeakBuddyContentType[] = [
  'vocabulary', 'phrases', 'grammar', 'lessons', 'exercises',
  'speaking_tasks', 'assessments', 'scenarios', 'dialogues',
];
const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

type UnknownRecord = Record<string, unknown>;
function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function addIssue(errors: Array<{ code: string; path: string }>, code: string, path: string): void {
  errors.push({ code, path });
}
function recordIds(records: readonly unknown[]): string[] {
  return records.flatMap((record) => isRecord(record) && typeof record.id === 'string' ? [record.id] : []);
}
function unionIds(...collections: readonly (readonly string[])[]): string[] {
  return [...new Set(collections.flat())];
}
function contentArrayForType(
  content: SpeakBuddyContentPackCandidate['content'],
  type: SpeakBuddyContentType,
): readonly unknown[] {
  switch (type) {
    case 'vocabulary': return content.vocabularyEntries;
    case 'phrases': return content.phrases;
    case 'grammar': return content.grammarTopics;
    case 'lessons': return content.lessons;
    case 'exercises': return content.exercises;
    case 'speaking_tasks': return content.speakingTasks;
    case 'assessments': return content.assessments;
    case 'scenarios': return content.scenarios;
    case 'dialogues': return content.dialogues;
  }
}
function collectReferencedSourceIds(records: readonly unknown[]): string[] {
  const result = new Set<string>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (!isRecord(value)) return;
    const refs = value.source_refs;
    if (Array.isArray(refs)) refs.forEach((id) => { if (typeof id === 'string') result.add(id); });
    Object.values(value).forEach(visit);
  };
  records.forEach(visit);
  return [...result];
}
function statusFromContentRecord(type: SpeakBuddyContentType, value: unknown): ContentReviewRecord['reviewStatus'] {
  if (!isRecord(value)) return 'draft';
  const status = type === 'vocabulary' && isRecord(value.review)
    ? value.review.status
    : value.review_status;
  return status === 'reviewed' || status === 'approved' || status === 'deprecated' ? status : 'draft';
}

/**
 * Single entry point for validating a declared content pack candidate.
 * The caller must declare which content types belong to this pack; every
 * supplied content section must be declared and every declared section is
 * always run through its validator. This module does not publish or install.
 */
export function validateSpeakBuddyContentPack(
  input: SpeakBuddyContentPackCandidate,
): SpeakBuddyContentPackValidationResult {
  const errors: Array<{ code: string; path: string }> = [];
  const requestedTypes = new Set<SpeakBuddyContentType>();
  if (!Array.isArray(input.requiredContentTypes) || input.requiredContentTypes.length === 0) {
    addIssue(errors, 'CONTENT_TYPES_REQUIRED', 'requiredContentTypes');
  } else {
    input.requiredContentTypes.forEach((type, index) => {
      if (!ALL_CONTENT_TYPES.includes(type)) addIssue(errors, 'UNSUPPORTED_CONTENT_TYPE', 'requiredContentTypes[' + index + ']');
      else if (requestedTypes.has(type)) addIssue(errors, 'DUPLICATE_CONTENT_TYPE', 'requiredContentTypes[' + index + ']');
      else requestedTypes.add(type);
    });
  }

  for (const type of ALL_CONTENT_TYPES) {
    const records = contentArrayForType(input.content, type);
    if (!Array.isArray(records)) addIssue(errors, 'CONTENT_SECTION_MUST_BE_ARRAY', 'content.' + type);
    if (!requestedTypes.has(type) && records.length > 0) {
      addIssue(errors, 'UNDECLARED_CONTENT_TYPE', 'content.' + type);
    }
  }

  const catalogueKeys: (keyof ContentPackReferenceCatalogues)[] = [
    'unitIds', 'moduleIds', 'competencyIds', 'objectiveIds', 'exampleSentenceIds',
    'pronunciationReferenceIds', 'vocabularyIds', 'phraseIds', 'grammarTopicIds',
    'exerciseIds', 'speakingTaskIds', 'assessmentIds', 'scenarioIds', 'dialogueIds',
    'rubricIds', 'passMasteryPolicyRefs', 'audioAssetIds', 'pronunciationLocales',
  ];
  for (const key of catalogueKeys) {
    const ids = input.catalogues[key];
    if (!Array.isArray(ids)) {
      addIssue(errors, 'REFERENCE_CATALOGUE_MUST_BE_ARRAY', 'catalogues.' + key);
      continue;
    }
    const seen = new Set<string>();
    ids.forEach((id, index) => {
      if (typeof id !== 'string' || !STABLE_ID.test(id)) addIssue(errors, 'INVALID_CATALOGUE_ID', 'catalogues.' + key + '[' + index + ']');
      else if (seen.has(id)) addIssue(errors, 'DUPLICATE_CATALOGUE_ID', 'catalogues.' + key + '[' + index + ']');
      else seen.add(id);
    });
  }

  const sources = input.sources;
  const sourceIds = recordIds(sources);
  const assetIds = unionIds(input.assets.map((asset) => asset.assetId), input.catalogues.audioAssetIds);
  const vocabularyIds = unionIds(input.catalogues.vocabularyIds, recordIds(input.content.vocabularyEntries));
  const phraseIds = unionIds(input.catalogues.phraseIds, recordIds(input.content.phrases));
  const grammarIds = unionIds(input.catalogues.grammarTopicIds, recordIds(input.content.grammarTopics));
  const exerciseIds = unionIds(input.catalogues.exerciseIds, recordIds(input.content.exercises));
  const speakingTaskIds = unionIds(input.catalogues.speakingTaskIds, recordIds(input.content.speakingTasks));
  const assessmentTaskIds = unionIds(exerciseIds, speakingTaskIds);
  const scenarioIds = unionIds(input.catalogues.scenarioIds, recordIds(input.content.scenarios));
  const dialogueIds = unionIds(input.catalogues.dialogueIds, recordIds(input.content.dialogues));

  const sectionResults: ContentPackSectionResult[] = [];
  const runSection = (
    type: SpeakBuddyContentType,
    count: number,
    result: Readonly<{ structurallyValid: boolean; errors: readonly Readonly<{ code: string; path: string }>[] }>,
  ): void => {
    sectionResults.push({
      name: type,
      recordCount: count,
      structurallyValid: result.structurallyValid,
      errors: result.errors,
    });
  };

  if (requestedTypes.has('vocabulary')) {
    const result = validateVocabularyContentPack({
      entries: input.content.vocabularyEntries,
      context: {
        availableSourceIds: sourceIds,
        availableExampleSentenceIds: input.catalogues.exampleSentenceIds,
        supportedPronunciationLocales: input.catalogues.pronunciationLocales,
      },
    });
    runSection('vocabulary', result.entryCount, result);
  }
  if (requestedTypes.has('phrases')) {
    const result = validatePhraseContentLibrary({
      phrases: input.content.phrases,
      context: {
        availableSourceIds: sourceIds,
        availableDialogueIds: dialogueIds,
        availablePronunciationReferenceIds: input.catalogues.pronunciationReferenceIds,
      },
    });
    runSection('phrases', result.phraseCount, result);
  }
  if (requestedTypes.has('grammar')) {
    const result = validateGrammarContentLibrary({
      topics: input.content.grammarTopics,
      context: {
        availableSourceIds: sourceIds,
        availableExerciseIds: exerciseIds,
        availableGrammarTopicIds: grammarIds,
      },
    });
    runSection('grammar', result.topicCount, result);
  }
  if (requestedTypes.has('lessons')) {
    const result = validateLessonContentLibrary({
      lessons: input.content.lessons,
      context: {
        availableUnitIds: input.catalogues.unitIds,
        availableModuleIds: input.catalogues.moduleIds,
        availableCompetencyIds: input.catalogues.competencyIds,
        availableObjectiveIds: input.catalogues.objectiveIds,
        availableVocabularyIds: vocabularyIds,
        availablePhraseIds: phraseIds,
        availableGrammarTopicIds: grammarIds,
        availableExerciseIds: exerciseIds,
        availableSourceIds: sourceIds,
      },
    });
    runSection('lessons', result.lessonCount, result);
  }
  if (requestedTypes.has('exercises')) {
    const result = validateExerciseContentLibrary({
      exercises: input.content.exercises,
      context: {
        availableVocabularyIds: vocabularyIds,
        availablePhraseIds: phraseIds,
        availableGrammarIds: grammarIds,
        availableCompetencyIds: input.catalogues.competencyIds,
        availableAudioAssetIds: assetIds,
        availableSourceIds: sourceIds,
      },
    });
    runSection('exercises', result.exerciseCount, result);
  }
  if (requestedTypes.has('speaking_tasks')) {
    const result = validateSpeakingTaskLibrary({
      tasks: input.content.speakingTasks,
      context: {
        availableVocabularyIds: vocabularyIds,
        availablePhraseIds: phraseIds,
        availableGrammarIds: grammarIds,
        availableRubricIds: input.catalogues.rubricIds,
        availableAudioAssetIds: assetIds,
        availableCompetencyIds: input.catalogues.competencyIds,
      },
    });
    runSection('speaking_tasks', result.taskCount, result);
  }
  if (requestedTypes.has('assessments')) {
    const result = validateAssessmentDefinitions({
      assessments: input.content.assessments,
      context: {
        availableCompetencyIds: input.catalogues.competencyIds,
        availableTaskIds: assessmentTaskIds,
        availableRubricIds: input.catalogues.rubricIds,
        availablePassMasteryPolicyRefs: input.catalogues.passMasteryPolicyRefs,
      },
    });
    runSection('assessments', result.assessmentCount, result);
  }
  if (requestedTypes.has('scenarios')) {
    const result = validateConversationScenarioLibrary({
      scenarios: input.content.scenarios,
      context: {
        availableVocabularyIds: vocabularyIds,
        availablePhraseIds: phraseIds,
        availableGrammarIds: grammarIds,
        availableDialogueIds: dialogueIds,
      },
    });
    runSection('scenarios', result.scenarioCount, result);
  }
  if (requestedTypes.has('dialogues')) {
    const result = validateDialogueContentLibrary({
      dialogues: input.content.dialogues,
      context: {
        availableScenarioIds: scenarioIds,
        availableVocabularyIds: vocabularyIds,
        availablePhraseIds: phraseIds,
        availableGrammarIds: grammarIds,
        availableAudioAssetIds: assetIds,
        availableSourceIds: sourceIds,
      },
    });
    runSection('dialogues', result.dialogueCount, result);
  }

  sectionResults.forEach((section) => {
    section.errors.forEach((item) => {
      errors.push({ code: 'SECTION_' + item.code, path: section.name + '.' + item.path });
    });
  });

  const manifestValidation = validateContentPackManifests({ manifests: [input.manifest] });
  const sourceRegistryValidation = validateContentSourceRegistry({ sources });
  const requiredContentRecords: unknown[] = [...requestedTypes].flatMap((type: SpeakBuddyContentType) =>
    [...contentArrayForType(input.content, type)],
  );
  const requiredContentIds = recordIds(requiredContentRecords);
  const reviewCompletionById = new Map<string, boolean>();
  input.mandatoryReviewResults.forEach((result, index) => {
    if (!result || typeof result.contentId !== 'string' || !STABLE_ID.test(result.contentId)) {
      errors.push({ code: 'INVALID_MANDATORY_REVIEW_RESULT', path: 'mandatoryReviewResults[' + index + ']' });
    } else if (reviewCompletionById.has(result.contentId)) {
      errors.push({ code: 'DUPLICATE_MANDATORY_REVIEW_RESULT', path: 'mandatoryReviewResults[' + index + ']' });
    } else {
      if (typeof result.complete !== 'boolean') {
        errors.push({ code: 'MANDATORY_REVIEW_COMPLETION_FLAG_INVALID', path: 'mandatoryReviewResults[' + index + '].complete' });
      }
      reviewCompletionById.set(result.contentId, result.complete === true);
    }
  });
  const contentReviews: ContentReviewRecord[] = requiredContentRecords.map((record: unknown, index: number) => {
    const contentId = isRecord(record) && typeof record.id === 'string' ? record.id : 'invalid-content-' + index;
    const type = input.requiredContentTypes.find((candidate) =>
      contentArrayForType(input.content, candidate).includes(record),
    ) ?? 'vocabulary';
    return {
      contentId,
      reviewStatus: statusFromContentRecord(type, record),
      mandatoryReviewsComplete: reviewCompletionById.get(contentId) === true,
    };
  });
  const requiredSourceIds = sourceIds;
  const requiredAssetIds = input.assets.map((asset) => asset.assetId);
  const preflight = evaluateContentPackPreflight({
    manifestValidation,
    sourceRegistryValidation,
    requiredStructureCheckNames: sectionResults.map((section) => CONTENT_TYPE_TO_NAME[section.name]),
    structureChecks: sectionResults.map((section) => ({
      name: CONTENT_TYPE_TO_NAME[section.name],
      structurallyValid: section.structurallyValid,
      errorCount: section.errors.length,
    })),
    requiredContentIds,
    contentReviews,
    requiredSourceIds,
    sources: sources as readonly ContentSourceRightsRecord[],
    modifiedSourceIds: input.modifiedSourceIds,
    requiredAssetIds,
    assetMeasurements: input.assets,
  });

  if (!manifestValidation.structurallyValid) {
    manifestValidation.errors.forEach((item) => errors.push({
      code: 'MANIFEST_' + (isRecord(item) && typeof item.code === 'string' ? item.code : 'INVALID'),
      path: 'manifest.' + (isRecord(item) && typeof item.path === 'string' ? item.path : 'unknown'),
    }));
  }
  if (!sourceRegistryValidation.structurallyValid) {
    sourceRegistryValidation.errors.forEach((item) => errors.push({
      code: 'SOURCE_' + (isRecord(item) && typeof item.code === 'string' ? item.code : 'INVALID'),
      path: 'sources.' + (isRecord(item) && typeof item.path === 'string' ? item.path : 'unknown'),
    }));
  }
  preflight.issues.forEach((item) => errors.push(item));
  const structurallyValid = errors.length === 0 && preflight.readyForPackBuild;
  return {
    structurallyValid,
    decision: structurallyValid ? 'ready_for_pack_build' : 'blocked',
    manifestValidation,
    sourceRegistryValidation,
    sections: sectionResults,
    preflight,
    errors,
  };
}