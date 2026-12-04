export type GrammarContentIssue = Readonly<{ code: string; path: string }>;

export type GrammarContentValidationContext = Readonly<{
  availableSourceIds: readonly string[];
  availableExerciseIds: readonly string[];
  availableGrammarTopicIds?: readonly string[];
}>;

export type GrammarContentValidationResult = Readonly<{
  structurallyValid: boolean;
  topicCount: number;
  errors: readonly GrammarContentIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2']);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function addIssue(errors: GrammarContentIssue[], code: string, path: string): void {
  errors.push({ code, path });
}

function validateStringList(
  value: unknown, path: string, errors: GrammarContentIssue[], required: boolean,
): string[] {
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_STRING_ARRAY', path);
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

function validateStableIdList(
  value: unknown, path: string, errors: GrammarContentIssue[], required: boolean,
): string[] {
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_ID_ARRAY', path);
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
  });
  return result;
}

function validateTopic(
  value: unknown,
  path: string,
  context: GrammarContentValidationContext,
  errors: GrammarContentIssue[],
  seenIds: Set<string>,
): void {
  if (!isRecord(value)) {
    addIssue(errors, 'TOPIC_MUST_BE_OBJECT', path);
    return;
  }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) {
    addIssue(errors, 'INVALID_STABLE_ID', path + '.id');
  } else if (seenIds.has(value.id)) {
    addIssue(errors, 'DUPLICATE_TOPIC_ID', path + '.id');
  } else {
    seenIds.add(value.id);
  }
  if (!isNonEmptyText(value.title)) addIssue(errors, 'REQUIRED_TEXT', path + '.title');
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) {
    addIssue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  }

  const learningOutcomes = validateStringList(value.learning_outcomes, path + '.learning_outcomes', errors, true);
  void learningOutcomes;
  for (const field of ['form_pattern', 'meaning_and_use', 'simple_explanation_en', 'explanation_hi', 'correction_guidance'] as const) {
    if (!isNonEmptyText(value[field])) addIssue(errors, 'REQUIRED_TEXT', path + '.' + field);
  }
  validateStringList(value.positive_examples, path + '.positive_examples', errors, true);
  for (const field of ['negative_examples', 'question_examples', 'common_learner_errors'] as const) {
    if (value[field] !== undefined) validateStringList(value[field], path + '.' + field, errors, false);
  }

  const practiceIds = validateStableIdList(value.practice_exercise_ids, path + '.practice_exercise_ids', errors, true);
  practiceIds.forEach((id, index) => {
    if (!context.availableExerciseIds.includes(id)) {
      addIssue(errors, 'MISSING_PRACTICE_EXERCISE', path + '.practice_exercise_ids[' + index + ']');
    }
  });

  const prerequisiteIds = validateStableIdList(value.prerequisite_topic_ids, path + '.prerequisite_topic_ids', errors, false);
  prerequisiteIds.forEach((id, index) => {
    if (id === value.id) addIssue(errors, 'SELF_PREREQUISITE', path + '.prerequisite_topic_ids[' + index + ']');
    if (context.availableGrammarTopicIds && !context.availableGrammarTopicIds.includes(id)) {
      addIssue(errors, 'MISSING_PREREQUISITE_TOPIC', path + '.prerequisite_topic_ids[' + index + ']');
    }
  });

  const sourceRefs = validateStableIdList(value.source_refs, path + '.source_refs', errors, true);
  sourceRefs.forEach((id, index) => {
    if (!context.availableSourceIds.includes(id)) {
      addIssue(errors, 'MISSING_SOURCE_REFERENCE', path + '.source_refs[' + index + ']');
    }
  });
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) {
    addIssue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
  }
}

/**
 * Validates the required structure and references for grammar topic records.
 * It does not assess the correctness of explanations, level fit or linguistic quality.
 */
export function validateGrammarContentLibrary(input: Readonly<{
  topics: readonly unknown[];
  context: GrammarContentValidationContext;
}>): GrammarContentValidationResult {
  const errors: GrammarContentIssue[] = [];
  if (!Array.isArray(input.topics)) {
    addIssue(errors, 'TOPICS_MUST_BE_ARRAY', 'topics');
    return { structurallyValid: false, topicCount: 0, errors };
  }
  if (!Array.isArray(input.context.availableSourceIds)) addIssue(errors, 'SOURCE_CONTEXT_REQUIRED', 'context.availableSourceIds');
  if (!Array.isArray(input.context.availableExerciseIds)) addIssue(errors, 'EXERCISE_CONTEXT_REQUIRED', 'context.availableExerciseIds');
  if (input.topics.length === 0) addIssue(errors, 'EMPTY_GRAMMAR_LIBRARY', 'topics');
  const seenIds = new Set<string>();
  input.topics.forEach((topic, index) => {
    validateTopic(topic, 'topics[' + index + ']', input.context, errors, seenIds);
  });
  return { structurallyValid: errors.length === 0, topicCount: input.topics.length, errors };
}