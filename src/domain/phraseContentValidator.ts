export type PhraseContentIssue = Readonly<{ code: string; path: string }>;

export type PhraseContentValidationContext = Readonly<{
  availableSourceIds: readonly string[];
  availableDialogueIds: readonly string[];
  availablePronunciationReferenceIds?: readonly string[];
}>;

export type PhraseContentValidationResult = Readonly<{
  structurallyValid: boolean;
  phraseCount: number;
  errors: readonly PhraseContentIssue[];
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

function addIssue(errors: PhraseContentIssue[], code: string, path: string): void {
  errors.push({ code, path });
}

function validateTextList(
  value: unknown, path: string, errors: PhraseContentIssue[], required: boolean,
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

function validateIdList(
  value: unknown, path: string, errors: PhraseContentIssue[],
  availableIds: readonly string[], required: boolean, missingCode: string,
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
    if (seen.has(item)) addIssue(errors, 'DUPLICATE_REFERENCE', path + '[' + index + ']');
    else seen.add(item);
    result.push(item);
    if (!availableIds.includes(item)) addIssue(errors, missingCode, path + '[' + index + ']');
  });
  return result;
}

function validatePhrase(
  value: unknown, path: string, context: PhraseContentValidationContext,
  errors: PhraseContentIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) {
    addIssue(errors, 'PHRASE_MUST_BE_OBJECT', path);
    return;
  }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) {
    addIssue(errors, 'INVALID_STABLE_ID', path + '.id');
  } else if (seenIds.has(value.id)) {
    addIssue(errors, 'DUPLICATE_PHRASE_ID', path + '.id');
  } else {
    seenIds.add(value.id);
  }
  if (!isNonEmptyText(value.text)) addIssue(errors, 'PHRASE_TEXT_REQUIRED', path + '.text');
  if (!isNonEmptyText(value.phrase_type)) addIssue(errors, 'PHRASE_TYPE_REQUIRED', path + '.phrase_type');
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) {
    addIssue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  }
  if (!isNonEmptyText(value.meaning_en)) addIssue(errors, 'ENGLISH_MEANING_REQUIRED', path + '.meaning_en');
  if (!isNonEmptyText(value.meaning_hi)) addIssue(errors, 'HINDI_MEANING_REQUIRED', path + '.meaning_hi');
  if (!isNonEmptyText(value.register)) addIssue(errors, 'REGISTER_REQUIRED', path + '.register');
  validateTextList(value.situation_tags, path + '.situation_tags', errors, true);
  validateIdList(value.example_dialogue_ids, path + '.example_dialogue_ids', errors, context.availableDialogueIds, true, 'MISSING_DIALOGUE_REFERENCE');
  validateTextList(value.accepted_variants, path + '.accepted_variants', errors, false);
  if (value.pronunciation_reference !== undefined && value.pronunciation_reference !== null) {
    const id = value.pronunciation_reference;
    if (typeof id !== 'string' || !STABLE_ID.test(id)) {
      addIssue(errors, 'INVALID_STABLE_ID', path + '.pronunciation_reference');
    } else if (!context.availablePronunciationReferenceIds ||
               !context.availablePronunciationReferenceIds.includes(id)) {
      addIssue(errors, 'MISSING_PRONUNCIATION_REFERENCE', path + '.pronunciation_reference');
    }
  }
  validateIdList(value.source_refs, path + '.source_refs', errors, context.availableSourceIds, true, 'MISSING_SOURCE_REFERENCE');
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) {
    addIssue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
  }
}

/**
 * Validates phrase-library structure and catalogue references only.
 * It does not approve linguistic labels such as idiom/collocation, nor license use.
 */
export function validatePhraseContentLibrary(input: Readonly<{
  phrases: readonly unknown[];
  context: PhraseContentValidationContext;
}>): PhraseContentValidationResult {
  const errors: PhraseContentIssue[] = [];
  if (!Array.isArray(input.phrases)) {
    addIssue(errors, 'PHRASES_MUST_BE_ARRAY', 'phrases');
    return { structurallyValid: false, phraseCount: 0, errors };
  }
  if (!Array.isArray(input.context.availableSourceIds)) addIssue(errors, 'SOURCE_CONTEXT_REQUIRED', 'context.availableSourceIds');
  if (!Array.isArray(input.context.availableDialogueIds)) addIssue(errors, 'DIALOGUE_CONTEXT_REQUIRED', 'context.availableDialogueIds');
  if (input.context.availablePronunciationReferenceIds !== undefined &&
      !Array.isArray(input.context.availablePronunciationReferenceIds)) {
    addIssue(errors, 'PRONUNCIATION_CONTEXT_INVALID', 'context.availablePronunciationReferenceIds');
  }
  if (input.phrases.length === 0) addIssue(errors, 'EMPTY_PHRASE_LIBRARY', 'phrases');
  const seenIds = new Set<string>();
  input.phrases.forEach((phrase, index) => {
    validatePhrase(phrase, 'phrases[' + index + ']', input.context, errors, seenIds);
  });
  return { structurallyValid: errors.length === 0, phraseCount: input.phrases.length, errors };
}