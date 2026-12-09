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
  feature?: 'onboarding' | 'learning' | 'lesson' | 'practice' | 'vocabulary' | 'progress' | 'speech' | 'packs' | 'profile' | 'settings' | 'session';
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

const ERROR_CODES: readonly ApplicationErrorCode[] = [
  'AUDIO_PERMISSION_DENIED', 'AUDIO_CAPTURE_FAILED', 'AUDIO_ROUTE_UNAVAILABLE',
  'LOW_CONFIDENCE_INPUT', 'DATABASE_BUSY', 'DATABASE_READ_FAILED',
  'DATABASE_WRITE_FAILED', 'DATABASE_MIGRATION_FAILED', 'DATABASE_CORRUPT',
  'CONTENT_NOT_FOUND', 'CONTENT_INVALID', 'PACK_NOT_AVAILABLE', 'PACK_INCOMPATIBLE',
  'PACK_INTEGRITY_FAILED', 'PACK_INSTALL_FAILED', 'NETWORK_UNAVAILABLE',
  'MODEL_UNAVAILABLE', 'MODEL_LOAD_FAILED', 'MODEL_OUTPUT_INVALID',
  'SAFETY_OUTPUT_BLOCKED', 'VALIDATION_FAILED', 'LIFECYCLE_INTERRUPTED', 'UNKNOWN',
];
const ERROR_CATEGORIES: readonly ApplicationErrorCategory[] = [
  'permission', 'network', 'storage', 'content', 'model', 'database',
  'lifecycle', 'safety', 'validation', 'unknown',
];
const RECOVERABILITY_VALUES: readonly ApplicationErrorRecoverability[] = [
  'retry', 'fallback', 'user_action', 'terminal_for_feature',
];
const FEATURE_VALUES: readonly NonNullable<ApplicationErrorContext['feature']>[] = [
  'onboarding', 'learning', 'lesson', 'practice', 'vocabulary',
  'progress', 'speech', 'packs', 'profile', 'settings', 'session',
];
const ERROR_KEYS = [
  'code', 'category', 'recoverability', 'retryable', 'correlationId',
  'safeMessageKey', 'context',
] as const;
const CONTEXT_KEYS = ['feature', 'route', 'retryCount', 'packId', 'schemaVersion'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isApplicationErrorContext(value: unknown): value is ApplicationErrorContext {
  if (!isRecord(value) || !hasOnlyKeys(value, CONTEXT_KEYS)) return false;
  if ('feature' in value && !FEATURE_VALUES.includes(value.feature as NonNullable<ApplicationErrorContext['feature']>)) return false;
  if ('route' in value && !isNonEmptyString(value.route)) return false;
  if ('packId' in value && !isNonEmptyString(value.packId)) return false;
  if ('retryCount' in value && (!Number.isSafeInteger(value.retryCount) || (value.retryCount as number) < 0)) return false;
  if ('schemaVersion' in value && (!Number.isSafeInteger(value.schemaVersion) || (value.schemaVersion as number) < 1)) return false;
  return true;
}

/** Runtime guard for data crossing an application boundary. Unknown fields are rejected. */
export function isApplicationError(value: unknown): value is ApplicationError {
  if (!isRecord(value) || !hasOnlyKeys(value, ERROR_KEYS)) return false;
  if (!ERROR_CODES.includes(value.code as ApplicationErrorCode)) return false;
  if (!ERROR_CATEGORIES.includes(value.category as ApplicationErrorCategory)) return false;
  if (!RECOVERABILITY_VALUES.includes(value.recoverability as ApplicationErrorRecoverability)) return false;
  if (typeof value.retryable !== 'boolean') return false;
  if (!isNonEmptyString(value.correlationId) || !isNonEmptyString(value.safeMessageKey)) return false;
  if ('context' in value && !isApplicationErrorContext(value.context)) return false;
  return true;
}

export function createApplicationError(
  descriptor: ApplicationErrorDescriptor,
): ApplicationError {
  const candidate: ApplicationError = {
    code: descriptor.code,
    category: descriptor.category,
    recoverability: descriptor.recoverability,
    retryable: descriptor.retryable ?? descriptor.recoverability === 'retry',
    correlationId: descriptor.correlationId,
    safeMessageKey: descriptor.safeMessageKey,
    ...(descriptor.context ? { context: { ...descriptor.context } } : {}),
  };

  if (!isApplicationError(candidate)) {
    throw new TypeError('Invalid application error descriptor');
  }

  return candidate;
}

export function isRetryableApplicationError(error: ApplicationError): boolean {
  return error.retryable && error.recoverability === 'retry';
}
