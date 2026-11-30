import type {
  ModelPack,
  ModelPackManifest,
} from './model-pack-manifest.mjs';

export type ReadyModelPackArtifact = {
  modelVersion: string;
  fileName: string;
  sizeBytes: number;
  sha256: string;
  downloadUrl: string;
};

export type ModelPackReadiness = {
  pack: ModelPack | null;
  canInstall: boolean;
  blockers: string[];
  artifact: ReadyModelPackArtifact | null;
};

export function getModelPackReadiness(
  packId: string,
  manifest?: ModelPackManifest,
): ModelPackReadiness;

export function requireInstallableModelPack(
  packId: string,
  manifest?: ModelPackManifest,
): {
  pack: ModelPack;
  modelVersion: string;
  fileName: string;
  sizeBytes: number;
  sha256: string;
  downloadUrl: string;
};
