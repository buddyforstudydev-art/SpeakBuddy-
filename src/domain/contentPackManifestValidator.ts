export type ContentPackManifestIssue = Readonly<{ code: string; path: string }>;

export type ContentPackManifestValidationResult = Readonly<{
  structurallyValid: boolean;
  manifestCount: number;
  errors: readonly ContentPackManifestIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const CEFR_LEVELS = new Set(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const BCP47 = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function issue(errors: ContentPackManifestIssue[], code: string, path: string): void {
  errors.push({ code, path });
}
function validDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function validateStringList(
  value: unknown, path: string, errors: ContentPackManifestIssue[],
  options: Readonly<{ required: boolean; identifiers: boolean; allowed?: ReadonlySet<string>; allowEmpty?: boolean }>,
): void {
  if ((value === undefined || value === null) && !options.required) return;
  if (!Array.isArray(value)) { issue(errors, 'EXPECTED_ARRAY', path); return; }
  if (options.required && !options.allowEmpty && value.length === 0) issue(errors, 'ARRAY_MUST_NOT_BE_EMPTY', path);
  const seen = new Set<string>();
  value.forEach((item, index) => {
    const valid = typeof item === 'string' &&
      (options.identifiers ? STABLE_ID.test(item) : isText(item));
    if (!valid) { issue(errors, options.identifiers ? 'INVALID_STABLE_ID' : 'EXPECTED_NON_EMPTY_TEXT', path + '[' + index + ']'); return; }
    if (seen.has(item)) issue(errors, 'DUPLICATE_VALUE', path + '[' + index + ']');
    else seen.add(item);
    if (options.allowed && !options.allowed.has(item)) issue(errors, 'UNSUPPORTED_VALUE', path + '[' + index + ']');
  });
}

function validateManifest(value: unknown, path: string, errors: ContentPackManifestIssue[], seenIds: Set<string>): void {
  if (!isRecord(value)) { issue(errors, 'MANIFEST_MUST_BE_OBJECT', path); return; }
  if (!isText(value.schema_version)) issue(errors, 'SCHEMA_VERSION_REQUIRED', path + '.schema_version');
  if (typeof value.pack_id !== 'string' || !STABLE_ID.test(value.pack_id)) issue(errors, 'INVALID_STABLE_ID', path + '.pack_id');
  else if (seenIds.has(value.pack_id)) issue(errors, 'DUPLICATE_PACK_ID', path + '.pack_id');
  else seenIds.add(value.pack_id);
  if (!isText(value.pack_type)) issue(errors, 'PACK_TYPE_REQUIRED', path + '.pack_type');
  if (typeof value.pack_version !== 'string' || !SEMVER.test(value.pack_version)) issue(errors, 'INVALID_PACK_VERSION', path + '.pack_version');
  if (typeof value.url !== 'string' || !/^https:\/\//i.test(value.url)) issue(errors, 'HTTPS_PACK_URL_REQUIRED', path + '.url');
  if (typeof value.size_bytes !== 'number' || !Number.isSafeInteger(value.size_bytes) || value.size_bytes <= 0) {
    issue(errors, 'INVALID_PACK_SIZE', path + '.size_bytes');
  }
  if (typeof value.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(value.sha256)) {
    issue(errors, 'INVALID_SHA256', path + '.sha256');
  }
  if (typeof value.minimum_app_version !== 'string' || !SEMVER.test(value.minimum_app_version)) {
    issue(errors, 'INVALID_MINIMUM_APP_VERSION', path + '.minimum_app_version');
  }
  if (value.minimum_ram_mb !== undefined && value.minimum_ram_mb !== null &&
      (typeof value.minimum_ram_mb !== 'number' || !Number.isSafeInteger(value.minimum_ram_mb) || value.minimum_ram_mb <= 0)) {
    issue(errors, 'INVALID_MINIMUM_RAM', path + '.minimum_ram_mb');
  }
  validateStringList(value.languages, path + '.languages', errors, { required: true, identifiers: false });
  if (Array.isArray(value.languages)) {
    value.languages.forEach((language, index) => {
      if (typeof language === 'string' && !BCP47.test(language)) issue(errors, 'INVALID_LANGUAGE_TAG', path + '.languages[' + index + ']');
    });
  }
  validateStringList(value.dependencies, path + '.dependencies', errors, { required: true, identifiers: true, allowEmpty: true });
  if (!isText(value.content_schema_version)) issue(errors, 'CONTENT_SCHEMA_VERSION_REQUIRED', path + '.content_schema_version');
  if (!isText(value.curriculum_version)) issue(errors, 'CURRICULUM_VERSION_REQUIRED', path + '.curriculum_version');
  validateStringList(value.cefr_level_coverage, path + '.cefr_level_coverage', errors, {
    required: true, identifiers: false, allowed: CEFR_LEVELS,
  });
  if (value.content_revision_range !== undefined && value.content_revision_range !== null && !isText(value.content_revision_range)) {
    issue(errors, 'INVALID_CONTENT_REVISION_RANGE', path + '.content_revision_range');
  }
  if (value.release_date !== undefined && value.release_date !== null && !validDate(value.release_date)) {
    issue(errors, 'INVALID_RELEASE_DATE', path + '.release_date');
  }
  validateStringList(value.deprecated_content_ids, path + '.deprecated_content_ids', errors, { required: false, identifiers: true });
  validateStringList(value.replaced_content_ids, path + '.replaced_content_ids', errors, { required: false, identifiers: true });
}

/**
 * Validates manifest metadata only. It does not download, hash, install, sign
 * or publish a pack. Actual file size/hash verification remains a build/runtime gate.
 */
export function validateContentPackManifests(input: Readonly<{
  manifests: readonly unknown[];
}>): ContentPackManifestValidationResult {
  const errors: ContentPackManifestIssue[] = [];
  if (!Array.isArray(input.manifests)) {
    issue(errors, 'MANIFESTS_MUST_BE_ARRAY', 'manifests');
    return { structurallyValid: false, manifestCount: 0, errors };
  }
  if (input.manifests.length === 0) issue(errors, 'EMPTY_MANIFEST_LIST', 'manifests');
  const seenIds = new Set<string>();
  input.manifests.forEach((manifest, index) => validateManifest(manifest, 'manifests[' + index + ']', errors, seenIds));
  return { structurallyValid: errors.length === 0, manifestCount: input.manifests.length, errors };
}