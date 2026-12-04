export type LessonContentIssue = Readonly<{ code: string; path: string }>;

export type LessonContentValidationContext = Readonly<{
  availableUnitIds: readonly string[];
  availableModuleIds: readonly string[];
  availableCompetencyIds: readonly string[];
  availableObjectiveIds: readonly string[];
  availableVocabularyIds: readonly string[];
  availablePhraseIds: readonly string[];
  availableGrammarTopicIds: readonly string[];
  availableExerciseIds: readonly string[];
  availableSourceIds: readonly string[];
}>;

export type LessonContentValidationResult = Readonly<{
  structurallyValid: boolean;
  lessonCount: number;
  errors: readonly LessonContentIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function addIssue(errors: LessonContentIssue[], code: string, path: string): void {
  errors.push({ code, path });
}

function validateTextList(
  value: unknown, path: string, errors: LessonContentIssue[], required: boolean,
): string[] {
  if ((value === undefined || value === null) && !required) return [];
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_TEXT_ARRAY', path);
    return [];
  }
  if (required && value.length === 0) addIssue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  const result: string[] = [];
  value.forEach((item, index) => {
    if (!isNonEmptyText(item)) {
      addIssue(errors, 'REQUIRED_TEXT', path + '[' + index + ']');
      return;
    }
    if (seen.has(item)) addIssue(errors, 'DUPLICATE_VALUE', path + '[' + index + ']');
    else seen.add(item);
    result.push(item);
  });
  return result;
}

function validateReferenceList(
  value: unknown, path: string, errors: LessonContentIssue[], required: boolean,
  availableIds: readonly string[], missingCode: string,
): string[] {
  if ((value === undefined || value === null) && !required) return [];
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_REFERENCE_ARRAY', path);
    return [];
  }
  if (required && value.length === 0) addIssue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  const result: string[] = [];
  value.forEach((item, index) => {
    if (typeof item !== 'string' || !STABLE_ID.test(item)) {
      addIssue(errors, 'INVALID_STABLE_ID', path + '[' + index + ']');
      return;
    }
    if (seen.has(item)) addIssue(errors, 'DUPLICATE_VALUE', path + '[' + index + ']');
    else seen.add(item);
    result.push(item);
    if (!availableIds.includes(item)) addIssue(errors, missingCode, path + '[' + index + ']');
  });
  return result;
}

