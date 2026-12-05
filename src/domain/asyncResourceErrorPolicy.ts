import {
  isApplicationError,
  isRetryableApplicationError,
  type ApplicationError,
} from './applicationError';

/**
 * Copies a validated plain application-error envelope across an async boundary.
 * Raw Error instances and arbitrary rejection values are deliberately discarded.
 */
export function getSafeAsyncResourceError(value: unknown): ApplicationError | undefined {
  try {
    if (
      typeof value !== 'object'
      || value === null
      || Array.isArray(value)
      || value instanceof Error
      || Object.getPrototypeOf(value) !== Object.prototype
      || !isApplicationError(value)
    ) {
      return undefined;
    }

    const context = value.context ? Object.freeze({ ...value.context }) : undefined;
    return Object.freeze({
      code: value.code,
      category: value.category,
      recoverability: value.recoverability,
      retryable: value.retryable,
      correlationId: value.correlationId,
      safeMessageKey: value.safeMessageKey,
      ...(context ? { context } : {}),
    });
  } catch {
    // Rejection values may be arbitrary objects (including proxies/getters).
    // A failed normalization must never replace the original load failure.
    return undefined;
  }
}

/**
 * Unknown failures retain the generic retry path. Typed failures are retryable
 * only when the stable application policy explicitly says so. Corrupt local
 * storage is always terminal for this feature, regardless of a malformed flag.
 */
export function shouldOfferAsyncResourceRetry(error?: ApplicationError): boolean {
  if (!error) return true;
  if (error.code === 'DATABASE_CORRUPT') return false;
  return isRetryableApplicationError(error);
}
