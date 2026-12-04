export type SpeakingTaskIssue = Readonly<{ code: string; path: string }>;

export type SpeakingTaskValidationContext = Readonly<{
  availableVocabularyIds: readonly string[];
  availablePhraseIds: readonly string[];
  availableGrammarIds: readonly string[];
  availableRubricIds: readonly string[];
  availableAudioAssetIds: readonly string[];
  availableCompetencyIds: readonly string[];
}>;

export type SpeakingTaskValidationResult = Readonly<{
  structurallyValid: boolean;
  taskCount: number;
  errors: readonly SpeakingTaskIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const TASK_TYPES = new Set([
  'repeat', 'read_aloud', 'sentence_completion', 'quick_fire_qa',
  'guided_dialogue', 'free_response', 'role_play',
]);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function addIssue(errors: SpeakingTaskIssue[], code: string, path: string): void {
  errors.push({ code, path });
}

function validateReferences(
  value: unknown, path: string, errors: SpeakingTaskIssue[],
  available: readonly string[], required: boolean, allowEmpty = false,
): string[] {
  if ((value === undefined || value === null) && !required) return [];
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_REFERENCE_ARRAY', path);
    return [];
  }
  if (required && !allowEmpty && value.length === 0) addIssue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  const result: string[] = [];
  value.forEach((item, index) => {
    if (typeof item !== 'string' || !STABLE_ID.test(item)) {
      addIssue(errors, 'INVALID_STABLE_ID', path + '[' + index + ']');
      return;
    }
    if (seen.has(item)) addIssue(errors, 'DUPLICATE_REFERENCE', path + '[' + index + ']');
    else seen.add(item);
    result.push(item);
    if (!available.includes(item)) addIssue(errors, 'MISSING_REFERENCE', path + '[' + index + ']');
  });
  return result;
}

function validateTask(
  value: unknown, path: string, context: SpeakingTaskValidationContext,
  errors: SpeakingTaskIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) {
    addIssue(errors, 'TASK_MUST_BE_OBJECT', path);
    return;
  }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) {
    addIssue(errors, 'INVALID_STABLE_ID', path + '.id');
  } else if (seenIds.has(value.id)) {
    addIssue(errors, 'DUPLICATE_TASK_ID', path + '.id');
  } else {
    seenIds.add(value.id);
  }
  if (typeof value.task_type !== 'string' || !TASK_TYPES.has(value.task_type)) {
    addIssue(errors, 'INVALID_TASK_TYPE', path + '.task_type');
  }
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) {
    addIssue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  }
  if (!isNonEmptyText(value.prompt_text)) addIssue(errors, 'PROMPT_TEXT_REQUIRED', path + '.prompt_text');
  if (!isNonEmptyText(value.expected_response_guidance)) {
    addIssue(errors, 'EXPECTED_RESPONSE_GUIDANCE_REQUIRED', path + '.expected_response_guidance');
  }
  if (value.accepted_response_patterns !== undefined &&
      (!Array.isArray(value.accepted_response_patterns) ||
       value.accepted_response_patterns.some((pattern) => !isNonEmptyText(pattern)))) {
    addIssue(errors, 'INVALID_ACCEPTED_RESPONSE_PATTERNS', path + '.accepted_response_patterns');
  }

  validateReferences(value.target_vocabulary_ids, path + '.target_vocabulary_ids', errors, context.availableVocabularyIds, true, true);
  validateReferences(value.target_phrase_ids, path + '.target_phrase_ids', errors, context.availablePhraseIds, true, true);
  validateReferences(value.target_grammar_ids, path + '.target_grammar_ids', errors, context.availableGrammarIds, true, true);
  validateReferences(value.competency_ids, path + '.competency_ids', errors, context.availableCompetencyIds, true);

  if (value.prompt_audio_asset_id !== undefined && value.prompt_audio_asset_id !== null) {
    const assetId = value.prompt_audio_asset_id;
    if (typeof assetId !== 'string' || !STABLE_ID.test(assetId)) {
      addIssue(errors, 'INVALID_STABLE_ID', path + '.prompt_audio_asset_id');
    } else if (!context.availableAudioAssetIds.includes(assetId)) {
      addIssue(errors, 'MISSING_AUDIO_ASSET', path + '.prompt_audio_asset_id');
    }
  }
  if (value.time_limit_seconds !== undefined &&
      (typeof value.time_limit_seconds !== 'number' ||
       !Number.isSafeInteger(value.time_limit_seconds) || value.time_limit_seconds <= 0)) {
    addIssue(errors, 'INVALID_TIME_LIMIT', path + '.time_limit_seconds');
  }
  if (!isRecord(value.retry_policy) || Object.keys(value.retry_policy).length === 0) {
    addIssue(errors, 'RETRY_POLICY_REQUIRED', path + '.retry_policy');
  }
  if (typeof value.evaluation_rubric_id !== 'string' ||
      !STABLE_ID.test(value.evaluation_rubric_id) ||
      !context.availableRubricIds.includes(value.evaluation_rubric_id)) {
    addIssue(errors, 'MISSING_EVALUATION_RUBRIC', path + '.evaluation_rubric_id');
  }
  if (!isNonEmptyText(value.accessibility_fallback)) {
    addIssue(errors, 'ACCESSIBILITY_FALLBACK_REQUIRED', path + '.accessibility_fallback');
  }
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) {
    addIssue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
  }
}

/**
 * Validates the speaking-task metadata contract and linked catalogue references.
 * It does not score a response, validate the linguistic content of a prompt,
 * or imply that a referenced rubric is approved for diagnostic placement.
 */
export function validateSpeakingTaskLibrary(input: Readonly<{
  tasks: readonly unknown[];
  context: SpeakingTaskValidationContext;
}>): SpeakingTaskValidationResult {
  const errors: SpeakingTaskIssue[] = [];
  if (!Array.isArray(input.tasks)) {
    addIssue(errors, 'TASKS_MUST_BE_ARRAY', 'tasks');
    return { structurallyValid: false, taskCount: 0, errors };
  }
  const contextKeys: (keyof SpeakingTaskValidationContext)[] = [
    'availableVocabularyIds', 'availablePhraseIds', 'availableGrammarIds',
    'availableRubricIds', 'availableAudioAssetIds', 'availableCompetencyIds',
  ];
  for (const key of contextKeys) {
    if (!Array.isArray(input.context[key])) addIssue(errors, 'REFERENCE_CONTEXT_REQUIRED', 'context.' + key);
  }
  if (input.tasks.length === 0) addIssue(errors, 'EMPTY_SPEAKING_TASK_LIBRARY', 'tasks');
  const seenIds = new Set<string>();
  input.tasks.forEach((task, index) => {
    validateTask(task, 'tasks[' + index + ']', input.context, errors, seenIds);
  });
  return { structurallyValid: errors.length === 0, taskCount: input.tasks.length, errors };
}