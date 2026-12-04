export type AssessmentDefinitionIssue = Readonly<{ code: string; path: string }>;

export type AssessmentDefinitionContext = Readonly<{
  availableCompetencyIds: readonly string[];
  availableTaskIds: readonly string[];
  availableRubricIds: readonly string[];
  availablePassMasteryPolicyRefs: readonly string[];
}>;

export type AssessmentDefinitionValidationResult = Readonly<{
  structurallyValid: boolean;
  assessmentCount: number;
  errors: readonly AssessmentDefinitionIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CEFR_LEVELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const ASSESSMENT_TYPES = new Set([
  'diagnostic_placement', 'formative_check', 'unit_check', 'review_check', 'weekly_progress',
]);
const REVIEW_STATUSES = new Set(['draft', 'reviewed', 'approved', 'deprecated']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function addIssue(errors: AssessmentDefinitionIssue[], code: string, path: string): void {
  errors.push({ code, path });
}

function validateReferenceList(
  value: unknown, path: string, errors: AssessmentDefinitionIssue[],
  availableIds: readonly string[],
): void {
  if (!Array.isArray(value)) {
    addIssue(errors, 'EXPECTED_REFERENCE_ARRAY', path);
    return;
  }
  if (value.length === 0) addIssue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  value.forEach((item, index) => {
    if (typeof item !== 'string' || !STABLE_ID.test(item)) {
      addIssue(errors, 'INVALID_STABLE_ID', path + '[' + index + ']');
      return;
    }
    if (seen.has(item)) addIssue(errors, 'DUPLICATE_REFERENCE', path + '[' + index + ']');
    else seen.add(item);
    if (!availableIds.includes(item)) addIssue(errors, 'MISSING_REFERENCE', path + '[' + index + ']');
  });
}

function validateCefrRange(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().replace(/[–—]/g, '-').replace(/\s+to\s+/i, '-');
  const parts = normalized.split('-').map((part) => part.trim());
  return parts.length >= 1 && parts.length <= 2 && parts.every((part) => CEFR_LEVELS.includes(part));
}

function validateAssessment(
  value: unknown, path: string, context: AssessmentDefinitionContext,
  errors: AssessmentDefinitionIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) {
    addIssue(errors, 'ASSESSMENT_MUST_BE_OBJECT', path);
    return;
  }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) {
    addIssue(errors, 'INVALID_STABLE_ID', path + '.id');
  } else if (seenIds.has(value.id)) {
    addIssue(errors, 'DUPLICATE_ASSESSMENT_ID', path + '.id');
  } else {
    seenIds.add(value.id);
  }
  if (typeof value.assessment_type !== 'string' || !ASSESSMENT_TYPES.has(value.assessment_type)) {
    addIssue(errors, 'INVALID_ASSESSMENT_TYPE', path + '.assessment_type');
  }
  if (!validateCefrRange(value.cefr_level_or_range)) {
    addIssue(errors, 'INVALID_CEFR_LEVEL_OR_RANGE', path + '.cefr_level_or_range');
  }
  validateReferenceList(value.competency_ids, path + '.competency_ids', errors, context.availableCompetencyIds);
  validateReferenceList(value.task_ids, path + '.task_ids', errors, context.availableTaskIds);
  if (typeof value.time_budget_seconds !== 'number' ||
      !Number.isSafeInteger(value.time_budget_seconds) || value.time_budget_seconds <= 0) {
    addIssue(errors, 'INVALID_TIME_BUDGET', path + '.time_budget_seconds');
  }
  if (typeof value.scoring_rubric_id !== 'string' ||
      !STABLE_ID.test(value.scoring_rubric_id) ||
      !context.availableRubricIds.includes(value.scoring_rubric_id)) {
    addIssue(errors, 'MISSING_SCORING_RUBRIC', path + '.scoring_rubric_id');
  }
  if (typeof value.pass_or_mastery_policy_ref !== 'string' ||
      !STABLE_ID.test(value.pass_or_mastery_policy_ref) ||
      !context.availablePassMasteryPolicyRefs.includes(value.pass_or_mastery_policy_ref)) {
    addIssue(errors, 'MISSING_PASS_MASTERY_POLICY', path + '.pass_or_mastery_policy_ref');
  }
  if (!isRecord(value.retry_policy) || Object.keys(value.retry_policy).length === 0) {
    addIssue(errors, 'RETRY_POLICY_REQUIRED', path + '.retry_policy');
  }
  if (!Array.isArray(value.evidence_requirements) || value.evidence_requirements.length === 0 ||
      value.evidence_requirements.some((item) => !isNonEmptyText(item))) {
    addIssue(errors, 'EVIDENCE_REQUIREMENTS_REQUIRED', path + '.evidence_requirements');
  }
  if (!Number.isSafeInteger(value.version) || Number(value.version) < 1) {
    addIssue(errors, 'INVALID_ASSESSMENT_VERSION', path + '.version');
  }
  if (typeof value.review_status !== 'string' || !REVIEW_STATUSES.has(value.review_status)) {
    addIssue(errors, 'INVALID_REVIEW_STATUS', path + '.review_status');
  }
}

/**
 * Validates the shape and references of assessment definitions.
 * It never converts task points to CEFR or creates an approval/mastery decision.
 */
export function validateAssessmentDefinitions(input: Readonly<{
  assessments: readonly unknown[];
  context: AssessmentDefinitionContext;
}>): Readonly<{ structurallyValid: boolean; assessmentCount: number; errors: readonly AssessmentDefinitionIssue[] }> {
  const errors: AssessmentDefinitionIssue[] = [];
  if (!Array.isArray(input.assessments)) {
    addIssue(errors, 'ASSESSMENTS_MUST_BE_ARRAY', 'assessments');
    return { structurallyValid: false, assessmentCount: 0, errors };
  }
  const keys: (keyof AssessmentDefinitionContext)[] = [
    'availableCompetencyIds', 'availableTaskIds', 'availableRubricIds', 'availablePassMasteryPolicyRefs',
  ];
  for (const key of keys) {
    if (!Array.isArray(input.context[key])) addIssue(errors, 'REFERENCE_CONTEXT_REQUIRED', 'context.' + key);
  }
  if (input.assessments.length === 0) addIssue(errors, 'EMPTY_ASSESSMENT_LIBRARY', 'assessments');
  const seenIds = new Set<string>();
  input.assessments.forEach((assessment, index) => {
    validateAssessment(assessment, 'assessments[' + index + ']', input.context, errors, seenIds);
  });
  return { structurallyValid: errors.length === 0, assessmentCount: input.assessments.length, errors };
}