export type CaptureStopReason =
  | 'duration_reached'
  | 'user'
  | 'app_background'
  | 'screen_unmounted'
  | 'module_destroyed';

export type PcmCaptureDiagnostics = {
  requestedDurationMs: number;
  wallDurationMs: number;
  sampleRateHz: number;
  privacySensitiveCapture: boolean;
  channelCount: 1;
  bitsPerSample: 16;
  frameDurationMs: 30;
  frameSamples: 480;
  samplesCaptured: number;
  completeFramesCaptured: number;
  partialSamples: number;
  capturedAudioDurationMs: number;
  rms: number;
  peak: number;
  stopReason: CaptureStopReason;
  rawAudioPersisted: false;
  rawPcmReturnedToJavaScript: false;
};
