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

    void Promise.resolve().then(async () => {
      // Effects are cleaned up before the first microtask in some fast
      // navigation paths. Do not start storage/network work for a stale view.
      if (!active) return;

      try {
        const value = await load();
        if (active) setState({ status: 'success', value });
      } catch (error: unknown) {
        if (!active) return;
        const safeError = getSafeAsyncResourceError(error);
        setState(safeError ? { status: 'error', error: safeError } : { status: 'error' });
      }
    });

    return () => {
      active = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}
