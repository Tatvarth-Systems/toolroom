import { makeCanvas } from "./canvas";
import { toDataUrl } from "./look";
import { makeFromBitmap, type Made, type Recipe } from "./make";
import { Problem } from "./problems";
import { readGif } from "./read-gif";
import { MAX_SIDE, scaleSize, type Size } from "./size-plan";
import { MOST_PIXELS } from "./tiles";

/** Plays a GIF and hands over each frame as it looks on the screen, not only the part that is stored. */
export const playGif = async (
  file: Blob,
  show: (
    canvas: OffscreenCanvas,
    index: number,
    delay: number,
  ) => Promise<void> | void,
) => {
  const gif = readGif(await file.arrayBuffer());
  const { width, height } = gif.size;
  const { canvas, context } = makeCanvas(gif.size);
  for (let index = 0; index < gif.count; index += 1) {
    const { area, pixels, delay, after } = gif.read(index);
    if (area.width && area.height) {
      const before =
        after === 3 ? context.getImageData(0, 0, width, height) : undefined;
      const part = makeCanvas(area);
      part.context.putImageData(
        new ImageData(new Uint8ClampedArray(pixels), area.width, area.height),
        0,
        0,
      );
      // Drawing leaves what is below see-through dots, which putting pixels would not.
      context.drawImage(part.canvas, area.x, area.y);
      await show(canvas, index, delay);
      if (before) context.putImageData(before, 0, 0);
      else if (after === 2)
        context.clearRect(area.x, area.y, area.width, area.height);
    } else await show(canvas, index, delay);
  }
  return gif;
};

const THUMB = 200;

export type GifLook = Size & {
  plays: number;
  frames: { thumb: string; delay: number }[];
};

/** Lists the frames of a GIF with a small picture of each. */
export const listGifFrames = async ({
  file,
}: {
  file: Blob;
}): Promise<GifLook> => {
  const frames: GifLook["frames"] = [];
  const { size, plays } = await playGif(file, async (canvas, _, delay) => {
    const scale = Math.min(1, THUMB / Math.max(canvas.width, canvas.height));
    const small = makeCanvas(scaleSize(canvas, scale));
    small.context.drawImage(
      canvas,
      0,
      0,
      small.canvas.width,
      small.canvas.height,
    );
    frames.push({
      thumb: await toDataUrl(await small.canvas.convertToBlob()),
      delay,
    });
  });
  return { ...size, plays, frames };
};

/** Saves some frames of a GIF: each as a picture, or all on one sheet. */
export const saveGifFrames = async ({
  file,
  picks,
  recipe,
  columns,
}: {
  file: Blob;
  /** Places of the wanted frames, counted from 0, in rising order. */
  picks: readonly number[];
  recipe: Recipe;
  /** Frames beside each other on the sheet; leave out for single pictures. */
  columns?: number;
}): Promise<Made[]> => {
  const made: Made[] = [];
  let sheet: ReturnType<typeof makeCanvas> | undefined;
  await playGif(file, async (canvas, index) => {
    const place = picks.indexOf(index);
    if (place < 0) return;
    const { width, height } = canvas;
    if (!columns) {
      made.push(
        await makeFromBitmap({
          bitmap: await createImageBitmap(canvas),
          source: "GIF",
          recipe,
        }),
      );
      return;
    }
    if (!sheet) {
      const size = {
        width: width * Math.min(columns, picks.length),
        height: height * Math.ceil(picks.length / columns),
      };
      if (
        Math.max(size.width, size.height) > MAX_SIDE ||
        size.width * size.height > MOST_PIXELS
      )
        throw new Problem(
          `The sheet would be ${size.width} × ${size.height} pixels, which is too large. Choose fewer frames.`,
        );
      sheet = makeCanvas(size);
    }
    sheet.context.drawImage(
      canvas,
      (place % columns) * width,
      Math.floor(place / columns) * height,
    );
  });
  if (sheet)
    made.push(
      await makeFromBitmap({
        bitmap: sheet.canvas.transferToImageBitmap(),
        source: "GIF",
        recipe,
      }),
    );
  return made;
};
