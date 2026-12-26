import type { Size } from "@/tools/image/_kit/size-plan";

import { evenSize } from "../_kit/sizes";

/** Most times a GIF is played into one video. */
export const MOST_TURNS = 100;

/** Works out how often a GIF has to play until a video is long enough. */
export const turnsFor = (seconds: number, least: number): number =>
  Math.max(
    1,
    Math.min(MOST_TURNS, Math.ceil(least / Math.max(0.01, seconds) - 0.001)),
  );

/** Gives the size of the video: that of the GIF, or enlarged until its shorter side is long enough. */
export const videoSize = (size: Size, short?: number): Size => {
  const scale = short
    ? Math.max(1, short / Math.min(size.width, size.height))
    : 1;
  return evenSize({ width: size.width * scale, height: size.height * scale });
};