function validateLesson(
  value: unknown, path: string, context: LessonContentValidationContext,
  errors: LessonContentIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) {
    addIssue(errors, 'LESSON_MUST_BE_OBJECT', path);
    return;
  }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) {
    addIssue(errors, 'INVALID_STABLE_ID', path + '.id');
  } else if (seenIds.has(value.id)) {
    addIssue(errors, 'DUPLICATE_LESSON_ID', path + '.id');
  } else {
    seenIds.add(value.id);
  }
  if (!Number.isSafeInteger(value.version) || Number(value.version) < 1) {
    addIssue(errors, 'INVALID_LESSON_VERSION', path + '.version');
  }
  if (!isNonEmptyText(value.title)) addIssue(errors, 'REQUIRED_TEXT', path + '.title');
  if (!isNonEmptyText(value.description)) addIssue(errors, 'REQUIRED_TEXT', path + '.description');
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) {
    addIssue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  }
  if (typeof value.unit_id !== 'string' || !STABLE_ID.test(value.unit_id) || !context.availableUnitIds.includes(value.unit_id)) {
    addIssue(errors, 'MISSING_OR_INVALID_UNIT', path + '.unit_id');
  }
  if (value.module_id !== undefined && value.module_id !== null &&
      (typeof value.module_id !== 'string' || !STABLE_ID.test(value.module_id) || !context.availableModuleIds.includes(value.module_id))) {
    addIssue(errors, 'MISSING_OR_INVALID_MODULE', path + '.module_id');
  }
  if (value.estimated_duration_minutes !== undefined &&
      (typeof value.estimated_duration_minutes !== 'number' || !Number.isFinite(value.estimated_duration_minutes) || value.estimated_duration_minutes <= 0)) {
    addIssue(errors, 'INVALID_INFORMATIONAL_DURATION', path + '.estimated_duration_minutes');
  }

  validateTextList(value.learning_objectives, path + '.learning_objectives', errors, true);
  validateReferenceList(value.competency_ids, path + '.competency_ids', errors, true, context.availableCompetencyIds, 'MISSING_COMPETENCY_REFERENCE');
  validateReferenceList(value.prerequisite_objective_ids, path + '.prerequisite_objective_ids', errors, false, context.availableObjectiveIds, 'MISSING_PREREQUISITE_OBJECTIVE');
  validateReferenceList(value.vocabulary_ids, path + '.vocabulary_ids', errors, false, context.availableVocabularyIds, 'MISSING_VOCABULARY_REFERENCE');
  validateReferenceList(value.phrase_ids, path + '.phrase_ids', errors, false, context.availablePhraseIds, 'MISSING_PHRASE_REFERENCE');
  validateReferenceList(value.grammar_topic_ids, path + '.grammar_topic_ids', errors, false, context.availableGrammarTopicIds, 'MISSING_GRAMMAR_REFERENCE');
  if (!isNonEmptyText(value.instructional_content)) addIssue(errors, 'REQUIRED_TEXT', path + '.instructional_content');
  validateTextList(value.examples, path + '.examples', errors, true);
  validateReferenceList(value.activity_sequence, path + '.activity_sequence', errors, true, context.availableExerciseIds, 'MISSING_ACTIVITY_REFERENCE');
  validateTextList(value.speaking_listening_requirements, path + '.speaking_listening_requirements', errors, false);
  if (!isNonEmptyText(value.hints_support_policy)) addIssue(errors, 'REQUIRED_TEXT', path + '.hints_support_policy');
  validateTextList(value.feedback_criteria, path + '.feedback_criteria', errors, true);
  if (!isNonEmptyText(value.assessment_method)) addIssue(errors, 'REQUIRED_TEXT', path + '.assessment_method');
  validateTextList(value.completion_conditions, path + '.completion_conditions', errors, true);
  validateTextList(value.mastery_evidence_requirements, path + '.mastery_evidence_requirements', errors, true);
  if (!isNonEmptyText(value.content_author)) addIssue(errors, 'CONTENT_AUTHOR_REQUIRED', path + '.content_author');
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) {
    addIssue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
  }
  const sourceRefs = validateReferenceList(value.source_refs, path + '.source_refs', errors, true, context.availableSourceIds, 'MISSING_SOURCE_REFERENCE');
  void sourceRefs;
}

/**
 * Structural validator for versioned lesson definitions.
 * Completion conditions and mastery evidence requirements are separate fields;
 * no mastery thresholds or proficiency rules are inferred by this module.
 */
export function validateLessonContentLibrary(input: Readonly<{
  lessons: readonly unknown[];
  context: LessonContentValidationContext;
}>): LessonContentValidationResult {
  const errors: LessonContentIssue[] = [];
  if (!Array.isArray(input.lessons)) {
    addIssue(errors, 'LESSONS_MUST_BE_ARRAY', 'lessons');
    return { structurallyValid: false, lessonCount: 0, errors };
  }
  const contextKeys: (keyof LessonContentValidationContext)[] = [
    'availableUnitIds', 'availableModuleIds', 'availableCompetencyIds',
    'availableObjectiveIds', 'availableVocabularyIds', 'availablePhraseIds',
    'availableGrammarTopicIds', 'availableExerciseIds', 'availableSourceIds',
  ];
  for (const key of contextKeys) {
    if (!Array.isArray(input.context[key])) addIssue(errors, 'REFERENCE_CONTEXT_REQUIRED', 'context.' + key);
  }
  if (input.lessons.length === 0) addIssue(errors, 'EMPTY_LESSON_LIBRARY', 'lessons');
  const seenIds = new Set<string>();
  input.lessons.forEach((lesson, index) => {
    validateLesson(lesson, 'lessons[' + index + ']', input.context, errors, seenIds);
  });
  return { structurallyValid: errors.length === 0, lessonCount: input.lessons.length, errors };
}