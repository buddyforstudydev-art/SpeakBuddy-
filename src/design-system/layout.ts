export type ScreenPadding = {
  paddingTop: number;
  paddingBottom: number;
};

export function resolveScreenPadding(
  topInset: number,
  bottomInset: number,
  minimumTop: number,
  minimumBottom: number,
): ScreenPadding {
  const safeTop = Number.isFinite(topInset) ? Math.max(0, topInset) : 0;
  const safeBottom = Number.isFinite(bottomInset) ? Math.max(0, bottomInset) : 0;

  return {
    paddingTop: Math.max(safeTop, minimumTop),
    paddingBottom: Math.max(safeBottom, minimumBottom),
  };
}
