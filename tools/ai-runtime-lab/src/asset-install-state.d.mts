export type AssetInstallState =
  | 'planned'
  | 'downloading'
  | 'downloaded-unverified'
  | 'verified'
  | 'failed'
  | 'removing';

export const ASSET_INSTALL_STATES: readonly AssetInstallState[];

export function canTransitionAssetInstallState(
  fromState: string,
  toState: string,
): boolean;

export function assertAssetInstallTransition(
  fromState: string,
  toState: string,
): void;
