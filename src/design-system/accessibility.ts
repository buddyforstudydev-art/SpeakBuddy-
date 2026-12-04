import type { AccessibilityRole } from 'react-native';

export type AppTextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyLarge'
  | 'bodySmall'
  | 'caption';

export type PanelState = 'empty' | 'error' | 'offline' | 'loading' | 'notice';

export function resolveTextAccessibilityRole(
  variant: AppTextVariant,
  explicitRole?: AccessibilityRole,
): AccessibilityRole | undefined {
  if (explicitRole) return explicitRole;
  return variant === 'display' || variant === 'h1' || variant === 'h2' || variant === 'h3'
    ? 'header'
    : undefined;
}

export function resolvePanelAccessibility(state: PanelState): {
  role: AccessibilityRole;
  liveRegion: 'assertive' | 'polite';
  busy: boolean;
} {
  return {
    role: state === 'error' ? 'alert' : 'summary',
    liveRegion: state === 'error' ? 'assertive' : 'polite',
    busy: state === 'loading',
  };
}
