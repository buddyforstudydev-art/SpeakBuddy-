export const ANDROID_BACK_DOUBLE_PRESS_WINDOW_MS = 2000;

export type AndroidBackDecision =
  | 'delegate'
  | 'navigate-learn'
  | 'show-exit-hint'
  | 'exit-app';

const learnerTabs = new Set(['learn', 'practice', 'words', 'progress', 'me']);

/**
 * Resolves Android hardware-Back behaviour for the five learner tab roots.
 * Nested routes are left to Expo Router so their normal stack history is preserved.
 */
export function resolveAndroidBackDecision(
  segments: readonly string[],
  now: number,
  lastBackPressAt: number | null,
): AndroidBackDecision {
  if (!Number.isFinite(now) || segments.length !== 2 || segments[0] !== '(tabs)') {
    return 'delegate';
  }

  const tab = segments[1];
  if (!learnerTabs.has(tab)) return 'delegate';
  if (tab !== 'learn') return 'navigate-learn';

  if (
    lastBackPressAt !== null &&
    Number.isFinite(lastBackPressAt) &&
    now >= lastBackPressAt &&
    now - lastBackPressAt <= ANDROID_BACK_DOUBLE_PRESS_WINDOW_MS
  ) {
    return 'exit-app';
  }

  return 'show-exit-hint';
}
