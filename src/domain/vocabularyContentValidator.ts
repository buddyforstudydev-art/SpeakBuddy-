export type VocabularyContentIssue = Readonly<{ code: string; path: string }>;

export type VocabularyContentValidationContext = Readonly<{
  availableSourceIds: readonly string[];
  availableExampleSentenceIds: readonly string[];
  supportedPronunciationLocales?: readonly string[];
}>;

export type VocabularyContentPackValidationInput = Readonly<{
  entries: readonly unknown[];
  context: VocabularyContentValidationContext;
}>;

export type VocabularyContentPackValidationResult = Readonly<{
  structurallyValid: boolean;
  entryCount: number;
  errors: readonly VocabularyContentIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2']);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);
const REVIEW_DECISIONS = new Set(['pending', 'approved', 'rejected', 'not_applicable']);
const LICENSING_DECISIONS = new Set(['pending', 'approved', 'rejected', 'not_applicable_original']);
const LOCALE_TAG = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStableId(value: unknown): value is string {
  return typeof value === 'string' && STABLE_ID.test(value);
}

function addIssue(errors: VocabularyContentIssue[], code: string, path: string): void {
  errors.push({ code, path });
}

function validateUniqueStringArray(
  value: unknown,
  path: string,
  errors: VocabularyContentIssue[],
  options: Readonly<{ required: boolean; identifiers: boolean }>,
): string[] {
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_STRING_ARRAY', path);
    return [];
  }
  if (options.required && value.length === 0) addIssue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  const values: string[] = [];
  value.forEach((item, index) => {
    const valid = options.identifiers ? isStableId(item) : isNonEmptyText(item);
    if (!valid) {
      addIssue(errors, options.identifiers ? 'INVALID_STABLE_ID' : 'EMPTY_TEXT', path + '[' + index + ']');
      return;
    }
    if (seen.has(item)) addIssue(errors, 'DUPLICATE_VALUE', path + '[' + index + ']');
    else seen.add(item);
    values.push(item);
  });
  return values;
}

