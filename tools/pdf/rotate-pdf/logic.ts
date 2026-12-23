import type { PageSize } from "../_kit/types";

/** Adds a quarter turn to the chosen pages, or to all when none is chosen. Turns are 0, 90, 180 or 270. */
export const turnPages = (
  turns: readonly number[],
  chosen: ReadonlySet<number>,
  by: number,
): number[] =>
  turns.map((turn, page) =>
    !chosen.size || chosen.has(page) ? (turn + by + 360) % 360 : turn,
  );

/** Finds the pages that lie on their side compared with most others, judged by their shape as shown. */
export const findSideways = (sizes: readonly PageSize[]): number[] => {
  const wide = sizes.flatMap(({ width, height }, page) =>
    width > height ? [page] : [],
  );
  const tall = sizes.flatMap(({ width, height }, page) =>
    width < height ? [page] : [],
  );
  return wide.length < tall.length
    ? wide
    : tall.length < wide.length
      ? tall
      : [];
};
