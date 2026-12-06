export const RESPONSIVE_NAVIGATION_BREAKPOINT = 768;
export const MAX_SCREEN_CONTENT_WIDTH = 960;

export type ResponsiveNavigation = Readonly<{
  position: 'left' | 'bottom';
  variant: 'material' | 'uikit';
  labelPosition: 'beside-icon' | 'below-icon';
}>;

export type ResponsiveScreenLayout = Readonly<{
  horizontalPadding: number;
  maxWidth: number;
}>;

/**
 * The 768dp compact-width threshold switches navigation to a tablet rail.
 * useWindowDimensions recalculates this when a foldable changes posture or
 * a resizable app window changes size.
 */
export function resolveResponsiveNavigation(width: number): ResponsiveNavigation {
  const wide = Number.isFinite(width) && width >= RESPONSIVE_NAVIGATION_BREAKPOINT;
  return {
    position: wide ? 'left' : 'bottom',
    variant: wide ? 'material' : 'uikit',
    labelPosition: wide ? 'beside-icon' : 'below-icon',
  };
}

/** Keeps wide layouts readable while retaining full-width phone screens. */
export function resolveResponsiveScreenLayout(width: number): ResponsiveScreenLayout {
  const wide = Number.isFinite(width) && width >= RESPONSIVE_NAVIGATION_BREAKPOINT;
  return {
    horizontalPadding: wide ? 32 : 20,
    maxWidth: MAX_SCREEN_CONTENT_WIDTH,
  };
}