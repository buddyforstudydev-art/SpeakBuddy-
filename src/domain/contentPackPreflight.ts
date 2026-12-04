import { evaluateContentSourceReleaseReadiness } from './contentSourceRightsValidator';
import type { ContentSourceRightsRecord } from './contentSourceRightsValidator';

export type ContentReviewRecord = Readonly<{
  contentId: string;
  reviewStatus: 'draft' | 'reviewed' | 'approved' | 'deprecated';
  mandatoryReviewsComplete: boolean;
}>;

export type ContentAssetMeasurement = Readonly<{
  assetId: string;
  relativePath: string;
  expectedBytes: number;
  measuredBytes: number | null;
  expectedSha256: string;
  measuredSha256: string | null;
  rightsSourceId: string;
}>;

export type ContentStructureCheck = Readonly<{
  name: string;
  structurallyValid: boolean;
  errorCount: number;
}>;

export type ContentPackPreflightIssue = Readonly<{
  code: string;
  path: string;
}>;

export type ContentPackPreflightResult = Readonly<{
  decision: 'blocked' | 'ready_for_pack_build';
  readyForPackBuild: boolean;
  validationCheckCount: number;
  approvedContentCount: number;
  verifiedAssetCount: number;
  rightsDecisionCount: number;
  issues: readonly ContentPackPreflightIssue[];
}>;

const STABLE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const SHA256 = /^[a-f0-9]{64}$/i;

function addIssue(issues: ContentPackPreflightIssue[], code: string, path: string): void {
  issues.push({ code, path });
}

function isSafeRelativePath(value: string): boolean {
  if (!value || value.startsWith('/') || value.startsWith('\\') || /^[A-Za-z]:/.test(value)) return false;
  if (value.includes('\\') || value.includes('\0')) return false;
  const segments = value.split('/');
  return segments.every((segment) => segment.length > 0 && segment !== '.' && segment !== '..');
}

/**
 * Final structural/readiness gate before a content pack enters its build stage.
 * It depends on the individual schema validators and on measured bytes/digests
 * supplied by the pack tooling. It never builds, installs, publishes or releases.
 */
