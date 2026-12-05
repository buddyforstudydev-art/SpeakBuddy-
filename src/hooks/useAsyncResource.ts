import { useCallback, useEffect, useState } from 'react';

import type { ApplicationError } from '@/domain/applicationError';
import { getSafeAsyncResourceError } from '@/domain/asyncResourceErrorPolicy';

export type AsyncResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; error?: ApplicationError }
  | { status: 'success'; value: T };

export function useAsyncResource<T>(load: () => Promise<T>) {
  const [state, setState] = useState<AsyncResourceState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    void Promise.resolve()
      .then(load)
      .then(
        (value) => {
          if (active) setState({ status: 'success', value });
        },
        (error: unknown) => {
          const safeError = getSafeAsyncResourceError(error);
          if (active) {
            setState(safeError ? { status: 'error', error: safeError } : { status: 'error' });
          }
        },
      );

    return () => {
      active = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}
