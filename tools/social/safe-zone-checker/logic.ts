import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import { coveredShare, SAFE_ZONES, SCREEN } from "../_kit/safe-zones";

/** How a picture or video of another shape is put on the screen. */
export type Placing = "whole" | "fill";

/** Works out where a picture or video lies on the screen. With `fill`, it reaches beyond the edges. */
export const placeOn = ({ width, height }: Size, placing: Placing): Rect => {
  const ratios = [SCREEN.width / width, SCREEN.height / height];
  const scale = placing === "fill" ? Math.max(...ratios) : Math.min(...ratios);
  const size = { width: width * scale, height: height * scale };
  return {
    x: (SCREEN.width - size.width) / 2,
    y: (SCREEN.height - size.height) / 2,
    ...size,
  };
};

export type AreaCheck = { id: string; name: string; share: number };

/** Tells for each app how much of an area is covered. */
export const checkArea = (area: Rect): AreaCheck[] =>
  SAFE_ZONES.filter(({ id }) => id !== "all").map(({ id, name, parts }) => ({
    id,
    name,
    share: coveredShare(area, parts),
  }));

/** Puts a share into words. */
export const shareText = (share: number): string => {
  if (share <= 0) return "Free";
  if (share >= 0.995) return "Fully covered";
  return `${Math.max(1, Math.round(share * 100))}% covered`;
};

/** Writes seconds as minutes and seconds. */
export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
