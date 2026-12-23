import type { Pose } from "../_kit/paint";
import {
  flip,
  turnBy,
  UPRIGHT,
  wholeOf,
  type Rect,
  type Size,
} from "../_kit/size-plan";
import { LOOKS, PLAIN_TONE, type Tone } from "../_kit/tone";

/** Everything that was changed on a photo. */
export type Edit = Pose & {
  tone: Tone;
  /** Area to keep, in shares of the turned picture from 0 to 1. Without it, all of it stays. */
  area?: Rect;
};

export const UNTOUCHED: Edit = { tone: PLAIN_TONE, turn: UPRIGHT, tilt: 0 };

/** Gives the marked area in pixels of the turned picture. */
export const toPixels = (area: Rect | undefined, size: Size): Rect =>
  area
    ? {
        x: area.x * size.width,
        y: area.y * size.height,
        width: area.width * size.width,
        height: area.height * size.height,
      }
    : wholeOf(size);

/** Writes an area of pixels as shares, which stay right when the picture is tilted. */
export const toShares = (rect: Rect, size: Size): Rect => ({
  x: rect.x / size.width,
  y: rect.y / size.height,
  width: rect.width / size.width,
  height: rect.height / size.height,
});

/** Turns the photo by a quarter, together with the marked area. */
export const turnEdit = (edit: Edit, by: 1 | -1): Edit => {
  const { area } = edit;
  return {
    ...edit,
    turn: turnBy(edit.turn, by),
    ...(area && {
      area: {
        x: by === 1 ? 1 - area.y - area.height : area.y,
        y: by === 1 ? area.x : 1 - area.x - area.width,
        width: area.height,
        height: area.width,
      },
    }),
  };
};

/** Swaps left and right, together with the marked area. */
export const mirrorEdit = (edit: Edit): Edit => ({
  ...edit,
  turn: flip(edit.turn, "across"),
  tilt: edit.tilt ? -edit.tilt : 0,
  ...(edit.area && {
    area: { ...edit.area, x: 1 - edit.area.x - edit.area.width },
  }),
});

/** Finds the ready-made look that the sliders match. */
export const lookOf = (tone: Tone): string | undefined =>
  LOOKS.find((look) =>
    (Object.keys(PLAIN_TONE) as (keyof Tone)[]).every(
      (key) => tone[key] === (look.tone[key] ?? 0),
    ),
  )?.name;
