export type DeviceTier = 'Tier L' | 'Tier M candidate' | 'Tier H' | 'Unclassified';

export function classifyRamTier(totalRamBytes: number): DeviceTier;
export function formatBytes(bytes: number): string;
