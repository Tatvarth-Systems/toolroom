import type { Cover, CoverStyle } from "@/tools/security/_kit/cover";

export type Look = Pick<Cover, "style" | "round">;

/** What the next area looks like until the visitor chooses something else. */
export const DEFAULT_LOOK: Look = { style: "black", round: false };

/** Returns whether a style may let somebody work out what was underneath. */
export const isReversible = (style: CoverStyle): boolean =>
  style === "pixels" || style === "blur";

/** Changes how one area looks. */
export const restyle = (
  covers: readonly Cover[],
  id: number | undefined,
  look: Partial<Look>,
): Cover[] =>
  covers.map((cover) => (cover.id === id ? { ...cover, ...look } : cover));

/** Places an area in the middle, for adding one without a mouse. */
export const middle = (width: number, height: number) => ({
  x: width * 0.375,
  y: height * 0.375,
  width: width * 0.25,
  height: height * 0.25,
});
