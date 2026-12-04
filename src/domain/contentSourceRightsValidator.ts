export type ContentSourceIssue = Readonly<{ code: string; path: string }>;
export type RightsDecision = 'yes' | 'no' | 'unclear';
export type ContentSourceApproval = 'pending' | 'approved' | 'rejected';

export type ContentSourceRightsRecord = Readonly<{
  id: string;
  source_provider: string;
  resource_id: string;
  author_creator?: string | null;
  license_name_version: string;
  license_evidence_url?: string | null;
  archived_license_evidence_ref?: string | null;
  commercial_use_permitted: RightsDecision;
  modification_permitted: RightsDecision;
  redistribution_permitted: RightsDecision;
  attribution_required: boolean;
  attribution_text?: string | null;
  share_alike_obligations: string;
  derivative_obligations: string;
  model_voice_dataset_restrictions: string;
  date_checked: string;
  reviewer: string;
  approval_status: ContentSourceApproval;
  affected_content_ids: readonly string[];
}>;

export type ContentSourceValidationResult = Readonly<{
  structurallyValid: boolean;
  sourceCount: number;
  errors: readonly ContentSourceIssue[];
}>;

export type ContentSourceReleaseDecision = Readonly<{
  sourceId: string;
  status: 'eligible_for_release_review' | 'blocked';
  reasonCodes: readonly string[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const RIGHTS_DECISIONS = new Set(['yes', 'no', 'unclear']);
const APPROVALS = new Set(['pending', 'approved', 'rejected']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function issue(errors: ContentSourceIssue[], code: string, path: string): void {
  errors.push({ code, path });
}
function validDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function validateSource(
  value: unknown, path: string, errors: ContentSourceIssue[], seenIds: Set<string>,
): void {
  if (!isRecord(value)) { issue(errors, 'SOURCE_MUST_BE_OBJECT', path); return; }
  if (typeof value.id !== 'string' || !STABLE_ID.test(value.id)) issue(errors, 'INVALID_STABLE_ID', path + '.id');
  else if (seenIds.has(value.id)) issue(errors, 'DUPLICATE_SOURCE_ID', path + '.id');
  else seenIds.add(value.id);
  for (const field of ['source_provider', 'resource_id', 'license_name_version', 'share_alike_obligations', 'derivative_obligations', 'model_voice_dataset_restrictions', 'reviewer'] as const) {
    if (!isText(value[field])) issue(errors, 'REQUIRED_TEXT', path + '.' + field);
  }
  if (value.author_creator !== undefined && value.author_creator !== null && !isText(value.author_creator)) {
    issue(errors, 'INVALID_AUTHOR_CREATOR', path + '.author_creator');
  }
  const evidenceUrl = value.license_evidence_url;
  const evidenceRef = value.archived_license_evidence_ref;
  const validUrl = typeof evidenceUrl === 'string' && /^https?:\/\//i.test(evidenceUrl);
  const validArchiveRef = isText(evidenceRef);
  if (!validUrl && !validArchiveRef) issue(errors, 'LICENSE_EVIDENCE_REQUIRED', path + '.license_evidence_url');
  for (const field of ['commercial_use_permitted', 'modification_permitted', 'redistribution_permitted'] as const) {
    if (typeof value[field] !== 'string' || !RIGHTS_DECISIONS.has(value[field] as string)) {
      issue(errors, 'INVALID_RIGHTS_DECISION', path + '.' + field);
    }
  }
  if (typeof value.attribution_required !== 'boolean') issue(errors, 'ATTRIBUTION_FLAG_REQUIRED', path + '.attribution_required');
  if (value.attribution_required === true && !isText(value.attribution_text)) {
    issue(errors, 'ATTRIBUTION_TEXT_REQUIRED', path + '.attribution_text');
  }
  if (!validDate(value.date_checked)) issue(errors, 'INVALID_DATE_CHECKED', path + '.date_checked');
  if (typeof value.approval_status !== 'string' || !APPROVALS.has(value.approval_status)) {
    issue(errors, 'INVALID_APPROVAL_STATUS', path + '.approval_status');
  }
  if (!Array.isArray(value.affected_content_ids) || value.affected_content_ids.length === 0) {
    issue(errors, 'AFFECTED_CONTENT_IDS_REQUIRED', path + '.affected_content_ids');
  } else {
    const seen = new Set<string>();
    value.affected_content_ids.forEach((id, index) => {
      if (typeof id !== 'string' || !STABLE_ID.test(id)) issue(errors, 'INVALID_STABLE_ID', path + '.affected_content_ids[' + index + ']');
      else if (seen.has(id)) issue(errors, 'DUPLICATE_AFFECTED_CONTENT_ID', path + '.affected_content_ids[' + index + ']');
      else seen.add(id);
    });
  }
}

/**
 * Validates the auditable source/rights metadata required by the content policy.
 * It cannot interpret contracts or substitute for a designated legal reviewer.
 */
export function validateContentSourceRegistry(input: Readonly<{
  sources: readonly unknown[];
}>): ContentSourceValidationResult {
  const errors: ContentSourceIssue[] = [];
  if (!Array.isArray(input.sources)) {
    issue(errors, 'SOURCES_MUST_BE_ARRAY', 'sources');
    return { structurallyValid: false, sourceCount: 0, errors };
  }
  if (input.sources.length === 0) issue(errors, 'EMPTY_SOURCE_REGISTRY', 'sources');
  const seenIds = new Set<string>();
  input.sources.forEach((source, index) => validateSource(source, 'sources[' + index + ']', errors, seenIds));
  return { structurallyValid: errors.length === 0, sourceCount: input.sources.length, errors };
}

/**
 * A gate only: eligibility for a later release review is not a release approval.
 * Commercial use and redistribution must be explicitly permitted; unclear is blocked.
 */
export function evaluateContentSourceReleaseReadiness(input: Readonly<{
  sources: readonly ContentSourceRightsRecord[];
  modifiedSourceIds?: readonly string[];
}>): Readonly<{ decisions: readonly ContentSourceReleaseDecision[]; allEligibleForReleaseReview: boolean }> {
  const modifiedIds = new Set(input.modifiedSourceIds ?? []);
  const decisions = input.sources.map((source): ContentSourceReleaseDecision => {
    const reasons: string[] = [];
    if (!source || typeof source.id !== 'string' || !STABLE_ID.test(source.id)) {
      return { sourceId: 'invalid-source', status: 'blocked', reasonCodes: ['INVALID_SOURCE_RECORD'] };
    }
    if (source.commercial_use_permitted !== 'yes') reasons.push(
      source.commercial_use_permitted === 'no' ? 'COMMERCIAL_USE_PROHIBITED' : 'COMMERCIAL_USE_UNCLEAR',
    );
    if (source.redistribution_permitted !== 'yes') reasons.push(
      source.redistribution_permitted === 'no' ? 'REDISTRIBUTION_PROHIBITED' : 'REDISTRIBUTION_UNCLEAR',
    );
    if (modifiedIds.has(source.id) && source.modification_permitted !== 'yes') reasons.push(
      source.modification_permitted === 'no' ? 'MODIFICATION_PROHIBITED' : 'MODIFICATION_UNCLEAR',
    );
    if (source.attribution_required && !isText(source.attribution_text)) reasons.push('ATTRIBUTION_TEXT_MISSING');
    if (source.approval_status !== 'approved') reasons.push('RIGHTS_REVIEW_NOT_APPROVED');
    return {
      sourceId: source.id,
      status: reasons.length === 0 ? 'eligible_for_release_review' : 'blocked',
      reasonCodes: reasons,
    };
  });
  return {
    decisions,
    allEligibleForReleaseReview: decisions.length > 0 && decisions.every((item) => item.status === 'eligible_for_release_review'),
  };
}