export function evaluateContentPackPreflight(input: Readonly<{
  manifestValidation: Readonly<{ structurallyValid: boolean; errors: readonly unknown[] }>;
  sourceRegistryValidation: Readonly<{ structurallyValid: boolean; errors: readonly unknown[] }>;
  requiredStructureCheckNames: readonly string[];
  structureChecks: readonly ContentStructureCheck[];
  requiredContentIds: readonly string[];
  contentReviews: readonly ContentReviewRecord[];
  requiredSourceIds: readonly string[];
  sources: readonly ContentSourceRightsRecord[];
  modifiedSourceIds?: readonly string[];
  requiredAssetIds: readonly string[];
  assetMeasurements: readonly ContentAssetMeasurement[];
}>): ContentPackPreflightResult {
  const issues: ContentPackPreflightIssue[] = [];
  if (!input.manifestValidation.structurallyValid || input.manifestValidation.errors.length > 0) {
    addIssue(issues, 'MANIFEST_VALIDATION_FAILED', 'manifest');
  }
  if (!input.sourceRegistryValidation.structurallyValid || input.sourceRegistryValidation.errors.length > 0) {
    addIssue(issues, 'SOURCE_REGISTRY_VALIDATION_FAILED', 'sources');
  }
  if (!Array.isArray(input.requiredStructureCheckNames) || input.requiredStructureCheckNames.length === 0) {
    addIssue(issues, 'REQUIRED_STRUCTURE_CHECK_NAMES', 'requiredStructureCheckNames');
  }
  if (!Array.isArray(input.structureChecks) || input.structureChecks.length === 0) {
    addIssue(issues, 'STRUCTURE_CHECKS_REQUIRED', 'structureChecks');
  } else {
    const seenCheckNames = new Set<string>();
    input.requiredStructureCheckNames.forEach((name, index) => {
      if (typeof name !== 'string' || !STABLE_ID.test(name.replace(/ /g, '-'))) {
        addIssue(issues, 'INVALID_REQUIRED_STRUCTURE_CHECK_NAME', 'requiredStructureCheckNames[' + index + ']');
      }
    });
    input.structureChecks.forEach((check, index) => {
      if (!check || typeof check.name !== 'string' || !STABLE_ID.test(check.name.replace(/ /g, '-'))) {
        addIssue(issues, 'INVALID_STRUCTURE_CHECK_NAME', 'structureChecks[' + index + '].name');
      } else if (seenCheckNames.has(check.name)) {
        addIssue(issues, 'DUPLICATE_STRUCTURE_CHECK_NAME', 'structureChecks[' + index + '].name');
      } else {
        seenCheckNames.add(check.name);
      }
      if (typeof check.structurallyValid !== 'boolean' ||
          !Number.isSafeInteger(check.errorCount) || check.errorCount < 0) {
        addIssue(issues, 'INVALID_STRUCTURE_CHECK_RESULT', 'structureChecks[' + index + ']');
      } else if (!check.structurallyValid || check.errorCount > 0) {
        addIssue(issues, 'CONTENT_STRUCTURE_VALIDATION_FAILED', 'structureChecks[' + index + ']');
      }
    });
    for (const requiredName of input.requiredStructureCheckNames) {
      if (!input.structureChecks.some((check) => check.name === requiredName)) {
        addIssue(issues, 'REQUIRED_STRUCTURE_CHECK_MISSING', 'structureChecks.' + requiredName);
      }
    }
  }

  const requiredContentIds = new Set<string>();
  input.requiredContentIds.forEach((id, index) => {
    if (!STABLE_ID.test(id)) addIssue(issues, 'INVALID_STABLE_ID', 'requiredContentIds[' + index + ']');
    else if (requiredContentIds.has(id)) addIssue(issues, 'DUPLICATE_REQUIRED_CONTENT_ID', 'requiredContentIds[' + index + ']');
    else requiredContentIds.add(id);
  });
  const reviewsById = new Map<string, ContentReviewRecord>();
  input.contentReviews.forEach((review, index) => {
    if (!review || !STABLE_ID.test(review.contentId)) {
      addIssue(issues, 'INVALID_CONTENT_REVIEW_ID', 'contentReviews[' + index + '].contentId');
      return;
    }
    if (reviewsById.has(review.contentId)) {
      addIssue(issues, 'DUPLICATE_CONTENT_REVIEW', 'contentReviews[' + index + '].contentId');
      return;
    }
    reviewsById.set(review.contentId, review);
  });
  let approvedContentCount = 0;
  for (const contentId of requiredContentIds) {
    const review = reviewsById.get(contentId);
    if (!review) {
      addIssue(issues, 'CONTENT_REVIEW_MISSING', 'contentReviews.' + contentId);
      continue;
    }
    if (review.reviewStatus !== 'approved' || review.mandatoryReviewsComplete !== true) {
      addIssue(issues, 'CONTENT_REVIEW_INCOMPLETE', 'contentReviews.' + contentId);
    } else {
      approvedContentCount += 1;
    }
  }

  const sourceIds = new Set<string>();
  input.sources.forEach((source, index) => {
    if (!source || !STABLE_ID.test(source.id)) {
      addIssue(issues, 'INVALID_SOURCE_RIGHTS_RECORD', 'sources[' + index + ']');
      return;
    }
    if (sourceIds.has(source.id)) addIssue(issues, 'DUPLICATE_SOURCE_RIGHTS_RECORD', 'sources[' + index + '].id');
    else sourceIds.add(source.id);
  });
  for (const sourceId of input.requiredSourceIds) {
    if (!STABLE_ID.test(sourceId)) addIssue(issues, 'INVALID_STABLE_ID', 'requiredSourceIds');
    else if (!sourceIds.has(sourceId)) addIssue(issues, 'SOURCE_RIGHTS_RECORD_MISSING', 'sources.' + sourceId);
  }
  const relevantSources = input.sources.filter((source) => input.requiredSourceIds.includes(source.id));
  const rights = evaluateContentSourceReleaseReadiness({
    sources: relevantSources,
    modifiedSourceIds: input.modifiedSourceIds,
  });
  rights.decisions.forEach((decision) => {
    if (decision.status === 'blocked') {
      decision.reasonCodes.forEach((code) => addIssue(issues, code, 'sources.' + decision.sourceId));
    }
  });

  const requiredAssetIds = new Set<string>();
  input.requiredAssetIds.forEach((id, index) => {
    if (!STABLE_ID.test(id)) addIssue(issues, 'INVALID_STABLE_ID', 'requiredAssetIds[' + index + ']');
    else if (requiredAssetIds.has(id)) addIssue(issues, 'DUPLICATE_REQUIRED_ASSET_ID', 'requiredAssetIds[' + index + ']');
    else requiredAssetIds.add(id);
  });
  const assetsById = new Map<string, ContentAssetMeasurement>();
  input.assetMeasurements.forEach((asset, index) => {
    if (!asset || !STABLE_ID.test(asset.assetId)) {
      addIssue(issues, 'INVALID_ASSET_ID', 'assetMeasurements[' + index + '].assetId');
      return;
    }
    if (assetsById.has(asset.assetId)) {
      addIssue(issues, 'DUPLICATE_ASSET_MEASUREMENT', 'assetMeasurements[' + index + '].assetId');
      return;
    }
    assetsById.set(asset.assetId, asset);
  });
  let verifiedAssetCount = 0;
  for (const assetId of requiredAssetIds) {
    const asset = assetsById.get(assetId);
    if (!asset) {
      addIssue(issues, 'ASSET_MEASUREMENT_MISSING', 'assetMeasurements.' + assetId);
      continue;
    }
    if (!isSafeRelativePath(asset.relativePath)) addIssue(issues, 'UNSAFE_ASSET_PATH', 'assetMeasurements.' + assetId + '.relativePath');
    if (!Number.isSafeInteger(asset.expectedBytes) || asset.expectedBytes <= 0 ||
        !Number.isSafeInteger(asset.measuredBytes) || asset.measuredBytes !== asset.expectedBytes) {
      addIssue(issues, 'ASSET_SIZE_MISMATCH_OR_UNMEASURED', 'assetMeasurements.' + assetId + '.bytes');
    }
    const expectedHashValid = typeof asset.expectedSha256 === 'string' && SHA256.test(asset.expectedSha256);
    const measuredHashValid = typeof asset.measuredSha256 === 'string' && SHA256.test(asset.measuredSha256);
    if (!expectedHashValid || !measuredHashValid || asset.expectedSha256.toLowerCase() !== asset.measuredSha256.toLowerCase()) {
      addIssue(issues, 'ASSET_SHA256_MISMATCH_OR_UNMEASURED', 'assetMeasurements.' + assetId + '.sha256');
    }
    if (!sourceIds.has(asset.rightsSourceId) || !input.requiredSourceIds.includes(asset.rightsSourceId)) {
      addIssue(issues, 'ASSET_RIGHTS_SOURCE_MISSING', 'assetMeasurements.' + assetId + '.rightsSourceId');
    }
    const sizeValid = Number.isSafeInteger(asset.expectedBytes) && asset.expectedBytes > 0 && asset.measuredBytes === asset.expectedBytes;
    const hashValid = expectedHashValid && measuredHashValid && asset.expectedSha256.toLowerCase() === asset.measuredSha256.toLowerCase();
    if (isSafeRelativePath(asset.relativePath) && sizeValid && hashValid && sourceIds.has(asset.rightsSourceId) && input.requiredSourceIds.includes(asset.rightsSourceId)) {
      verifiedAssetCount += 1;
    }
  }

  const readyForPackBuild = issues.length === 0 &&
    input.structureChecks.length > 0 &&
    requiredContentIds.size === approvedContentCount &&
    requiredAssetIds.size === verifiedAssetCount &&
    rights.decisions.every((decision) => decision.status === 'eligible_for_release_review');
  return {
    decision: readyForPackBuild ? 'ready_for_pack_build' : 'blocked',
    readyForPackBuild,
    validationCheckCount: input.structureChecks.length,
    approvedContentCount,
    verifiedAssetCount,
    rightsDecisionCount: rights.decisions.length,
    issues,
  };
}