export type DeviceDiagnostics = {
  manufacturer: string;
  brand: string;
  model: string;
  device: string;
  androidRelease: string;
  apiLevel: number;
  logicalProcessorCores: number;
  supportedAbis: string[];
  totalRamBytes: number;
  availableRamBytes: number;
  isLowRamDevice: boolean;
  appMemoryClassMb: number;
  totalStorageBytes: number;
  availableStorageBytes: number;
  capturedAtEpochMs: number;
};

export type DeviceDiagnosticsSupport = {
  supported: boolean;
  reason?: string;
};
