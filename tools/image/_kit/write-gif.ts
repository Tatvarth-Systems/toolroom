import { GIFEncoder } from "gifenc";

import type { Bytes } from "@/tools/developer/_kit/bytes";

import type { Shot } from "./gif-plan";
import { toIndexed, type Indexed } from "./palette";
import type { Size } from "./size-plan";

type Image = Size & { data: Uint8ClampedArray };

/** Reduces a picture to few colors. A dot in a GIF is either there or not, so half see-through ones are decided here. */
export const toFrame = (image: Image, colors: number): Indexed => {
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 255) continue;
    if (data[i + 3] < 128) data.fill(0, i, i + 4);
    else data[i + 3] = 255;
  }
  return toIndexed(image, colors);
};

/** Writes frames into a GIF. A frame that is shown several times has to be given only once. */
export const writeGif = (
  frames: readonly Indexed[],
  shots: readonly Shot[],
  /** How often it plays; 0 means forever. */
  plays: number,
): Bytes => {
  const encoder = GIFEncoder();
  // Every frame has to clear the one before when something shines through.
  const isClear = frames.some(({ colors }) => colors[0][3] === 0);
  for (const { index, delay } of shots) {
    const { pixels, width, height, colors } = frames[index];
    encoder.writeFrame(pixels, width, height, {
      palette: colors.map((color) => color.slice(0, 3)),
      // Browsers slow down anything faster than 0.02 seconds.
      delay: Math.max(20, delay),
      // The file says how often it is repeated after the first time.
      repeat: plays === 0 ? 0 : plays === 1 ? -1 : plays - 1,
      ...(isClear && {
        transparent: colors[0][3] === 0,
        transparentIndex: 0,
        dispose: 2,
      }),
    });
  }
  encoder.finish();
  return encoder.bytes();
};
