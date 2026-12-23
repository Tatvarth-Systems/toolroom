import { wholeOf, type Rect, type Size } from "./size-plan";
import { coverRect } from "./tiles";

/** One picture of a moving one, and how long it is shown in milliseconds. */
export type Shot = { index: number; delay: number };

/** Most pictures that a GIF is made from. */
export const MOST_SHOTS = 300;

/** Works out in which order pictures are shown and for how long. */
export const planShots = (
  count: number,
  {
    delay,
    hold,
    isBounce,
    isReversed,
  }: {
    delay: number;
    /** Extra time for the last picture. */
    hold: number;
    /** Goes back again after the last one. */
    isBounce: boolean;
    isReversed: boolean;
  },
): Shot[] => {
  const there = Array.from({ length: count }, (_, index) =>
    isReversed ? count - 1 - index : index,
  );
  // The ends are shown once, or they would seem to stick.
  const back = isBounce ? there.slice(1, -1).toReversed() : [];
  return [...there, ...back].map((index, place) => ({
    index,
    delay: place === count - 1 ? delay + hold : delay,
  }));
};

/** Works out which part of a picture goes where on the frame. */
export const placeShot = (
  picture: Size,
  frame: Size,
  fit: "cover" | "contain",
): { from: Rect; to: Rect } => {
  if (fit === "cover")
    return {
      from: coverRect(picture, frame, { x: 0.5, y: 0.5, zoom: 1 }),
      to: wholeOf(frame),
    };
  const scale = Math.min(
    frame.width / picture.width,
    frame.height / picture.height,
  );
  const [width, height] = [
    Math.max(1, Math.round(picture.width * scale)),
    Math.max(1, Math.round(picture.height * scale)),
  ];
  return {
    from: wholeOf(picture),
    to: {
      x: Math.round((frame.width - width) / 2),
      y: Math.round((frame.height - height) / 2),
      width,
      height,
    },
  };
};

/** Finds the size of the frames from the shape of the first picture. A picture is never enlarged for it. */
export const frameSize = (
  first: Size,
  longest: number,
  ratio = first.width / first.height,
): Size => {
  const side = Math.min(longest, Math.max(first.width, first.height));
  return {
    width: Math.max(1, Math.round(side * Math.min(1, ratio))),
    height: Math.max(1, Math.round(side / Math.max(1, ratio))),
  };
};
