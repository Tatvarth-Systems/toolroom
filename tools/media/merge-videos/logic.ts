/** Tells how much of a clip is seen and heard at a moment, from 0 to 1, when clips go through black in between. */
export const edgeShare = (
  time: number,
  length: number,
  fade: number,
  { isFirst, isLast }: { isFirst: boolean; isLast: boolean },
): number => {
  // Very short clips would otherwise never be fully visible.
  const span = Math.min(fade, length / 2);
  if (span <= 0) return 1;
  const start = isFirst ? 1 : time / span;
  const end = isLast ? 1 : (length - time) / span;
  return Math.max(0, Math.min(1, start, end));
};
