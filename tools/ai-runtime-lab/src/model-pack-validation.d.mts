import type { ModelPackManifest } from './model-pack-manifest.mjs';

export type ManifestValidationResult = {
  valid: boolean;
  errors: string[];
};

export function validateModelPackManifest(manifest: unknown): ManifestValidationResult;
export function assertValidModelPackManifest<T extends ModelPackManifest>(manifest: T): T;
