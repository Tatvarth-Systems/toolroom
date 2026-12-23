import { makeCanvas } from "./canvas";
import { MAX_SIDE, type Rect, type Size } from "./size-plan";
import { MOST_PIXELS, scaleToFit } from "./tiles";
import { blur } from "./tone";

/** Space around a picture that brings it to another shape without cutting anything off. */
export type Backdrop = {
  /** Width of the new shape divided by its height. */
  ratio: number;
  /** Least space around the picture, in percent of its shorter side. */
  space: number;
  /** What fills the space: the picture itself, out of focus, or one color. */
  fill:
    | { kind: "blur"; strength: number; dark: number }
    /** Without a color, the average of the edges of the picture is taken. */
    | { kind: "color"; color?: string };
  /** Rounding of the corners of the picture, in percent of its shorter side. */
  round: number;
};

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Works out the smallest size of the new shape around a picture, and where the picture lies on it. */
export const planBackdrop = (
  { width, height }: Size,
  { ratio, space }: Pick<Backdrop, "ratio" | "space">,
): { size: Size; picture: Rect } => {
  const gap = (Math.min(width, height) * space) / 50;
  const wide = Math.max(width + gap, (height + gap) * ratio);
  const size = {
    width: Math.max(width, Math.round(wide)),
    height: Math.max(height, Math.round(wide / ratio)),
  };
  return {
    size,
    picture: {
      x: Math.round((size.width - width) / 2),
      y: Math.round((size.height - height) / 2),
      width,
      height,
    },
  };
};

/** Gives how much a picture has to shrink first, so that the new shape around it isn't too large for files and phones. */
export const roomFor = (picture: Size, backdrop: Backdrop): number =>
  // Two pixels are left for rounding.
  scaleToFit(planBackdrop(picture, backdrop).size, MAX_SIDE - 2, MOST_PIXELS);

/** Averages the outermost dots of a picture. See-through ones count as white. */
export const edgeColor = (
  data: Uint8ClampedArray,
  { width, height }: Size,
): string => {
  const sums = [0, 0, 0];
  let count = 0;
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      if (x && y && x < width - 1 && y < height - 1) continue;
      const at = (y * width + x) * 4;
      const alpha = data[at + 3] / 255;
      for (let c = 0; c < 3; c += 1)
        sums[c] += data[at + c] * alpha + 255 * (1 - alpha);
      count += 1;
    }
  return `rgb(${sums.map((sum) => Math.round(sum / count)).join(" ")})`;
};

/** Longest side of the small copy that is blurred. Its size never changes, so previews match the file. */
const SMALL = 96;

/** Blurs all colors of a small picture. Three rounds give a soft look without boxes. */
const blurAll = (data: Uint8ClampedArray, size: Size, radius: number): void => {
  for (let c = 0; c < 3; c += 1) {
    let one = new Uint8ClampedArray(size.width * size.height);
    for (let i = 0; i < one.length; i += 1) one[i] = data[i * 4 + c];
    for (let round = 0; round < 3; round += 1)
      one = new Uint8ClampedArray(blur(one, size, radius));
    for (let i = 0; i < one.length; i += 1) data[i * 4 + c] = one[i];
  }
};

/** Fills the space and draws the picture in the middle of it. */
export const paintBackdrop = (
  context: Context,
  source: CanvasImageSource & Size,
  backdrop: Backdrop,
): void => {
  const { size, picture } = planBackdrop(source, backdrop);
  const { fill, round } = backdrop;
  const scale = SMALL / Math.max(size.width, size.height);
  const small = {
    width: Math.max(4, Math.round(size.width * scale)),
    height: Math.max(4, Math.round(size.height * scale)),
  };
  // The small copy fills the whole new shape, so the picture is cut off on it.
  const zoom = Math.max(
    small.width / source.width,
    small.height / source.height,
  );
  let { canvas, context: brush } = makeCanvas(small);
  brush.fillStyle = "#ffffff";
  brush.fillRect(0, 0, small.width, small.height);
  if (fill.kind === "blur") {
    brush.drawImage(
      source,
      (small.width - source.width * zoom) / 2,
      (small.height - source.height * zoom) / 2,
      source.width * zoom,
      source.height * zoom,
    );
    const image = brush.getImageData(0, 0, small.width, small.height);
    blurAll(image.data, small, Math.max(1, Math.round(fill.strength / 10)));
    const keep = 1 - fill.dark / 100;
    for (let i = 0; i < image.data.length; i += 1)
      if (i % 4 < 3) image.data[i] *= keep;
    brush.putImageData(image, 0, 0);
    // Growing step by step keeps the soft parts free of visible squares.
    while (canvas.width * 2 < size.width && canvas.width < 1600) {
      const next = makeCanvas({
        width: canvas.width * 2,
        height: canvas.height * 2,
      });
      next.context.drawImage(canvas, 0, 0, canvas.width * 2, canvas.height * 2);
      ({ canvas, context: brush } = next);
    }
    context.drawImage(canvas, 0, 0, size.width, size.height);
  } else {
    if (fill.color) context.fillStyle = fill.color;
    else {
      brush.drawImage(source, 0, 0, small.width, small.height);
      context.fillStyle = edgeColor(
        brush.getImageData(0, 0, small.width, small.height).data,
        small,
      );
    }
    context.fillRect(0, 0, size.width, size.height);
  }
  context.save();
  context.beginPath();
  context.roundRect(
    picture.x,
    picture.y,
    picture.width,
    picture.height,
    (Math.min(picture.width, picture.height) * round) / 100,
  );
  context.clip();
  context.drawImage(source, picture.x, picture.y);
  context.restore();
};
