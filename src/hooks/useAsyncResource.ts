import { useCallback, useEffect, useState } from 'react';

import type { ApplicationError } from '@/domain/applicationError';
import { getSafeAsyncResourceError } from '@/domain/asyncResourceErrorPolicy';

export type AsyncResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; error?: ApplicationError }
  | { status: 'success'; value: T };

type AsyncResourceSnapshot<T> = Readonly<{
  load: () => Promise<T>;
  attempt: number;
  state: AsyncResourceState<T>;
}>;

export function useAsyncResource<T>(load: () => Promise<T>) {
  const [snapshot, setSnapshot] = useState<AsyncResourceSnapshot<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setSnapshot({ load, attempt, state: { status: 'loading' } });

    void Promise.resolve().then(async () => {
      // Effects are cleaned up before the first microtask in some fast
      // navigation paths. Do not start storage/network work for a stale view.
      if (!active) return;

      try {
        const value = await load();
        if (active) {
          setSnapshot({ load, attempt, state: { status: 'success', value } });
        }
      } catch (error: unknown) {
        if (!active) return;
        const safeError = getSafeAsyncResourceError(error);
        setSnapshot({
          load,
          attempt,
          state: safeError ? { status: 'error', error: safeError } : { status: 'error' },
        });
      }
    });

    return () => {
      active = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  // Hide a result from a previous loader identity or retry generation during
  // the render before the next effect runs. This prevents stale content from
  // flashing when a route parameter or resource key changes.
  const state: AsyncResourceState<T> =
    snapshot?.load === load && snapshot.attempt === attempt
      ? snapshot.state
      : { status: 'loading' };

  return { state, retry };
}
