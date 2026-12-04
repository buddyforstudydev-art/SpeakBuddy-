export type DialogueContentIssue = Readonly<{ code: string; path: string }>;

export type DialogueContentContext = Readonly<{
  availableScenarioIds: readonly string[];
  availableVocabularyIds: readonly string[];
  availablePhraseIds: readonly string[];
  availableGrammarIds: readonly string[];
  availableAudioAssetIds: readonly string[];
  availableSourceIds: readonly string[];
}>;

export type DialogueContentValidationResult = Readonly<{
  structurallyValid: boolean;
  dialogueCount: number;
  errors: readonly DialogueContentIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function issue(errors: DialogueContentIssue[], code: string, path: string): void {
  errors.push({ code, path });
}
function validateRefList(
  value: unknown, path: string, errors: DialogueContentIssue[],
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
function validateQuestion(value: unknown, path: string, errors: DialogueContentIssue[], seenIds: Set<string>): void {
  if (!isRecord(value)) { issue(errors, 'QUESTION_MUST_BE_OBJECT', path); return; }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) issue(errors, 'INVALID_STABLE_ID', path + '.id');
  else if (seenIds.has(value.id)) issue(errors, 'DUPLICATE_QUESTION_ID', path + '.id');
  else seenIds.add(value.id);
  if (!isText(value.prompt_text)) issue(errors, 'QUESTION_PROMPT_REQUIRED', path + '.prompt_text');
  if (value.answer_key_required !== undefined && typeof value.answer_key_required !== 'boolean') {
    issue(errors, 'INVALID_ANSWER_KEY_FLAG', path + '.answer_key_required');
  }
  if (value.answer_key_required === true &&
      !(isText(value.answer_key) || (Array.isArray(value.answer_key) && value.answer_key.length > 0))) {
    issue(errors, 'ANSWER_KEY_REQUIRED', path + '.answer_key');
  }
  if (Array.isArray(value.accepted_answers) && value.accepted_answers.some((answer) => !isText(answer))) {
    issue(errors, 'INVALID_ACCEPTED_ANSWERS', path + '.accepted_answers');
  }
}
function validateDialogue(
  value: unknown, path: string, context: DialogueContentContext,
  errors: DialogueContentIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) { issue(errors, 'DIALOGUE_MUST_BE_OBJECT', path); return; }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) issue(errors, 'INVALID_STABLE_ID', path + '.id');
  else if (seenIds.has(value.id)) issue(errors, 'DUPLICATE_DIALOGUE_ID', path + '.id');
  else seenIds.add(value.id);
  if (!isText(value.title)) issue(errors, 'TITLE_REQUIRED', path + '.title');
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) issue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  if (typeof value.scenario_id !== 'string' || !STABLE_ID.test(value.scenario_id) || !context.availableScenarioIds.includes(value.scenario_id)) {
    issue(errors, 'MISSING_SCENARIO_REFERENCE', path + '.scenario_id');
  }
  if (!Array.isArray(value.learning_objectives) || value.learning_objectives.length === 0 || value.learning_objectives.some((x) => !isText(x))) {
    issue(errors, 'LEARNING_OBJECTIVES_REQUIRED', path + '.learning_objectives');
  }
  if (!Array.isArray(value.turns) || value.turns.length < 2) {
    issue(errors, 'DIALOGUE_TURNS_REQUIRED', path + '.turns');
  } else {
    value.turns.forEach((turn, index) => {
      const turnPath = path + '.turns[' + index + ']';
      if (!isRecord(turn)) { issue(errors, 'TURN_MUST_BE_OBJECT', turnPath); return; }
      if (typeof turn.speaker_id !== 'string' || !STABLE_ID.test(turn.speaker_id)) issue(errors, 'INVALID_SPEAKER_ID', turnPath + '.speaker_id');
      if (!isText(turn.text)) issue(errors, 'TURN_TEXT_REQUIRED', turnPath + '.text');
      if (turn.audio_asset_id !== undefined && turn.audio_asset_id !== null) {
        if (typeof turn.audio_asset_id !== 'string' || !STABLE_ID.test(turn.audio_asset_id) ||
            !context.availableAudioAssetIds.includes(turn.audio_asset_id)) issue(errors, 'MISSING_TURN_AUDIO_ASSET', turnPath + '.audio_asset_id');
      }
      if (turn.teaching_annotation !== undefined && turn.teaching_annotation !== null && !isText(turn.teaching_annotation)) {
        issue(errors, 'INVALID_TEACHING_ANNOTATION', turnPath + '.teaching_annotation');
      }
    });
  }
  validateRefList(value.target_vocabulary_ids, path + '.target_vocabulary_ids', errors, context.availableVocabularyIds, true);
  validateRefList(value.target_phrase_ids, path + '.target_phrase_ids', errors, context.availablePhraseIds, true);
  validateRefList(value.target_grammar_ids, path + '.target_grammar_ids', errors, context.availableGrammarIds, true);
  validateRefList(value.audio_asset_ids, path + '.audio_asset_ids', errors, context.availableAudioAssetIds, true);
  if (!Array.isArray(value.comprehension_questions)) {
    issue(errors, 'COMPREHENSION_QUESTIONS_REQUIRED', path + '.comprehension_questions');
  } else {
    const questionIds = new Set<string>();
    value.comprehension_questions.forEach((question, index) => validateQuestion(question, path + '.comprehension_questions[' + index + ']', errors, questionIds));
  }
  if (!Array.isArray(value.practice_variants)) {
    issue(errors, 'PRACTICE_VARIANTS_REQUIRED', path + '.practice_variants');
  } else if (value.practice_variants.some((variant) =>
    !(isText(variant) || (isRecord(variant) && Object.keys(variant).length > 0)))) {
    issue(errors, 'INVALID_PRACTICE_VARIANT', path + '.practice_variants');
  }
  validateRefList(value.source_refs, path + '.source_refs', errors, context.availableSourceIds, false);
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) issue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
}

/**
 * Checks the authored dialogue structure and references only. It does not
 * generate tutor text or judge naturalness, level fit, safety or licence status.
 */
export function validateDialogueContentLibrary(input: Readonly<{
  dialogues: readonly unknown[];
  context: DialogueContentContext;
}>): DialogueContentValidationResult {
  const errors: DialogueContentIssue[] = [];
  if (!Array.isArray(input.dialogues)) {
    issue(errors, 'DIALOGUES_MUST_BE_ARRAY', 'dialogues');
    return { structurallyValid: false, dialogueCount: 0, errors };
  }
  const keys: (keyof DialogueContentContext)[] = [
    'availableScenarioIds', 'availableVocabularyIds', 'availablePhraseIds',
    'availableGrammarIds', 'availableAudioAssetIds', 'availableSourceIds',
  ];
  for (const key of keys) if (!Array.isArray(input.context[key])) issue(errors, 'REFERENCE_CONTEXT_REQUIRED', 'context.' + key);
  if (input.dialogues.length === 0) issue(errors, 'EMPTY_DIALOGUE_LIBRARY', 'dialogues');
  const seenIds = new Set<string>();
  input.dialogues.forEach((dialogue, index) => validateDialogue(dialogue, 'dialogues[' + index + ']', input.context, errors, seenIds));
  return { structurallyValid: errors.length === 0, dialogueCount: input.dialogues.length, errors };
}