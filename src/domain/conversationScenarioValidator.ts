export type ConversationScenarioIssue = Readonly<{ code: string; path: string }>;

export type ConversationScenarioContext = Readonly<{
  availableVocabularyIds: readonly string[];
  availablePhraseIds: readonly string[];
  availableGrammarIds: readonly string[];
  availableDialogueIds: readonly string[];
}>;

export type ConversationScenarioValidationResult = Readonly<{
  structurallyValid: boolean;
  scenarioCount: number;
  errors: readonly ConversationScenarioIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function issue(errors: ConversationScenarioIssue[], code: string, path: string): void {
  errors.push({ code, path });
}
function validLevelRange(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().replace(/[–—]/g, '-').replace(/\s+to\s+/i, '-');
  if (CEFR_LEVELS.includes(normalized)) return true;
  return CEFR_LEVELS.some((start) => CEFR_LEVELS.some((end) => normalized === start + '-' + end));
}
function validateList(value: unknown, path: string, errors: ConversationScenarioIssue[], required: boolean): void {
  if ((value === undefined || value === null) && !required) return;
  if (!Array.isArray(value)) { issue(errors, 'EXPECTED_ARRAY', path); return; }
  if (required && value.length === 0) issue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  value.forEach((item, index) => {
    if (!isText(item)) { issue(errors, 'EXPECTED_NON_EMPTY_TEXT', path + '[' + index + ']'); return; }
    if (seen.has(item)) issue(errors, 'DUPLICATE_VALUE', path + '[' + index + ']');
    else seen.add(item);
  });
}
function validateRefs(
  value: unknown, path: string, errors: ConversationScenarioIssue[],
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
function validateScenario(
  value: unknown, path: string, context: ConversationScenarioContext,
  errors: ConversationScenarioIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) { issue(errors, 'SCENARIO_MUST_BE_OBJECT', path); return; }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) issue(errors, 'INVALID_STABLE_ID', path + '.id');
  else if (seenIds.has(value.id)) issue(errors, 'DUPLICATE_SCENARIO_ID', path + '.id');
  else seenIds.add(value.id);
  if (!isText(value.title)) issue(errors, 'TITLE_REQUIRED', path + '.title');
  if (!validLevelRange(value.cefr_level_range)) issue(errors, 'INVALID_CEFR_LEVEL_RANGE', path + '.cefr_level_range');
  validateList(value.learning_objectives, path + '.learning_objectives', errors, true);
  for (const field of ['setting', 'learner_role', 'tutor_role', 'task_goal', 'opening_prompt'] as const) {
    if (!isText(value[field])) issue(errors, 'REQUIRED_TEXT', path + '.' + field);
  }
  validateList(value.required_communicative_moves, path + '.required_communicative_moves', errors, true);
  validateRefs(value.target_vocabulary_ids, path + '.target_vocabulary_ids', errors, context.availableVocabularyIds, true);
  validateRefs(value.target_phrase_ids, path + '.target_phrase_ids', errors, context.availablePhraseIds, true);
  validateRefs(value.grammar_focus_ids, path + '.grammar_focus_ids', errors, context.availableGrammarIds, true);
  if (!Array.isArray(value.branch_rules) || value.branch_rules.length === 0 ||
      value.branch_rules.some((rule) => !(isText(rule) || (isRecord(rule) && Object.keys(rule).length > 0)))) {
    issue(errors, 'BRANCH_RULES_REQUIRED', path + '.branch_rules');
  }
  if (typeof value.fallback_dialogue_id !== 'string' || !STABLE_ID.test(value.fallback_dialogue_id) ||
      !context.availableDialogueIds.includes(value.fallback_dialogue_id)) {
    issue(errors, 'MISSING_FALLBACK_DIALOGUE', path + '.fallback_dialogue_id');
  }
  validateList(value.success_criteria, path + '.success_criteria', errors, true);
  validateList(value.safety_notes, path + '.safety_notes', errors, true);
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) {
    issue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
  }
}

/**
 * Structural validation only. It cannot assess whether a scenario is culturally
 * safe, non-sensitive, linguistically suitable or pedagogically approved.
 */
export function validateConversationScenarioLibrary(input: Readonly<{
  scenarios: readonly unknown[];
  context: ConversationScenarioContext;
}>): ConversationScenarioValidationResult {
  const errors: ConversationScenarioIssue[] = [];
  if (!Array.isArray(input.scenarios)) {
    issue(errors, 'SCENARIOS_MUST_BE_ARRAY', 'scenarios');
    return { structurallyValid: false, scenarioCount: 0, errors };
  }
  const keys: (keyof ConversationScenarioContext)[] = [
    'availableVocabularyIds', 'availablePhraseIds', 'availableGrammarIds', 'availableDialogueIds',
  ];
  for (const key of keys) if (!Array.isArray(input.context[key])) issue(errors, 'REFERENCE_CONTEXT_REQUIRED', 'context.' + key);
  if (input.scenarios.length === 0) issue(errors, 'EMPTY_SCENARIO_LIBRARY', 'scenarios');
  const seenIds = new Set<string>();
  input.scenarios.forEach((scenario, index) => validateScenario(scenario, 'scenarios[' + index + ']', input.context, errors, seenIds));
  return { structurallyValid: errors.length === 0, scenarioCount: input.scenarios.length, errors };
}