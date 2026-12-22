import { SQ_M_PER_SQ_FT } from "../_kit/room";

/** Usual openings: a 3 × 7 ft door and a 4 × 4 ft window. */
export const DOOR_SQ_M = 21 * SQ_M_PER_SQ_FT;
export const WINDOW_SQ_M = 16 * SQ_M_PER_SQ_FT;

/** Tin sizes most paints in India are sold in, in litres. */
const TINS = [20, 10, 4, 1] as const;

/** Finds the area to paint in a rectangular room, from sizes in metres. */
export const roomArea = (
  length: number,
  width: number,
  height: number,
  doors: number,
  windows: number,
  ceiling: boolean,
): { walls: number; openings: number; ceiling: number; total: number } => {
  const walls = 2 * (length + width) * height;
  const openings = doors * DOOR_SQ_M + windows * WINDOW_SQ_M;
  const top = ceiling ? length * width : 0;
  return { walls, openings, ceiling: top, total: walls - openings + top };
};

/** Finds the litres needed; coverage can be for one coat or for all of them together. */
export const paintNeeded = (
  area: number,
  coverage: number,
  coats: number,
  coverageIsPerCoat: boolean,
): number => (area * (coverageIsPerCoat ? coats : 1)) / coverage;

/** Picks tins that hold at least the litres needed, using the largest ones first. */
export const pickTins = (litres: number): { size: number; count: number }[] => {
  // The nudge keeps exactly 4 litres from becoming 5.
  let left = Math.ceil(litres - 1e-9);
  return TINS.flatMap((size) => {
    const count = Math.floor(left / size);
    left -= count * size;
    return count ? [{ size, count }] : [];
  });
};