function validateVocabularyEntry(
  value: unknown,
  path: string,
  context: VocabularyContentValidationContext,
  errors: VocabularyContentIssue[],
  seenEntryIds: Set<string>,
  seenSenseIds: Set<string>,
): void {
  if (!isRecord(value)) {
    addIssue(errors, 'ENTRY_MUST_BE_OBJECT', path);
    return;
  }

  if (value.schema_version !== '1.0') addIssue(errors, 'UNSUPPORTED_SCHEMA_VERSION', path + '.schema_version');

  if (!isStableId(value.id)) {
    addIssue(errors, 'INVALID_STABLE_ID', path + '.id');
  } else if (seenEntryIds.has(value.id)) {
    addIssue(errors, 'DUPLICATE_ENTRY_ID', path + '.id');
  } else {
    seenEntryIds.add(value.id);
  }

  if (!isNonEmptyText(value.lemma)) addIssue(errors, 'REQUIRED_TEXT', path + '.lemma');
  if (!isNonEmptyText(value.part_of_speech)) addIssue(errors, 'REQUIRED_TEXT', path + '.part_of_speech');
  if (typeof value.cefr_level !== 'string' || !CEFR_LEVELS.has(value.cefr_level)) {
    addIssue(errors, 'INVALID_CEFR_LEVEL', path + '.cefr_level');
  }
  const topicTags = validateUniqueStringArray(value.topic_tags, path + '.topic_tags', errors, { required: true, identifiers: false });
  if (!Array.isArray(value.senses) || value.senses.length === 0) {
    addIssue(errors, 'SENSES_REQUIRED', path + '.senses');
  } else {
    value.senses.forEach((sense, senseIndex) => {
      const sensePath = path + '.senses[' + senseIndex + ']';
      if (!isRecord(sense)) {
        addIssue(errors, 'SENSE_MUST_BE_OBJECT', sensePath);
        return;
      }
      if (!isStableId(sense.sense_id)) {
        addIssue(errors, 'INVALID_STABLE_ID', sensePath + '.sense_id');
      } else if (seenSenseIds.has(sense.sense_id)) {
        addIssue(errors, 'DUPLICATE_SENSE_ID', sensePath + '.sense_id');
      } else {
        seenSenseIds.add(sense.sense_id);
      }
      if (!isNonEmptyText(sense.definition_en)) addIssue(errors, 'REQUIRED_TEXT', sensePath + '.definition_en');
      if (!isNonEmptyText(sense.definition_hi)) addIssue(errors, 'HINDI_DEFINITION_REQUIRED', sensePath + '.definition_hi');
      const exampleIds = validateUniqueStringArray(
        sense.example_sentence_ids,
        sensePath + '.example_sentence_ids',
        errors,
        { required: false, identifiers: true },
      );
      exampleIds.forEach((id, index) => {
        if (!context.availableExampleSentenceIds.includes(id)) {
          addIssue(errors, 'MISSING_EXAMPLE_SENTENCE_REFERENCE', sensePath + '.example_sentence_ids[' + index + ']');
        }
      });
    });
  }

  if (value.forms !== undefined && !Array.isArray(value.forms)) {
    addIssue(errors, 'FORMS_MUST_BE_ARRAY', path + '.forms');
  }

  if (!isRecord(value.pronunciation)) {
    addIssue(errors, 'PRONUNCIATION_REQUIRED', path + '.pronunciation');
  } else {
    const ipa = value.pronunciation.ipa;
    const ipaWrapped = typeof ipa === 'string' && ipa.length >= 3 &&
      ((ipa.startsWith('/') && ipa.endsWith('/')) || (ipa.startsWith('[') && ipa.endsWith(']')));
    if (!ipaWrapped) addIssue(errors, 'INVALID_IPA_WRAPPER', path + '.pronunciation.ipa');
    const locale = value.pronunciation.locale;
    if (typeof locale !== 'string' || !LOCALE_TAG.test(locale)) {
      addIssue(errors, 'INVALID_LOCALE_TAG', path + '.pronunciation.locale');
    } else if (context.supportedPronunciationLocales && !context.supportedPronunciationLocales.includes(locale)) {
      addIssue(errors, 'UNSUPPORTED_PRONUNCIATION_LOCALE', path + '.pronunciation.locale');
    }
    const primaryStressSyllable = value.pronunciation.primary_stress_syllable;
    if (primaryStressSyllable !== undefined &&
      (typeof primaryStressSyllable !== 'number' ||
        !Number.isSafeInteger(primaryStressSyllable) || primaryStressSyllable < 1)) {
      addIssue(errors, 'INVALID_STRESS_SYLLABLE', path + '.pronunciation.primary_stress_syllable');
    }
  }

  const sourceRefs = validateUniqueStringArray(value.source_refs, path + '.source_refs', errors, { required: true, identifiers: true });
  sourceRefs.forEach((id, index) => {
    if (!context.availableSourceIds.includes(id)) {
      addIssue(errors, 'MISSING_SOURCE_REFERENCE', path + '.source_refs[' + index + ']');
    }
  });

  if (!Number.isSafeInteger(value.content_version) || Number(value.content_version) < 1) {
    addIssue(errors, 'INVALID_CONTENT_VERSION', path + '.content_version');
  }

  if (!isRecord(value.review)) {
    addIssue(errors, 'REVIEW_METADATA_REQUIRED', path + '.review');
    return;
  }

  const reviewStatus = value.review.status;
  if (typeof reviewStatus !== 'string' || !REVIEW_STATUSES.has(reviewStatus)) {
    addIssue(errors, 'INVALID_REVIEW_STATUS', path + '.review.status');
  }
  for (const field of ['linguistic', 'level_fit', 'hindi'] as const) {
    if (typeof value.review[field] !== 'string' || !REVIEW_DECISIONS.has(value.review[field] as string)) {
      addIssue(errors, 'INVALID_REVIEW_DECISION', path + '.review.' + field);
    }
  }
  const licensing = value.review.licensing;
  if (typeof licensing !== 'string' || !LICENSING_DECISIONS.has(licensing)) {
    addIssue(errors, 'INVALID_LICENSING_DECISION', path + '.review.licensing');
  }
  const approvedBy = validateUniqueStringArray(
    value.review.approved_by,
    path + '.review.approved_by',
    errors,
    { required: false, identifiers: true },
  );
  if (reviewStatus === 'approved') {
    const checksComplete = value.review.linguistic === 'approved' &&
      value.review.level_fit === 'approved' &&
      value.review.hindi === 'approved' &&
      (licensing === 'approved' || licensing === 'not_applicable_original') &&
      approvedBy.length > 0;
    if (!checksComplete) addIssue(errors, 'APPROVAL_REVIEW_INCOMPLETE', path + '.review');
  }

  // Topic tags are validated above; bind the local variable so pack-level checks can evolve without changing entry shape.
  void topicTags;
}

/**
 * Validates the draft 1.0 vocabulary record shape described in the content-library specification.
 * Structural validity is not linguistic, pedagogical, licensing or release approval.
 */
export function validateVocabularyContentPack(
  input: VocabularyContentPackValidationInput,
): VocabularyContentPackValidationResult {
  const errors: VocabularyContentIssue[] = [];
  if (!Array.isArray(input.entries)) {
    addIssue(errors, 'ENTRIES_MUST_BE_ARRAY', 'entries');
    return { structurallyValid: false, entryCount: 0, errors };
  }
  if (!Array.isArray(input.context.availableSourceIds)) addIssue(errors, 'SOURCE_CONTEXT_REQUIRED', 'context.availableSourceIds');
  if (!Array.isArray(input.context.availableExampleSentenceIds)) addIssue(errors, 'EXAMPLE_CONTEXT_REQUIRED', 'context.availableExampleSentenceIds');
  if (input.entries.length === 0) addIssue(errors, 'EMPTY_CONTENT_PACK', 'entries');
  const seenEntryIds = new Set<string>();
  const seenSenseIds = new Set<string>();
  input.entries.forEach((entry, index) => {
    validateVocabularyEntry(
      entry,
      'entries[' + index + ']',
      input.context,
      errors,
      seenEntryIds,
      seenSenseIds,
    );
  });
  return {
    structurallyValid: errors.length === 0,
    entryCount: input.entries.length,
    errors,
  };
}