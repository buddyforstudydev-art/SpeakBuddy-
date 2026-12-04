export type ExerciseContentIssue = Readonly<{ code: string; path: string }>;

export type ExerciseContentContext = Readonly<{
  availableVocabularyIds: readonly string[];
  availablePhraseIds: readonly string[];
  availableGrammarIds: readonly string[];
  availableCompetencyIds: readonly string[];
  availableAudioAssetIds: readonly string[];
  availableSourceIds: readonly string[];
}>;

export type ExerciseContentValidationResult = Readonly<{
  structurallyValid: boolean;
  exerciseCount: number;
  errors: readonly ExerciseContentIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);
const EXERCISE_TYPES = new Set([
  'listen_and_select',
  'word_to_meaning_matching',
  'phrase_to_situation_matching',
  'sentence_completion',
  'reorder_words_into_sentence',
  'choose_correct_response',
  'identify_grammar_pattern',
  'repeat_after_listening',
  'read_aloud',
  'guided_spoken_response',
  'short_dialogue_completion',
  'spaced_retrieval',
]);
const DIFFICULTY_DIMENSIONS = [
  'lexical_difficulty',
  'grammatical_complexity',
  'utterance_length',
  'speech_rate',
  'number_of_speakers',
  'context_familiarity',
  'response_openness',
  'memory_load',
  'number_of_steps',
  'support_level',
] as const;
const SUPPORT_LEVELS = new Set(['model', 'hint', 'sentence_frame', 'independent']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function issue(errors: ExerciseContentIssue[], code: string, path: string): void {
  errors.push({ code, path });
}
function validateRefs(
  value: unknown, path: string, errors: ExerciseContentIssue[],
  available: readonly string[], allowEmpty: boolean,
): void {
  if (!Array.isArray(value)) { issue(errors, 'EXPECTED_REFERENCE_ARRAY', path); return; }
  if (!allowEmpty && value.length === 0) issue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  value.forEach((item, index) => {
    if (typeof item !== 'string' || !STABLE_ID.test(item)) { issue(errors, 'INVALID_STABLE_ID', path + '[' + index + ']'); return; }
    if (seen.has(item)) issue(errors, 'DUPLICATE_REFERENCE', path + '[' + index + ']');
    else seen.add(item);
    if (!available.includes(item)) issue(errors, 'MISSING_REFERENCE', path + '[' + index + ']');
  });
}
function validateDifficulty(value: unknown, path: string, errors: ExerciseContentIssue[]): void {
  if (!isRecord(value)) { issue(errors, 'DIFFICULTY_DIMENSIONS_REQUIRED', path); return; }
  const suppliedDimensions = DIFFICULTY_DIMENSIONS.filter((key) => value[key] !== undefined && value[key] !== null);
  if (suppliedDimensions.length === 0) issue(errors, 'DIFFICULTY_DIMENSIONS_REQUIRED', path);
  if (value.level !== undefined && suppliedDimensions.length === 0) {
    issue(errors, 'VAGUE_DIFFICULTY_ONLY', path + '.level');
  }
  for (const key of suppliedDimensions) {
    const item = value[key];
    if (key === 'support_level') {
      if (typeof item !== 'string' || !SUPPORT_LEVELS.has(item)) issue(errors, 'INVALID_SUPPORT_LEVEL', path + '.support_level');
    } else if (key === 'number_of_speakers' || key === 'number_of_steps') {
      if (typeof item !== 'number' || !Number.isSafeInteger(item) || item <= 0) issue(errors, 'INVALID_DIFFICULTY_COUNT', path + '.' + key);
    } else if (!(isText(item) || (typeof item === 'number' && Number.isFinite(item) && item > 0))) {
      issue(errors, 'INVALID_DIFFICULTY_DIMENSION', path + '.' + key);
    }
  }
}
function validateExercise(
  value: unknown, path: string, context: ExerciseContentContext,
  errors: ExerciseContentIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) { issue(errors, 'EXERCISE_MUST_BE_OBJECT', path); return; }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) issue(errors, 'INVALID_STABLE_ID', path + '.id');
  else if (seenIds.has(value.id)) issue(errors, 'DUPLICATE_EXERCISE_ID', path + '.id');
  else seenIds.add(value.id);
  if (typeof value.exercise_type !== 'string' || !EXERCISE_TYPES.has(value.exercise_type)) issue(errors, 'INVALID_EXERCISE_TYPE', path + '.exercise_type');
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) issue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  if (!isText(value.prompt_text)) issue(errors, 'PROMPT_TEXT_REQUIRED', path + '.prompt_text');
  if (!isText(value.learning_purpose)) issue(errors, 'LEARNING_PURPOSE_REQUIRED', path + '.learning_purpose');
  if (!(isText(value.evaluation_definition) || (isRecord(value.evaluation_definition) && Object.keys(value.evaluation_definition).length > 0))) {
    issue(errors, 'EVALUATION_DEFINITION_REQUIRED', path + '.evaluation_definition');
  }
  validateDifficulty(value.difficulty, path + '.difficulty', errors);
  validateRefs(value.target_vocabulary_ids, path + '.target_vocabulary_ids', errors, context.availableVocabularyIds, true);
  validateRefs(value.target_phrase_ids, path + '.target_phrase_ids', errors, context.availablePhraseIds, true);
  validateRefs(value.target_grammar_ids, path + '.target_grammar_ids', errors, context.availableGrammarIds, true);
  validateRefs(value.competency_ids, path + '.competency_ids', errors, context.availableCompetencyIds, false);
  validateRefs(value.audio_asset_ids, path + '.audio_asset_ids', errors, context.availableAudioAssetIds, true);
  if (value.exercise_type === 'listen_and_select' || value.exercise_type === 'repeat_after_listening') {
    if (!Array.isArray(value.audio_asset_ids) || value.audio_asset_ids.length === 0) {
      issue(errors, 'AUDIO_REQUIRED_FOR_EXERCISE_TYPE', path + '.audio_asset_ids');
    }
  }
  validateRefs(value.source_refs, path + '.source_refs', errors, context.availableSourceIds, false);
  if (value.accessibility_fallback !== undefined && !isText(value.accessibility_fallback)) {
    issue(errors, 'INVALID_ACCESSIBILITY_FALLBACK', path + '.accessibility_fallback');
  }
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) issue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
}

