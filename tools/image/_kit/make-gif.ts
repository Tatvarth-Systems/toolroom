import type { Bytes } from "@/tools/developer/_kit/bytes";

import { makeCanvas } from "./canvas";
import type { Source } from "./compose";
import { placeShot, type Shot } from "./gif-plan";
import { decodePicture } from "./open";
import { paintTile } from "./paint-tiles";
import type { Indexed } from "./palette";
import type { Size } from "./size-plan";
import { toFrame, writeGif } from "./write-gif";

export type MadeGif = Size & { data: Bytes; frames: number; seconds: number };

/** Makes a moving GIF from pictures. */
export const makeGif = async ({
  sources,
  size,
  fit,
  background,
  colors,
  shots,
  plays,
}: {
  sources: readonly Source[];
  size: Size;
  fit: "cover" | "contain";
  /** Color behind pictures, or nothing to leave it see-through. */
  background?: string;
  colors: number;
  shots: readonly Shot[];
  plays: number;
}): Promise<MadeGif> => {
  const { context } = makeCanvas(size);
  const frames: Indexed[] = [];
  for (const { file, page } of sources) {
    const { bitmap } = await decodePicture(file, page);
    context.clearRect(0, 0, size.width, size.height);
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, size.width, size.height);
    }
    const place = placeShot(bitmap, size, fit);
    paintTile(context, bitmap, bitmap, { source: 0, ...place });
    bitmap.close();
    frames.push(
      toFrame(context.getImageData(0, 0, size.width, size.height), colors),
    );
  }
  return {
    ...size,
    data: writeGif(frames, shots, plays),
    frames: shots.length,
    seconds: shots.reduce((sum, { delay }) => sum + delay, 0) / 1000,
  };
};
