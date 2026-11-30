export type ModelPackCategory = 'vad' | 'stt' | 'llm' | 'tts';
export type ModelPackRole = 'selected-baseline' | 'fallback' | 'optional';
export type ModelPackLicenseReviewStatus =
  | 'needs-artifact-review'
  | 'approved'
  | 'blocked';

export type ModelPackArtifact = {
  modelVersion: string | null;
  fileName: string | null;
  sizeBytes: number | null;
  sha256: string | null;
  downloadUrl: string | null;
};

export type ModelPack = {
  id: string;
  name: string;
  category: ModelPackCategory;
  role: ModelPackRole;
  provider: string;
  variant: string;
  targetTiers: string[];
  runtime: string;
  notes: string;
  artifact: ModelPackArtifact;
  license: {
    declaredSpdx: string | null;
    licenseUrl: string | null;
    redistributionAllowed: boolean | null;
    reviewStatus: ModelPackLicenseReviewStatus;
  };
};

export type ModelPackManifest = {
  schemaVersion: number;
  packs: ModelPack[];
};

export const MODEL_PACK_MANIFEST_SCHEMA_VERSION: 1;
export const MODEL_PACKS: readonly ModelPack[];
export const MODEL_PACK_MANIFEST: Readonly<ModelPackManifest>;