/**
 * Validates exercise identifiers, allowed exercise family, explicit difficulty
 * dimensions and reference integrity. It does not define numeric scoring scales.
 */
export function validateExerciseContentLibrary(input: Readonly<{
  exercises: readonly unknown[];
  context: ExerciseContentContext;
}>): ExerciseContentValidationResult {
  const errors: ExerciseContentIssue[] = [];
  if (!Array.isArray(input.exercises)) {
    issue(errors, 'EXERCISES_MUST_BE_ARRAY', 'exercises');
    return { structurallyValid: false, exerciseCount: 0, errors };
  }
  const keys: (keyof ExerciseContentContext)[] = [
    'availableVocabularyIds', 'availablePhraseIds', 'availableGrammarIds',
    'availableCompetencyIds', 'availableAudioAssetIds', 'availableSourceIds',
  ];
  for (const key of keys) if (!Array.isArray(input.context[key])) issue(errors, 'REFERENCE_CONTEXT_REQUIRED', 'context.' + key);
  if (input.exercises.length === 0) issue(errors, 'EMPTY_EXERCISE_LIBRARY', 'exercises');
  const seenIds = new Set<string>();
  input.exercises.forEach((exercise, index) => validateExercise(exercise, 'exercises[' + index + ']', input.context, errors, seenIds));
  return { structurallyValid: errors.length === 0, exerciseCount: input.exercises.length, errors };
}