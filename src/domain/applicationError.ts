export type ApplicationErrorCategory =
  | 'permission'
  | 'network'
  | 'storage'
  | 'content'
  | 'model'
  | 'database'
  | 'lifecycle'
  | 'safety'
  | 'validation'
  | 'unknown';

export type ApplicationErrorRecoverability =
  | 'retry'
  | 'fallback'
  | 'user_action'
  | 'terminal_for_feature';

export type ApplicationErrorCode =
  | 'AUDIO_PERMISSION_DENIED'
  | 'AUDIO_CAPTURE_FAILED'
  | 'AUDIO_ROUTE_UNAVAILABLE'
  | 'LOW_CONFIDENCE_INPUT'
  | 'DATABASE_BUSY'
  | 'DATABASE_READ_FAILED'
  | 'DATABASE_WRITE_FAILED'
  | 'DATABASE_MIGRATION_FAILED'
  | 'DATABASE_CORRUPT'
  | 'CONTENT_NOT_FOUND'
  | 'CONTENT_INVALID'
  | 'PACK_NOT_AVAILABLE'
  | 'PACK_INCOMPATIBLE'
  | 'PACK_INTEGRITY_FAILED'
  | 'PACK_INSTALL_FAILED'
  | 'NETWORK_UNAVAILABLE'
  | 'MODEL_UNAVAILABLE'
  | 'MODEL_LOAD_FAILED'
  | 'MODEL_OUTPUT_INVALID'
  | 'SAFETY_OUTPUT_BLOCKED'
  | 'VALIDATION_FAILED'
  | 'LIFECYCLE_INTERRUPTED'
  | 'UNKNOWN';

export type ApplicationErrorContext = Readonly<{
  feature?: 'onboarding' | 'learning' | 'lesson' | 'practice' | 'vocabulary' | 'progress' | 'speech' | 'packs' | 'profile' | 'settings';
  route?: string;
  retryCount?: number;
  packId?: string;
  schemaVersion?: number;
}>;

export type ApplicationError = Readonly<{
  code: ApplicationErrorCode;
  category: ApplicationErrorCategory;
  recoverability: ApplicationErrorRecoverability;
  retryable: boolean;
  correlationId: string;
  safeMessageKey: string;
  context?: ApplicationErrorContext;
}>;

export type ApplicationErrorDescriptor = Omit<ApplicationError, 'retryable'> & {
  retryable?: boolean;
};

export function createApplicationError(
  descriptor: ApplicationErrorDescriptor,
): ApplicationError {
  return {
    code: descriptor.code,
    category: descriptor.category,
    recoverability: descriptor.recoverability,
    retryable: descriptor.retryable ?? descriptor.recoverability === 'retry',
    correlationId: descriptor.correlationId,
    safeMessageKey: descriptor.safeMessageKey,
    ...(descriptor.context ? { context: { ...descriptor.context } } : {}),
  };
}

export function isRetryableApplicationError(error: ApplicationError): boolean {
  return error.retryable && error.recoverability === 'retry';
}
